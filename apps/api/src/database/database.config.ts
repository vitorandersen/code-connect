/** Matches the defaults in the repository's compose.yaml. */
const DEV_DATABASE_URL =
  'postgres://codeconnect:codeconnect@localhost:5432/codeconnect';

/** Reads DATABASE_URL; outside production the local Compose database is used if unset. */
export function databaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  const url = env.DATABASE_URL;
  if (url) return url;
  if (env.NODE_ENV === 'production') {
    throw new Error('DATABASE_URL must be set in production');
  }
  return DEV_DATABASE_URL;
}
