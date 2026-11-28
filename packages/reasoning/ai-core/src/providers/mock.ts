import type { Message, ModelConfig, StreamChunk } from '@ai-pass/shared';
import type { AIProvider, ChatRequest, CompletionRequest } from '../index.js';

const MAX_ECHO_LENGTH = 200;

const MOCK_ERRORS: Record<string, string> = {
  rate_limit: 'rate_limit: mock rate limit',
  timeout: 'timeout: mock timeout',
  bad_key: 'bad_key: mock invalid API key',
};

/** Rough token estimate shared by the fake model and usage accounting. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

function lastUserText(messages: Message[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m && m.role === 'user') return m.content;
  }
  return '';
}

function* respond(text: string, model: string): Generator<StreamChunk> {
  const errorMatch = /#error:([a-z_]+)/.exec(text);
  const errorText = errorMatch?.[1] ? MOCK_ERRORS[errorMatch[1]] : undefined;
  if (errorText) {
    yield { type: 'error', error: errorText };
    return;
  }

  const toolMatch = /#tool:([A-Za-z0-9_-]+)/.exec(text);
  if (toolMatch?.[1]) {
    yield {
      type: 'tool_call',
      toolCall: { id: 'mock-call-1', name: toolMatch[1], arguments: {} },
    };
    yield { type: 'done' };
    return;
  }

  const shown = text.length > MAX_ECHO_LENGTH ? `${text.slice(0, MAX_ECHO_LENGTH)}…` : text;
  yield { type: 'text', content: `[mock:${model}] You said: "${shown}"` };
  yield { type: 'done' };
}

/**
 * Deterministic fake model for local development and tests. Registered only
 * when APP_ENV is local or test; needs no API key or network.
 */
export class MockProvider implements AIProvider {
  readonly id = 'mock';

  async *chat(request: ChatRequest, config: ModelConfig): AsyncIterable<StreamChunk> {
    yield* respond(lastUserText(request.messages), config.model);
  }

  async *complete(request: CompletionRequest, config: ModelConfig): AsyncIterable<StreamChunk> {
    yield* respond(request.prefix, config.model);
  }
}
