import { HttpErrorResponse } from '@angular/common/http';
import { ApiResponse } from '../../core/models';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string[]>;
}

/**
 * Normalizes API validation error keys (case-insensitive, stripping prefixes like "request.").
 */
export function extractApiError(
  error: unknown,
  fallbackMessage = 'An unexpected error occurred.',
): ParsedApiError {
  if (!(error instanceof HttpErrorResponse)) {
    return { message: fallbackMessage, fieldErrors: {} };
  }

  const body = error.error as Partial<ApiResponse<unknown>> | null | undefined;
  const message =
    typeof body?.message === 'string' && body.message.trim().length > 0
      ? body.message
      : error.status === 0
        ? 'Cannot reach the server'
        : fallbackMessage;

  const fieldErrors: Record<string, string[]> = {};
  if (body?.errors && typeof body.errors === 'object') {
    for (const [rawKey, messages] of Object.entries(body.errors)) {
      if (!Array.isArray(messages) || messages.length === 0) {
        continue;
      }
      const normalizedKey = normalizeErrorKey(rawKey);
      if (normalizedKey) {
        fieldErrors[normalizedKey] = messages;
      }
    }
  }

  return { message, fieldErrors };
}

export function getFieldError(
  fieldErrors: Record<string, string[]>,
  fieldName: string,
): string | null {
  const key = normalizeErrorKey(fieldName);
  const list = fieldErrors[key];
  return list && list.length > 0 ? list[0] : null;
}

function normalizeErrorKey(rawKey: string): string {
  const stripped = rawKey.includes('.')
    ? rawKey.substring(rawKey.lastIndexOf('.') + 1)
    : rawKey;
  return stripped.trim().toLowerCase();
}
