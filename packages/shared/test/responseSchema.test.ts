import { describe, it, expect } from 'vitest';
import { buildResponseSchema } from '../src/schemas/responseSchema';

describe('buildResponseSchema', () => {
  it('validates text and number fields', () => {
    const schema = buildResponseSchema([
      { type: 'text', fieldKey: 'name', label: 'Name', required: true, order: 0, config: {} },
      { type: 'number', fieldKey: 'age', label: 'Age', required: false, order: 1, config: { min: 0 } },
    ] as any);
    const parsed = schema.parse({ name: 'John', age: '30' });
    expect(parsed.age).toBe(30);
  });

  it('rejects invalid enum', () => {
    const schema = buildResponseSchema([
      { type: 'select', fieldKey: 'color', label: 'Color', required: true, order: 0, config: { options: ['red', 'blue'] } },
    ] as any);
    expect(() => schema.parse({ color: 'green' })).toThrow();
  });
});

