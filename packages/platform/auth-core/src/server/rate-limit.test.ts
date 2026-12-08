import { describe, expect, it } from 'vitest';
import { isRateLimitEnabled } from './auth.js';

describe('isRateLimitEnabled', () => {
  it.each(['local', 'test'])('can be disabled when APP_ENV is %s', (APP_ENV) => {
    expect(isRateLimitEnabled({ APP_ENV, AUTH_DISABLE_RATE_LIMIT: 'true' })).toBe(false);
  });

  it.each(['production', 'staging', undefined, 'Local', ''])(
    'ignores AUTH_DISABLE_RATE_LIMIT when APP_ENV is %s',
    (APP_ENV) => {
      expect(isRateLimitEnabled({ APP_ENV, AUTH_DISABLE_RATE_LIMIT: 'true' })).toBe(true);
    },
  );

  it('stays on in local without the flag', () => {
    expect(isRateLimitEnabled({ APP_ENV: 'local' })).toBe(true);
    expect(isRateLimitEnabled({ APP_ENV: 'local', AUTH_DISABLE_RATE_LIMIT: 'false' })).toBe(true);
  });
});
