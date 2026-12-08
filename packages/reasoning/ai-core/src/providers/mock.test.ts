import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ModelConfig, StreamChunk } from '@ai-pass/shared';
import { MockProvider, estimateTokens } from './mock.js';

const config = { provider: 'mock', model: 'mock-1' } as ModelConfig;

async function collect(it: AsyncIterable<StreamChunk>): Promise<StreamChunk[]> {
  const out: StreamChunk[] = [];
  for await (const c of it) out.push(c);
  return out;
}

function chat(content: string) {
  const provider = new MockProvider();
  return collect(
    provider.chat({ messages: [{ id: 'm1', role: 'user', content, createdAt: 0 }] }, config),
  );
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('MockProvider', () => {
  it('replies with a fixed answer then done', async () => {
    expect(await chat('Hello')).toEqual([
      { type: 'text', content: '[mock:mock-1] You said: "Hello"' },
      { type: 'done' },
    ]);
  });

  it('is deterministic', async () => {
    expect(await chat('Hello')).toEqual(await chat('Hello'));
  });

  it('truncates long messages to 200 chars plus an ellipsis', async () => {
    const chunks = await chat('x'.repeat(300));
    expect(chunks[0]).toEqual({
      type: 'text',
      content: `[mock:mock-1] You said: "${'x'.repeat(200)}…"`,
    });
  });

  it.each([
    ['#error:rate_limit', 'rate_limit: mock rate limit'],
    ['#error:timeout', 'timeout: mock timeout'],
    ['#error:bad_key', 'bad_key: mock invalid API key'],
  ])('yields an error for %s', async (msg, error) => {
    expect(await chat(`please ${msg}`)).toEqual([{ type: 'error', error }]);
  });

  it('requests a tool on #tool:name', async () => {
    expect(await chat('run #tool:look-up-order now')).toEqual([
      {
        type: 'tool_call',
        toolCall: { id: 'mock-call-1', name: 'look-up-order', arguments: {} },
      },
      { type: 'done' },
    ]);
  });

  it('complete() behaves like chat() on the prompt', async () => {
    const chunks = await collect(new MockProvider().complete({ prefix: 'Hello' }, config));
    expect(chunks).toEqual([
      { type: 'text', content: '[mock:mock-1] You said: "Hello"' },
      { type: 'done' },
    ]);
  });
});

describe('estimateTokens', () => {
  it('rounds up length / 4', () => {
    expect(estimateTokens('abcd')).toBe(1);
    expect(estimateTokens('abcde')).toBe(2);
  });
});

describe('registry gating', () => {
  it('registers mock when APP_ENV=local', async () => {
    vi.stubEnv('APP_ENV', 'local');
    vi.resetModules();
    const { getProvider } = await import('../provider-registry.js');
    const { MockProvider: Fresh } = await import('./mock.js');
    expect(getProvider('mock')).toBeInstanceOf(Fresh);
  });

  it('does not register mock when APP_ENV is unset', async () => {
    vi.stubEnv('APP_ENV', '');
    vi.resetModules();
    const { getProvider } = await import('../provider-registry.js');
    expect(getProvider('mock')).toBeUndefined();
  });
});
