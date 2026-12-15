import { CategoryFieldDefinitionDto } from '../../../../core/models';

export function findSpecValue(
  values: Record<string, string | number | boolean | null>,
  key: string,
): string | number | boolean | null | undefined {
  const lower = key.toLowerCase();
  for (const [k, v] of Object.entries(values)) {
    if (k.toLowerCase() === lower) {
      return v;
    }
  }
  return undefined;
}

export function buildSpecsJsonPayload(
  fields: readonly CategoryFieldDefinitionDto[],
  specsValues: Record<string, unknown>,
): string {
  const payload: Record<string, string | number | boolean> = {};

  for (const field of fields) {
    const rawVal = specsValues[field.key];
    if (field.type === 'boolean') {
      payload[field.key] = Boolean(rawVal);
      continue;
    }

    if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
      continue;
    }

    if (field.type === 'number') {
      payload[field.key] = Number(rawVal);
    } else {
      payload[field.key] = String(rawVal).trim();
    }
  }

  return JSON.stringify(payload);
}
