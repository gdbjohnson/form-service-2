import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db/client';
import { VersioningService } from '../services/versioningService';
import { zFormDefinition, zFormMetaUpdate, zFormVersionPayload } from '@shared/schemas/form';
import { buildResponseSchema } from '@shared/schemas/responseSchema';
import { FieldRepository } from '../repositories/fieldRepository';
import { FormRepository } from '../repositories/formRepository';
import { FormVersionRepository } from '../repositories/formVersionRepository';
import { ResponseRepository } from '../repositories/responseRepository';
import { answersToMap } from '@shared/utils/dto';

export const formsRouter = Router();

const zSubmit = z
  .object({
    formVersion: z.number().int().positive(),
    data: z.record(z.any()),
  })
  .strict();

formsRouter.get('/', async (_req, res) => {
  const repo = new FormRepository(db);
  const rows = await repo.listFormsWithCounts();
  res.json(rows);
});

formsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = zFormDefinition.parse(req.body);
    const service = new VersioningService(db);
    const { form, version } = await service.createInitialForm({
      name: parsed.name,
      description: parsed.description ?? null,
      fields: parsed.fields.map((f, idx) => ({
        field_key: f.fieldKey,
        type: f.type,
        label: f.label,
        help_text: f.helpText ?? null,
        required: f.required,
        order: f.order ?? idx,
        config: f.config ?? {},
      })),
    });
    res.status(201).json({ form, version });
  } catch (e) {
    next(e);
  }
});

formsRouter.get('/:formId', async (req, res) => {
  const { formId } = req.params as { formId: string };
  const includeAll = req.query.versions === 'all';
  const formRepo = new FormRepository(db);
  const fvRepo = new FormVersionRepository(db);
  const fieldRepo = new FieldRepository(db);
  const form = await formRepo.getForm(formId);
  if (!form) return res.status(404).json({ error: { message: 'Form not found' } });
  const versions = includeAll
    ? await fvRepo.listVersions(formId)
    : [await fvRepo.getLatestVersion(formId)].filter(Boolean);
  const fieldsByVersion: Record<string, any[]> = {};
  for (const v of versions) {
    const fields = await fieldRepo.listByVersion(v!.id);
    fieldsByVersion[v!.version] = fields;
  }
  res.json({ form, versions, fieldsByVersion });
});

formsRouter.patch('/:formId', async (req, res, next) => {
  try {
    const { formId } = req.params as { formId: string };
    const parsed = zFormMetaUpdate.parse(req.body);
    await db
      .updateTable('forms')
      .set({ name: parsed.name, description: parsed.description ?? null })
      .where('id', '=', formId)
      .execute();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

formsRouter.post('/:formId/versions', async (req, res, next) => {
  try {
    const { formId } = req.params as { formId: string };
    const parsed = zFormVersionPayload.parse(req.body);
    const service = new VersioningService(db);
    const newVersion = await service.createNewVersion({
      formId,
      fields: parsed.fields.map((f, idx) => ({
        field_key: f.fieldKey,
        type: f.type,
        label: f.label,
        help_text: f.helpText ?? null,
        required: f.required,
        order: f.order ?? idx,
        config: f.config ?? {},
      })),
    });
    res.status(201).json(newVersion);
  } catch (e) {
    next(e);
  }
});

formsRouter.get('/:formId/versions/:version', async (req, res) => {
  const { formId, version } = req.params as { formId: string; version: string };
  const fvRepo = new FormVersionRepository(db);
  const v = await fvRepo.getVersionByNumber(formId, Number(version));
  if (!v) return res.status(404).json({ error: { message: 'Version not found' } });
  const fieldRepo = new FieldRepository(db);
  const fields = await fieldRepo.listByVersion(v.id);
  res.json({ version: v, fields });
});

formsRouter.patch('/:formId/versions/:version/activate', async (req, res) => {
  const { formId, version } = req.params as { formId: string; version: string };
  const fvRepo = new FormVersionRepository(db);
  await fvRepo.setActive(formId, Number(version), true);
  res.json({ ok: true });
});

formsRouter.patch('/:formId/versions/:version/deactivate', async (req, res) => {
  const { formId, version } = req.params as { formId: string; version: string };
  const fvRepo = new FormVersionRepository(db);
  await fvRepo.setActive(formId, Number(version), false);
  res.json({ ok: true });
});

formsRouter.post('/:formId/responses', async (req, res, next) => {
  try {
    const { formId } = req.params as { formId: string };
    const parsed = zSubmit.parse(req.body);
    const fvRepo = new FormVersionRepository(db);
    const version = await fvRepo.getVersionByNumber(formId, parsed.formVersion);
    if (!version) return res.status(400).json({ error: { message: 'Invalid form version' } });
    const fieldRepo = new FieldRepository(db);
    const fields = await fieldRepo.listByVersion(version.id);
    const schema = buildResponseSchema(
      fields.map((f) => ({
        type: f.type as any,
        fieldKey: f.field_key,
        label: f.label,
        helpText: f.help_text ?? undefined,
        required: f.required,
        order: f.order,
        config: f.config as any,
      })),
    );
    const data = schema.parse(parsed.data);

    // Map fieldKey to fieldId
    const fieldIdByKey: Record<string, string> = {};
    for (const f of fields) fieldIdByKey[f.field_key] = f.id;

    const responseRepo = new ResponseRepository(db);
    const response = await responseRepo.createResponseWithAnswers({
      formId,
      formVersionId: version.id,
      answers: Object.entries(data).map(([k, v]) => ({ fieldId: fieldIdByKey[k], value: typeof v === 'string' ? v : JSON.stringify(v) })),
    });
    res.status(201).json({ id: response.id });
  } catch (e) {
    next(e);
  }
});

formsRouter.get('/:formId/responses', async (req, res) => {
  const { formId } = req.params as { formId: string };
  const version = req.query.version ? Number(req.query.version) : undefined;
  const page = req.query.page ? Number(req.query.page) : 1;
  const limit = req.query.limit ? Number(req.query.limit) : 20;
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;

  const fvRepo = new FormVersionRepository(db);
  const v = version ? await fvRepo.getVersionByNumber(formId, version) : undefined;

  const repo = new ResponseRepository(db);
  const { items, answersByResponse } = await repo.listResponsesDenormalized({
    formId,
    formVersionId: v?.id,
    limit,
    offset: (page - 1) * limit,
    from,
    to,
  });
  const result = items.map((i) => ({
    ...i,
    answers: answersToMap(answersByResponse.get(i.id) ?? []),
  }));
  res.json({ items: result, page, limit, total: result.length });
});

formsRouter.get('/:formId/stats', async (req, res) => {
  const { formId } = req.params as { formId: string };
  const version = req.query.version ? Number(req.query.version) : undefined;
  const fvRepo = new FormVersionRepository(db);
  const v = version ? await fvRepo.getVersionByNumber(formId, version) : undefined;

  // total submissions
  let q = db.selectFrom('responses').select((eb) => eb.fn.countAll().as('count')).where('form_id', '=', formId);
  if (v) q = q.where('form_version_id', '=', v.id);
  const total = await q.executeTakeFirst();

  // submissions by day (last 30)
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  let q2 = db
    .selectFrom('responses')
    .where('form_id', '=', formId)
    .where('submitted_at', '>=', since)
    .select((eb) => [
      eb.sql<string>`date_trunc('day', ${eb.ref('submitted_at')})`.as('day'),
      eb.fn.countAll().as('count'),
    ])
    .groupBy('day')
    .orderBy('day asc');
  if (v) q2 = q2.where('form_version_id', '=', v.id);
  const byDay = await q2.execute();

  // per-field aggregates
  const fieldRepo = new FieldRepository(db);
  const versionId = v ? v.id : (await fvRepo.getLatestVersion(formId))?.id;
  const fields = versionId ? await fieldRepo.listByVersion(versionId) : [];

  const selectRadioFreq: Record<string, Array<{ option: string; count: number }>> = {};
  const numericSummary: Record<string, { count: number; min: number | null; max: number | null; avg: number | null }> = {};

  for (const f of fields) {
    if (f.type === 'select' || f.type === 'radio') {
      const options: string[] = ((f.config as any)?.options ?? []) as string[];
      const arr: Array<{ option: string; count: number }> = [];
      for (const opt of options) {
        const { count } =
          (await db
            .selectFrom('answers')
            .select((eb) => eb.fn.countAll().as('count'))
            .where('answers.field_id', '=', f.id)
            .where('answers.value', '=', opt)
            .executeTakeFirst()) ?? { count: 0 };
        arr.push({ option: opt, count: Number(count ?? 0) });
      }
      selectRadioFreq[f.field_key] = arr;
    } else if (f.type === 'number') {
      const row = await db
        .selectFrom('answers')
        .select((eb) => [
          eb.fn.countAll().as('count'),
          eb.sql<number>`MIN((answers.value)::numeric)`.as('min'),
          eb.sql<number>`MAX((answers.value)::numeric)`.as('max'),
          eb.sql<number>`AVG((answers.value)::numeric)`.as('avg'),
        ])
        .where('answers.field_id', '=', f.id)
        .executeTakeFirst();
      numericSummary[f.field_key] = {
        count: Number(row?.count ?? 0),
        min: (row as any)?.min ?? null,
        max: (row as any)?.max ?? null,
        avg: (row as any)?.avg ?? null,
      };
    }
  }

  res.json({
    total: Number(total?.count ?? 0),
    byDay,
    selectRadioFreq,
    numericSummary,
  });
});


