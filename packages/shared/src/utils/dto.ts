import type { AnswerDTO, ResponseDTO } from '../types';

export function parseAnswerValue(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export function answersToMap(answers: Array<{ fieldKey: string; value: string }>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const ans of answers) out[ans.fieldKey] = parseAnswerValue(ans.value);
  return out;
}

export function mapToAnswers(responseId: string, fieldIdByKey: Record<string, string>, data: Record<string, unknown>): Omit<AnswerDTO, 'id' | 'createdAt'>[] {
  return Object.entries(data).map(([key, v]) => ({
    responseId,
    fieldId: fieldIdByKey[key],
    value: typeof v === 'string' ? v : JSON.stringify(v),
  }));
}

export function attachAnswersMap(resp: Omit<ResponseDTO, 'answers'>, answers: Array<{ fieldKey: string; value: string }>): ResponseDTO {
  return { ...resp, answers: answersToMap(answers) };
}

