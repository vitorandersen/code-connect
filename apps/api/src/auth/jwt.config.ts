export const ACCESS_TOKEN_TTL_SECONDS = 3600;

const DEV_SECRET = 'dev-only-insecure-jwt-secret';

/** Reads JWT_SECRET; outside production a fixed dev secret is used if unset. */
export function jwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET;
  if (secret) return secret;
  if (env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return DEV_SECRET;
}
