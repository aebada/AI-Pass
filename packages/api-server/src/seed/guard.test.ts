import { describe, expect, it } from 'vitest';
import { assertLocalDatabase } from './guard.js';

describe('assertLocalDatabase', () => {
  it.each([
    'postgresql://aipass:aipass@localhost:5432/aipass_dev',
    'postgresql://aipass:aipass@127.0.0.1:5433/aipass_dev',
    'postgresql://aipass:aipass@[::1]:5432/aipass_dev',
    'postgresql://aipass:aipass@postgres:5432/aipass_dev',
  ])('accepts %s', (url) => {
    expect(() => assertLocalDatabase(url)).not.toThrow();
  });

  it.each([
    'postgresql://u:p@db.example.com:5432/app',
    'postgresql://u:p@10.0.0.5:5432/app',
    'postgresql://u:p@localhost.evil.com:5432/app',
    'not a url',
    '',
    undefined,
  ])('refuses %s', (url) => {
    expect(() => assertLocalDatabase(url)).toThrow(/Refusing to seed/);
  });

  it('does not leak credentials in the message', () => {
    expect(() => assertLocalDatabase('postgresql://u:secretpw@db.example.com/app')).toThrow(
      expect.objectContaining({ message: expect.not.stringContaining('secretpw') }),
    );
  });
});
