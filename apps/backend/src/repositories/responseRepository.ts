import type { DBX } from './types';

export class ResponseRepository {
  constructor(private readonly db: DBX) {}

  async createResponseWithAnswers({
    formId,
    formVersionId,
    answers,
  }: {
    formId: string;
    formVersionId: string;
    answers: Array<{ fieldId: string; value: string }>;
  }) {
    const response = await this.db
      .insertInto('responses')
      .values({ form_id: formId, form_version_id: formVersionId })
      .returningAll()
      .executeTakeFirstOrThrow();
    if (answers.length) {
      await this.db
        .insertInto('answers')
        .values(
          answers.map((a) => ({ response_id: response.id, field_id: a.fieldId, value: a.value })),
        )
        .execute();
    }
    return response;
  }

  async listResponsesDenormalized({
    formId,
    formVersionId,
    limit,
    offset,
    from,
    to,
  }: {
    formId: string;
    formVersionId?: string;
    limit: number;
    offset: number;
    from?: string;
    to?: string;
  }) {
    let q = this.db
      .selectFrom('responses')
      .selectAll('responses')
      .where('responses.form_id', '=', formId);
    if (formVersionId) q = q.where('responses.form_version_id', '=', formVersionId);
    if (from) q = q.where('responses.submitted_at', '>=', from);
    if (to) q = q.where('responses.submitted_at', '<=', to);
    const items = await q
      .orderBy('responses.submitted_at desc')
      .limit(limit)
      .offset(offset)
      .execute();

    // Fetch answers joined with fields
    const respIds = items.map((i) => i.id);
    if (respIds.length === 0)
      return {
        items,
        answersByResponse: new Map<string, Array<{ fieldKey: string; value: string }>>(),
      };
    const answers = await this.db
      .selectFrom('answers')
      .innerJoin('fields', 'fields.id', 'answers.field_id')
      .select([
        'answers.response_id as responseId',
        'fields.field_key as fieldKey',
        'answers.value as value',
      ])
      .where('answers.response_id', 'in', respIds)
      .execute();
    const map = new Map<string, Array<{ fieldKey: string; value: string }>>();
    for (const a of answers) {
      const arr = map.get(a.responseId) ?? [];
      arr.push({ fieldKey: a.fieldKey, value: a.value });
      map.set(a.responseId, arr);
    }
    return { items, answersByResponse: map };
  }
}
