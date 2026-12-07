export const UNIQUE_VIOLATION = '23505';

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Postgres error code of `error`, or of the driver error Drizzle wrapped. */
export function postgresErrorCode(error: unknown): string | undefined {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ('code' in e && typeof e.code === 'string') return e.code;
  }
  return undefined;
}

/** Name of the constraint a Postgres error is about, e.g. a foreign key. */
export function postgresConstraint(error: unknown): string | undefined {
  for (let e = error; e instanceof Error; e = e.cause) {
    if ('constraint' in e && typeof e.constraint === 'string')
      return e.constraint;
  }
  return undefined;
}
