import { z } from 'zod';
import type { ZField } from './field';

export function buildResponseSchema(fields: ZField[]) {
  const shape: Record<string, z.ZodTypeAny> = {};

  for (const field of fields) {
    let s: z.ZodTypeAny;
    switch (field.type) {
      case 'text':
      case 'textarea': {
        let sLocal = z.string();
        const { minLength, maxLength, pattern } = field.config as any;
        if (typeof minLength === 'number') sLocal = sLocal.min(minLength);
        if (typeof maxLength === 'number') sLocal = sLocal.max(maxLength);
        if (typeof pattern === 'string') sLocal = sLocal.regex(new RegExp(pattern));
        s = sLocal;
        break;
      }
      case 'number': {
        let sLocal = z.coerce.number();
        const { min, max } = field.config as any;
        if (typeof min === 'number') sLocal = sLocal.min(min);
        if (typeof max === 'number') sLocal = sLocal.max(max);
        s = sLocal;
        break;
      }
      case 'date': {
        s = z.string().datetime();
        break;
      }
      case 'select':
      case 'radio': {
        const options: string[] = (field.config as any).options ?? [];
        s = options.length > 0 ? z.enum(options as [string, ...string[]]) : z.string();
        break;
      }
      case 'checkbox': {
        s = z.coerce.boolean();
        break;
      }
      default: {
        s = z.any();
      }
    }
    shape[field.fieldKey] = field.required ? s : s.optional();
  }

  return z.object(shape);
}
