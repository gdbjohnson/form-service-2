// Kysely DB types (manual). Optionally replace via codegen.
import type { ColumnType, Generated } from 'kysely';

type Timestamp = ColumnType<string, string | undefined, string | undefined>;

export interface Forms {
  id: Generated<string>;
  name: string;
  description: string | null;
  current_version: ColumnType<number, number | undefined, number>;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface FormVersions {
  id: Generated<string>;
  form_id: string;
  version: number;
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: Timestamp;
}

export interface Fields {
  id: Generated<string>;
  form_version_id: string;
  field_key: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
  label: string;
  help_text: string | null;
  required: ColumnType<boolean, boolean | undefined, boolean>;
  order: ColumnType<number, number | undefined, number>;
  config: unknown;
  created_at: Timestamp;
}

export interface Responses {
  id: Generated<string>;
  form_id: string;
  form_version_id: string;
  submitted_at: ColumnType<string, string | undefined, string | undefined>;
  created_at: Timestamp;
}

export interface Answers {
  id: Generated<string>;
  response_id: string;
  field_id: string;
  value: string;
  created_at: Timestamp;
}

export interface DB {
  forms: Forms;
  form_versions: FormVersions;
  fields: Fields;
  responses: Responses;
  answers: Answers;
}


