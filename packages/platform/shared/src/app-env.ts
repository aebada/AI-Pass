export type AppEnv = 'local' | 'test' | 'staging' | 'production';

type EnvRecord = Record<string, string | undefined>;

const KNOWN_ENVS: readonly AppEnv[] = ['local', 'test', 'staging', 'production'];

function defaultEnv(): EnvRecord {
  // `process` does not exist in a browser bundle; treat that as production.
  const proc = (globalThis as { process?: { env?: EnvRecord } }).process;
  return proc?.env ?? {};
}

/**
 * Resolves the deployment environment from `APP_ENV`.
 * Missing or unrecognised values (including wrong case) count as `production`,
 * so development-only behaviour is never enabled by accident.
 */
export function getAppEnv(env: EnvRecord = defaultEnv()): AppEnv {
  const value = env.APP_ENV;
  return KNOWN_ENVS.find((known) => known === value) ?? 'production';
}

/** True only for `local` and `test`. */
export function isDevelopmentEnv(env: EnvRecord = defaultEnv()): boolean {
  const appEnv = getAppEnv(env);
  return appEnv === 'local' || appEnv === 'test';
}
