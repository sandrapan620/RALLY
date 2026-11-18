/**
 * Client-generated request_id for writes that may be retried (AGENTS.md), so the
 * server can ignore duplicates. A retry of the same attempt reuses the same id.
 */
export function newRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
