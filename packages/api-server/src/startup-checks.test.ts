import { describe, expect, it } from 'vitest';
import { LOCAL_ONLY_AUTH_SECRET } from './local-defaults.js';
import { assertSafeConfig } from './startup-checks.js';

describe('assertSafeConfig', () => {
  it('allows the local-only secret in local', () => {
    expect(() => assertSafeConfig({ APP_ENV: 'local', BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })).not.toThrow();
  });

  it('refuses the local-only secret in production', () => {
    expect(() => assertSafeConfig({ APP_ENV: 'production', BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })).toThrow(
      /local-only/,
    );
  });

  it('refuses the local-only secret when APP_ENV is missing', () => {
    expect(() => assertSafeConfig({ BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })).toThrow();
  });

  it('allows a real secret in staging', () => {
    expect(() => assertSafeConfig({ APP_ENV: 'staging', BETTER_AUTH_SECRET: 'a-real-generated-secret' })).not.toThrow();
  });
});
