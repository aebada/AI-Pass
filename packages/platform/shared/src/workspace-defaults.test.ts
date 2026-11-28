import { describe, expect, it } from 'vitest';
import { developmentWorkspaceSettings } from './workspace-defaults.js';

describe('developmentWorkspaceSettings', () => {
  it('returns nothing outside local and test', () => {
    expect(developmentWorkspaceSettings({ APP_ENV: 'production' })).toBeNull();
    expect(developmentWorkspaceSettings({ APP_ENV: 'staging' })).toBeNull();
    expect(developmentWorkspaceSettings({})).toBeNull();
    expect(developmentWorkspaceSettings({ APP_ENV: 'Local' })).toBeNull();
  });

  it('defaults to the mock provider and model in local and test', () => {
    for (const APP_ENV of ['local', 'test']) {
      const settings = developmentWorkspaceSettings({ APP_ENV });
      expect(settings).toEqual({
        defaultProviderId: 'mock',
        defaultModelId: 'mock-1',
        allowedProviders: ['mock', 'local', 'openai', 'anthropic', 'mistral'],
      });
    }
  });

  it('uses DEFAULT_MODEL_PROVIDER and drops the model when it is not mock', () => {
    const settings = developmentWorkspaceSettings({
      APP_ENV: 'local',
      DEFAULT_MODEL_PROVIDER: 'local',
    });
    expect(settings?.defaultProviderId).toBe('local');
    expect(settings?.defaultModelId).toBeNull();
  });

  it('treats an empty DEFAULT_MODEL_PROVIDER as mock', () => {
    expect(
      developmentWorkspaceSettings({ APP_ENV: 'test', DEFAULT_MODEL_PROVIDER: '' })?.defaultProviderId,
    ).toBe('mock');
  });
});
