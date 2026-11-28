import { isDevelopmentEnv } from './app-env.js';

type EnvRecord = Record<string, string | undefined>;

export interface WorkspaceSettingsDefaults {
  defaultProviderId: string;
  defaultModelId: string | null;
  allowedProviders: string[];
}

const DEV_ALLOWED_PROVIDERS = ['mock', 'local', 'openai', 'anthropic', 'mistral'];

function defaultEnv(): EnvRecord {
  const proc = (globalThis as { process?: { env?: EnvRecord } }).process;
  return proc?.env ?? {};
}

/**
 * Workspace settings for new workspaces in development (APP_ENV local or test):
 * every provider allowed, `DEFAULT_MODEL_PROVIDER` (default `mock`) as the
 * default provider. The default model is `mock-1` only for the mock provider.
 * Returns null elsewhere, so production workspaces keep today's empty settings.
 */
export function developmentWorkspaceSettings(
  env: EnvRecord = defaultEnv(),
): WorkspaceSettingsDefaults | null {
  if (!isDevelopmentEnv(env)) return null;
  const provider = env.DEFAULT_MODEL_PROVIDER?.trim() || 'mock';
  return {
    defaultProviderId: provider,
    defaultModelId: provider === 'mock' ? 'mock-1' : null,
    allowedProviders: [...DEV_ALLOWED_PROVIDERS],
  };
}
