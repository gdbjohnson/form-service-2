import { z } from 'zod';
export const fieldBase = z.object({
    fieldKey: z.string().min(1),
    label: z.string().min(1),
    helpText: z.string().optional().nullable(),
    required: z.boolean().default(false),
    order: z.number().int().nonnegative().default(0),
});
const textConfig = z
    .object({
    minLength: z.number().int().positive().optional(),
    maxLength: z.number().int().positive().optional(),
    pattern: z.string().optional(),
})
    .strict();
const numberConfig = z
    .object({
    min: z.number().optional(),
    max: z.number().optional(),
})
    .strict();
const dateConfig = z
    .object({
    min: z.string().datetime().optional(),
    max: z.string().datetime().optional(),
})
    .strict();
const optionsConfig = z
    .object({
    options: z.array(z.string().min(1)).nonempty(),
})
    .strict();
export const zField = z.discriminatedUnion('type', [
    z
        .object({ type: z.literal('text'), config: textConfig.default({}) })
        .merge(fieldBase),
    z
        .object({ type: z.literal('textarea'), config: textConfig.default({}) })
        .merge(fieldBase),
    z
        .object({ type: z.literal('number'), config: numberConfig.default({}) })
        .merge(fieldBase),
    z
        .object({ type: z.literal('date'), config: dateConfig.default({}) })
        .merge(fieldBase),
    z
        .object({ type: z.literal('select'), config: optionsConfig })
        .merge(fieldBase),
    z
        .object({ type: z.literal('radio'), config: optionsConfig })
        .merge(fieldBase),
    z
        .object({ type: z.literal('checkbox'), config: z.object({}).strict().default({}) })
        .merge(fieldBase),
]);
