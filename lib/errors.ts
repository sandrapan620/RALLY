import { strings } from './strings';

/** Stable error codes the server returns (AGENTS.md); the app maps each to a string. */
export type ErrorCode = keyof typeof strings.errors;

export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode) {
    super(code);
    this.name = 'AppError';
    this.code = code;
  }
}

/** User-facing message for any thrown error. Never shows raw server text. */
export function errorMessage(error: unknown): string {
  if (error instanceof AppError) return strings.errors[error.code];
  return strings.errors.UNKNOWN;
}
