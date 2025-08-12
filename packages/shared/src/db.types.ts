// Kysely DB types (manual). Optionally replace via codegen.
export interface Forms {
  id: string;
  name: string;
  description: string | null;
  current_version: number;
  created_at: string;
  updated_at: string;
}

export interface FormVersions {
  id: string;
  form_id: string;
  version: number;
  is_active: boolean;
  created_at: string;
}

export interface Fields {
  id: string;
  form_version_id: string;
  field_key: string;
  type: 'text' | 'textarea' | 'number' | 'date' | 'select' | 'radio' | 'checkbox';
  label: string;
  help_text: string | null;
  required: boolean;
  order: number;
  config: unknown;
  created_at: string;
}

export interface Responses {
  id: string;
  form_id: string;
  form_version_id: string;
  submitted_at: string;
  created_at: string;
}

export interface Answers {
  id: string;
  response_id: string;
  field_id: string;
  value: string;
  created_at: string;
}

export interface DB {
  forms: Forms;
  form_versions: FormVersions;
  fields: Fields;
  responses: Responses;
  answers: Answers;
}


