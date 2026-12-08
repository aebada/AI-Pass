import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllEnvs());

async function load() {
  vi.resetModules();
  return import('./catalog.js');
}

describe('devOnly catalog entries', () => {
  it('includes the mock provider and model when APP_ENV=local', async () => {
    vi.stubEnv('APP_ENV', 'local');
    const { ModelCatalog, ProviderRegistry } = await load();
    const mock = new ProviderRegistry().get('mock');
    expect(mock).toBeDefined();
    expect(mock?.devOnly).toBe(true);
    expect(new ModelCatalog().get('mock-1')).toMatchObject({
      providerId: 'mock',
      inputCostPer1M: 0,
      outputCostPer1M: 0,
    });
  });

  it('omits them when APP_ENV is unset', async () => {
    vi.stubEnv('APP_ENV', '');
    const { ModelCatalog, ProviderRegistry } = await load();
    expect(new ProviderRegistry().get('mock')).toBeUndefined();
    expect(new ModelCatalog().get('mock-1')).toBeUndefined();
    expect(new ModelCatalog().listByProvider('mock')).toEqual([]);
  });
});

describe('exported static arrays', () => {
  it('exclude mock entries when APP_ENV is unset', async () => {
    vi.stubEnv('APP_ENV', '');
    const { PROVIDER_DEFINITIONS, MODEL_CATALOG } = await load();
    expect(PROVIDER_DEFINITIONS.some((p) => p.id === 'mock')).toBe(false);
    expect(MODEL_CATALOG.some((m) => m.id === 'mock-1' || m.providerId === 'mock')).toBe(false);
  });

  it('include mock entries when APP_ENV=local', async () => {
    vi.stubEnv('APP_ENV', 'local');
    const { PROVIDER_DEFINITIONS, MODEL_CATALOG } = await load();
    expect(PROVIDER_DEFINITIONS.some((p) => p.id === 'mock')).toBe(true);
    expect(MODEL_CATALOG.some((m) => m.id === 'mock-1')).toBe(true);
  });
});
