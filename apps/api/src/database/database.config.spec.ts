import { databaseUrl } from './database.config.js';

describe('databaseUrl', () => {
  it('uses DATABASE_URL when set', () => {
    expect(databaseUrl({ DATABASE_URL: 'postgres://u:p@db:5432/app' })).toBe(
      'postgres://u:p@db:5432/app',
    );
  });

  it('falls back to the local Compose database outside production', () => {
    expect(databaseUrl({ NODE_ENV: 'development' })).toBe(
      'postgres://codeconnect:codeconnect@localhost:5432/codeconnect',
    );
  });

  it('requires DATABASE_URL in production', () => {
    expect(() => databaseUrl({ NODE_ENV: 'production' })).toThrow(
      'DATABASE_URL must be set in production',
    );
  });
});
