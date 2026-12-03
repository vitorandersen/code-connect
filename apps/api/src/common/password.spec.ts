import { hashPassword, verifyPassword } from './password.js';

describe('password', () => {
  it('does not store the password in plain text', async () => {
    const hash = await hashPassword('s3cret-pass');

    expect(hash).not.toContain('s3cret-pass');
    expect(hash).toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
  });

  it('accepts the right password and rejects a wrong one', async () => {
    const hash = await hashPassword('s3cret-pass');

    await expect(verifyPassword('s3cret-pass', hash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-pass', hash)).resolves.toBe(false);
  });

  it('uses a different salt for each hash', async () => {
    const [a, b] = await Promise.all([
      hashPassword('same-pass'),
      hashPassword('same-pass'),
    ]);

    expect(a).not.toBe(b);
  });

  it('rejects a malformed stored hash', async () => {
    await expect(verifyPassword('any', 'not-a-hash')).resolves.toBe(false);
  });
});
