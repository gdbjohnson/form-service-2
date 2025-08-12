import { z } from 'zod';
import { zField } from './field';
export { zField };

export const zFormDefinition = z
  .object({
    name: z.string().min(1),
    description: z.string().optional().nullable(),
    fields: z.array(zField).min(1),
  })
  .strict();

export const zFormMetaUpdate = z
  .object({
    name: z.string().min(1).optional(),
    description: z.string().nullable().optional(),
  })
  .strict();

export const zFormVersionPayload = z
  .object({
    fields: z.array(zField).min(1),
  })
  .strict();

export type ZFormDefinition = z.infer<typeof zFormDefinition>;

