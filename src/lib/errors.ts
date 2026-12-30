import { strings } from './strings';

/** Mã do hàm DB trả về (docs/05-database.md mục 3). */
export const DB_ERROR_CODES = [
  'NOT_MEMBER',
  'VALIDATION',
  'DISH_INACTIVE',
  'SPECIAL_NOT_ALLOWED',
  'NOT_ENOUGH_ROLLS',
  'NOT_REVIEWER',
  'NOT_OWNER',
  'PROPOSAL_CLOSED',
  'DATE_PASSED',
] as const;

export type ErrorCode =
  | (typeof DB_ERROR_CODES)[number]
  | 'INVALID_LOGIN'
  | 'RATE_LIMIT'
  | 'WEAK_PASSWORD'
  | 'SAME_PASSWORD'
  | 'NETWORK'
  | 'UNKNOWN';

export interface AppError {
  code: ErrorCode;
  /** Dữ liệu kèm theo từ `detail` của hàm DB, nếu có. */
  detail: unknown;
}

const AUTH_CODES: Record<string, ErrorCode> = {
  invalid_credentials: 'INVALID_LOGIN',
  over_request_rate_limit: 'RATE_LIMIT',
  over_email_send_rate_limit: 'RATE_LIMIT',
  weak_password: 'WEAK_PASSWORD',
  same_password: 'SAME_PASSWORD',
};

const isDbCode = (value: string): value is (typeof DB_ERROR_CODES)[number] =>
  DB_ERROR_CODES.some((code) => code === value);

function parseDetail(value: unknown): unknown {
  if (typeof value !== 'string') return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function toAppError(error: unknown): AppError {
  const unknown: AppError = { code: 'UNKNOWN', detail: null };
  if (typeof error !== 'object' || error === null) return unknown;

  const message = 'message' in error ? String(error.message) : '';
  const name = 'name' in error ? String(error.name) : '';
  const code = 'code' in error ? String(error.code) : '';

  if (isDbCode(message)) {
    return { code: message, detail: parseDetail('details' in error ? error.details : null) };
  }
  const authCode = AUTH_CODES[code];
  if (authCode) return { code: authCode, detail: null };
  if (
    name === 'AuthRetryableFetchError' ||
    /failed to fetch|fetch failed|networkerror|load failed/i.test(message)
  ) {
    return { code: 'NETWORK', detail: null };
  }
  return unknown;
}

export const errorMessage = (error: unknown): string => strings.errors[toAppError(error).code];
