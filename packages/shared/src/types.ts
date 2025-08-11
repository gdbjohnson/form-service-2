export type UUID = string;

export type FieldType =
  | 'text'
  | 'textarea'
  | 'number'
  | 'date'
  | 'select'
  | 'radio'
  | 'checkbox';

export interface FormDTO {
  id: UUID;
  name: string;
  description?: string | null;
  currentVersion: number;
  createdAt: string;
  updatedAt: string;
}

export interface FormVersionDTO {
  id: UUID;
  formId: UUID;
  version: number;
  isActive: boolean;
  createdAt: string;
}

export interface FieldDTOBase {
  id: UUID;
  formVersionId: UUID;
  fieldKey: string;
  type: FieldType;
  label: string;
  helpText?: string | null;
  required: boolean;
  order: number;
  config: Record<string, unknown>;
  createdAt: string;
}

export interface ResponseDTO {
  id: UUID;
  formId: UUID;
  formVersionId: UUID;
  submittedAt: string;
  createdAt: string;
  answers: Record<string, unknown>;
}

export interface AnswerDTO {
  id: UUID;
  responseId: UUID;
  fieldId: UUID;
  value: string; // stored as string; JSON for complex types
  createdAt: string;
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

