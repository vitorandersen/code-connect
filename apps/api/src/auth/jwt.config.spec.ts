import { jwtSecret } from './jwt.config.js';

describe('jwtSecret', () => {
  it('uses JWT_SECRET when set', () => {
    expect(jwtSecret({ JWT_SECRET: 'from-env' })).toBe('from-env');
  });

  it('falls back to a dev secret outside production', () => {
    expect(jwtSecret({ NODE_ENV: 'development' })).toEqual(expect.any(String));
  });

  it('throws in production when JWT_SECRET is missing', () => {
    expect(() => jwtSecret({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });
});
