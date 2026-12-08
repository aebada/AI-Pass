import { describe, expect, it } from 'vitest';
import { resolveListenPort } from './port.js';

describe('resolveListenPort', () => {
  it('defaults to 4000', () => {
    expect(resolveListenPort({})).toBe(4000);
  });

  it('prefers API_PORT over PORT', () => {
    expect(resolveListenPort({ API_PORT: '4001', PORT: '5000' })).toBe(4001);
  });

  it('falls back to PORT, ignoring an empty API_PORT', () => {
    expect(resolveListenPort({ API_PORT: '', PORT: '5000' })).toBe(5000);
  });

  it('rejects a non-numeric port', () => {
    expect(() => resolveListenPort({ API_PORT: 'abc' })).toThrow(/Invalid API port/);
  });
});
