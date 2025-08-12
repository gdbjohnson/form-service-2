import type { DBX } from './types';

export class FieldRepository {
  constructor(private readonly db: DBX) {}

  listByVersion(formVersionId: string) {
    return this.db
      .selectFrom('fields')
      .selectAll()
      .where('form_version_id', '=', formVersionId)
      .orderBy('order asc')
      .execute();
  }

  bulkInsert(
    fields: Array<{
      form_version_id: string;
      field_key: string;
      type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
      label: string;
      help_text?: string | null;
      required: boolean;
      order: number;
      config: unknown;
    }>,
  ) {
    return this.db.insertInto('fields').values(fields).returningAll().execute();
  }
}
