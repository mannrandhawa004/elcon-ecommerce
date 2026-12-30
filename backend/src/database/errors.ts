/** True when a MariaDB/MySQL error is a UNIQUE constraint violation (errno 1062). */
export function isDuplicateEntryError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const code = (error as { code?: string }).code;
  return code === "ER_DUP_ENTRY";
}
