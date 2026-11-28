import { describe, expect, it } from 'vitest';
import { getAppEnv, isDevelopmentEnv } from './app-env.js';

describe('getAppEnv', () => {
  it.each(['local', 'test', 'staging'] as const)('returns %s when APP_ENV is %s', (value) => {
    expect(getAppEnv({ APP_ENV: value })).toBe(value);
  });

  it('returns production when APP_ENV is production', () => {
    expect(getAppEnv({ APP_ENV: 'production' })).toBe('production');
  });

  it('returns production when APP_ENV is missing', () => {
    expect(getAppEnv({})).toBe('production');
  });

  it('returns production for non-lowercase values', () => {
    expect(getAppEnv({ APP_ENV: 'LOCAL' })).toBe('production');
  });

  it('returns production for unknown values', () => {
    expect(getAppEnv({ APP_ENV: 'dev' })).toBe('production');
  });
});

describe('isDevelopmentEnv', () => {
  it('is true for local and test', () => {
    expect(isDevelopmentEnv({ APP_ENV: 'local' })).toBe(true);
    expect(isDevelopmentEnv({ APP_ENV: 'test' })).toBe(true);
  });

  it('is false for staging and missing', () => {
    expect(isDevelopmentEnv({ APP_ENV: 'staging' })).toBe(false);
    expect(isDevelopmentEnv({})).toBe(false);
  });
});
