import { z } from 'zod';
import type { ZField } from './field';

export function buildResponseSchema(fields: ZField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    switch (field.type) {
      case 'text':
      case 'textarea': {
        let s = z.string();
        const { minLength, maxLength, pattern } = field.config as any;
        if (typeof minLength === 'number') s = s.min(minLength);
        if (typeof maxLength === 'number') s = s.max(maxLength);
        if (typeof pattern === 'string') s = s.regex(new RegExp(pattern));
        shape[field.fieldKey] = field.required ? s : s.optional();
        break;
      }
      case 'number': {
        let s = z.coerce.number();
        const { min, max } = field.config as any;
        if (typeof min === 'number') s = s.min(min);
        if (typeof max === 'number') s = s.max(max);
        shape[field.fieldKey] = field.required ? s : s.optional();
        break;
      }
      case 'date': {
        const s = z.string().datetime();
        shape[field.fieldKey] = field.required ? s : s.optional();
        break;
      }
      case 'select':
      case 'radio': {
        const options: string[] = (field.config as any).options ?? [];
        const s = options.length > 0 ? z.enum(options as [string, ...string[]]) : z.string();
        shape[field.fieldKey] = field.required ? s : s.optional();
        break;
      }
      case 'checkbox': {
        const s = z.coerce.boolean();
        shape[field.fieldKey] = field.required ? s : s.optional();
        break;
      }
      default: {
        const s = z.any();
        shape[field.fieldKey] = field.required ? s : s.optional();
      }
    }
  }

  return z.object(shape);
}

