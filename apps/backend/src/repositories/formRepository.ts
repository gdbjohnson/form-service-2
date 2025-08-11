import type { DBX } from './types';

export class FormRepository {
  constructor(private readonly db: DBX) {}

  async createForm(name: string, description: string | null) {
    const form = await this.db
      .insertInto('forms')
      .values({ name, description: description ?? null })
      .returningAll()
      .executeTakeFirstOrThrow();
    const version = await this.db
      .insertInto('form_versions')
      .values({ form_id: form.id, version: 1, is_active: true })
      .returningAll()
      .executeTakeFirstOrThrow();
    return { form, version };
  }

  async setCurrentVersion(formId: string, version: number) {
    await this.db.updateTable('forms').set({ current_version: version }).where('id', '=', formId).execute();
  }

  async listFormsWithCounts() {
    const rows = await this.db
      .selectFrom('forms')
      .leftJoin('responses', 'responses.form_id', 'forms.id')
      .select(({ fn, ref }) => [
        'forms.id as id',
        'forms.name as name',
        'forms.description as description',
        'forms.current_version as currentVersion',
        fn.count(ref('responses.id')).as('submissionCount'),
      ])
      .groupBy(['forms.id'])
      .orderBy('forms.created_at desc')
      .execute();
    return rows;
  }

  async getForm(id: string) {
    return this.db.selectFrom('forms').selectAll().where('id', '=', id).executeTakeFirst();
  }
}


