import { afterEach, describe, expect, it, vi } from 'vitest';
import { ModelCatalog, ProviderRegistry } from './catalog.js';

afterEach(() => vi.unstubAllEnvs());

describe('devOnly catalog entries', () => {
  it('includes the mock provider and model when APP_ENV=local', () => {
    vi.stubEnv('APP_ENV', 'local');
    const mock = new ProviderRegistry().get('mock');
    expect(mock).toBeDefined();
    expect(mock?.devOnly).toBe(true);
    expect(new ModelCatalog().get('mock-1')).toMatchObject({
      providerId: 'mock',
      inputCostPer1M: 0,
      outputCostPer1M: 0,
    });
  });

  it('omits them when APP_ENV is unset', () => {
    vi.stubEnv('APP_ENV', '');
    expect(new ProviderRegistry().get('mock')).toBeUndefined();
    expect(new ModelCatalog().get('mock-1')).toBeUndefined();
    expect(new ModelCatalog().listByProvider('mock')).toEqual([]);
  });
});
