import { describe, expect, it } from 'vitest';
import { assertTestDatabase, databaseNameFromUrl } from './test-guard.js';

describe('databaseNameFromUrl', () => {
  it('returns the database name from the URL path', () => {
    expect(databaseNameFromUrl('postgresql://aipass:aipass@localhost:5432/aipass_test')).toBe('aipass_test');
  });

  it('ignores query strings', () => {
    expect(databaseNameFromUrl('postgresql://aipass:aipass@localhost:5432/aipass_test?schema=public')).toBe(
      'aipass_test',
    );
  });
});

describe('assertTestDatabase', () => {
  it('accepts a database whose name ends in _test', () => {
    expect(() => assertTestDatabase('postgresql://u:p@h:5432/aipass_test')).not.toThrow();
  });

  it('refuses a development database and names it', () => {
    expect(() => assertTestDatabase('postgresql://u:p@h:5432/aipass_dev')).toThrow(/"aipass_dev"/);
  });

  it('refuses a name that only starts with test', () => {
    expect(() => assertTestDatabase('postgresql://u:p@h:5432/test_aipass')).toThrow(/Refusing to reset database/);
  });

  it('throws when no URL is available', () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      expect(() => assertTestDatabase()).toThrow('DATABASE_URL is not set');
    } finally {
      if (saved !== undefined) process.env.DATABASE_URL = saved;
    }
  });
});
