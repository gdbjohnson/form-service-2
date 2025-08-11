import type { DBX } from './types';

export class FormVersionRepository {
  constructor(private readonly db: DBX) {}

  async getLatestVersion(formId: string) {
    return this.db
      .selectFrom('form_versions')
      .selectAll()
      .where('form_id', '=', formId)
      .orderBy('version desc')
      .executeTakeFirst();
  }

  async getVersionByNumber(formId: string, version: number) {
    return this.db
      .selectFrom('form_versions')
      .selectAll()
      .where('form_id', '=', formId)
      .where('version', '=', version)
      .executeTakeFirst();
  }

  async listVersions(formId: string) {
    return this.db
      .selectFrom('form_versions')
      .selectAll()
      .where('form_id', '=', formId)
      .orderBy('version asc')
      .execute();
  }

  async createVersion(formId: string, version: number) {
    return this.db
      .insertInto('form_versions')
      .values({ form_id: formId, version, is_active: true })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async setActive(formId: string, version: number, isActive: boolean) {
    await this.db
      .updateTable('form_versions')
      .set({ is_active: isActive })
      .where('form_id', '=', formId)
      .where('version', '=', version)
      .execute();
  }
}


