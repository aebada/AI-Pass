import { isDevelopmentEnv } from '@ai-pass/shared';
import { LOCAL_ONLY_AUTH_SECRET } from './local-defaults.js';

/** Throws when a local-only value is configured outside APP_ENV=local|test. */
export function assertSafeConfig(env: Record<string, string | undefined> = process.env): void {
  if (!isDevelopmentEnv(env) && env.BETTER_AUTH_SECRET === LOCAL_ONLY_AUTH_SECRET) {
    throw new Error(
      'Refusing to start: BETTER_AUTH_SECRET is the local-only secret, which is only allowed when APP_ENV is local or test. Set a real secret.',
    );
  }
}
