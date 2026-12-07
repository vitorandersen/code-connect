import { postgresConstraint, postgresErrorCode } from './postgres-error.js';

describe('postgres error helpers', () => {
  const driverError = Object.assign(new Error('violates foreign key'), {
    code: '23503',
    constraint: 'post_likes_user_id_users_id_fk',
  });

  it('read the code and constraint of a driver error wrapped by Drizzle', () => {
    const wrapped = new Error('Failed query', { cause: driverError });

    expect(postgresErrorCode(wrapped)).toBe('23503');
    expect(postgresConstraint(wrapped)).toBe('post_likes_user_id_users_id_fk');
  });

  it('return undefined for anything else', () => {
    expect(postgresErrorCode('boom')).toBeUndefined();
    expect(postgresConstraint(new Error('no constraint'))).toBeUndefined();
  });
});
