import type { Kysely } from 'kysely';
import type { DB } from '@packages/shared';
import { FieldRepository } from '../repositories/fieldRepository';
import { FormRepository } from '../repositories/formRepository';
import { FormVersionRepository } from '../repositories/formVersionRepository';

export class VersioningService {
  constructor(private readonly db: Kysely<DB>) {}

  async createInitialForm({
    name,
    description,
    fields,
  }: {
    name: string;
    description: string | null;
    fields: Array<{
      field_key: string;
      type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
      label: string;
      help_text?: string | null;
      required: boolean;
      order: number;
      config: unknown;
    }>;
  }) {
    return this.db.transaction().execute(async (trx) => {
      const formRepo = new FormRepository(trx);
      const fieldRepo = new FieldRepository(trx);
      const { form, version } = await formRepo.createForm(name, description);
      await fieldRepo.bulkInsert(fields.map((f) => ({ ...f, form_version_id: version.id })));
      return { form, version };
    });
  }

  async createNewVersion({
    formId,
    fields,
  }: {
    formId: string;
    fields: Array<{
      field_key: string;
      type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
      label: string;
      help_text?: string | null;
      required: boolean;
      order: number;
      config: unknown;
    }>;
  }) {
    return this.db.transaction().execute(async (trx) => {
      const formRepo = new FormRepository(trx);
      const fvRepo = new FormVersionRepository(trx);
      const fieldRepo = new FieldRepository(trx);

      const latest = await fvRepo.getLatestVersion(formId);
      const nextVersionNumber = (latest?.version ?? 0) + 1;
      const newVersion = await fvRepo.createVersion(formId, nextVersionNumber);
      await fieldRepo.bulkInsert(fields.map((f) => ({ ...f, form_version_id: newVersion.id })));
      await formRepo.setCurrentVersion(formId, nextVersionNumber);
      return newVersion;
    });
  }
}
