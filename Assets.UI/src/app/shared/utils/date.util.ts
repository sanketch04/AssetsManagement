const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Parses a UTC timestamp string (appending 'Z' when timezone info is missing) into a Date.
 */
export function parseUtc(value: string | Date | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed);
  const normalized = hasTimezone
    ? trimmed
    : trimmed.includes('T')
      ? `${trimmed}Z`
      : `${trimmed}T00:00:00Z`;

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatLocalDate(value: string | Date | null | undefined): string {
  const date = parseUtc(value);
  if (!date) {
    return '';
  }

  const day = pad2(date.getDate());
  const month = SHORT_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatLocalDateTime(value: string | Date | null | undefined): string {
  const date = parseUtc(value);
  if (!date) {
    return '';
  }

  const datePart = formatLocalDate(date);
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  const minutes = pad2(date.getMinutes());

  return `${datePart}, ${pad2(hours12)}:${minutes} ${period}`;
}

/**
 * Formats a Date (defaulting to now) for an HTML <input type="datetime-local"> in local time.
 */
export function toLocalDateTimeInputValue(value: Date | string | null = new Date()): string {
  const date = value instanceof Date ? value : parseUtc(value) ?? new Date();
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/**
 * Formats a UTC date value for an HTML <input type="date"> in local calendar date.
 */
export function toDateInputValue(value: Date | string | null | undefined): string {
  const date = parseUtc(value);
  if (!date) {
    return '';
  }
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/**
 * Converts a local <input type="datetime-local"> string into a UTC ISO string.
 */
export function localDateTimeInputToIso(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

/**
 * Converts an <input type="date"> string (YYYY-MM-DD) into a UTC ISO string at midnight UTC.
 */
export function dateInputToIso(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = new Date(`${trimmed}T00:00:00.000Z`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}
