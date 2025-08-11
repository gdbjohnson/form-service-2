import { z } from 'zod';
import type { ZField } from './field';

export function buildResponseSchema(fields: ZField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    let schema: z.ZodTypeAny;
    switch (field.type) {
      case 'text':
      case 'textarea': {
        schema = z.string();
        const { minLength, maxLength, pattern } = field.config as any;
        if (typeof minLength === 'number') schema = schema.min(minLength);
        if (typeof maxLength === 'number') schema = schema.max(maxLength);
        if (typeof pattern === 'string') schema = schema.regex(new RegExp(pattern));
        break;
      }
      case 'number': {
        schema = z.coerce.number();
        const { min, max } = field.config as any;
        if (typeof min === 'number') schema = schema.min(min);
        if (typeof max === 'number') schema = schema.max(max);
        break;
      }
      case 'date': {
        schema = z.string().datetime();
        // Could enforce min/max date, but keep simple for now
        break;
      }
      case 'select':
      case 'radio': {
        const options: string[] = (field.config as any).options ?? [];
        schema = z.enum(options as [string, ...string[]]);
        break;
      }
      case 'checkbox': {
        schema = z.coerce.boolean();
        break;
      }
      default: {
        schema = z.any();
      }
    }
    if (!field.required) schema = schema.optional();
    shape[field.fieldKey] = schema;
  }

  return z.object(shape);
}

