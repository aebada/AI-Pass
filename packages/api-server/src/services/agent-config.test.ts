import { describe, expect, it } from 'vitest';
import { AgentConfigError, parseDraftConfig, validatePublishableConfig } from './agent-config.js';

describe('agent draft configuration', () => {
  it('normalizes providers and supplies safe defaults for omitted collections', () => {
    const config = parseDraftConfig(
      { system_prompt: '  Be concise  ', provider_id: ' OpenAI ', model_id: 'gpt-4o-mini' },
      { partial: false },
    );

    expect(config.systemPrompt).toBe('Be concise');
    expect(config.providerId).toBe('openai');
    expect(config.generationSettings).toEqual({});
    expect(config.toolBindings).toEqual([]);
    expect(config.knowledgeBaseBindings).toEqual([]);
  });

  it('rejects credentials without echoing the submitted value', () => {
    const secret = 'sk-' + 'a'.repeat(30);

    expect(() =>
      parseDraftConfig({ system_prompt: `Use this ${secret}` }, { partial: true }),
    ).toThrow(AgentConfigError);
    try {
      parseDraftConfig({ system_prompt: `Use this ${secret}` }, { partial: true });
    } catch (error) {
      expect((error as Error).message).not.toContain(secret);
    }
  });

  it('rejects extra keys, duplicate bindings and invalid setting ranges', () => {
    expect(() =>
      parseDraftConfig({ api_key: 'not-a-real-key' }, { partial: true }),
    ).toThrow(AgentConfigError);
    expect(() =>
      parseDraftConfig(
        { tool_bindings: [{ tool_id: 'lookup' }, { tool_id: 'lookup' }] },
        { partial: true },
      ),
    ).toThrow('duplicate tool_id');
    expect(() =>
      parseDraftConfig(
        { generation_settings: { temperature: 2.1 } },
        { partial: true },
      ),
    ).toThrow('outside its supported range');
  });

  it('reports all required fields missing from an unpublished draft', () => {
    expect(
      validatePublishableConfig({
        systemPrompt: null,
        providerId: null,
        modelId: null,
        generationSettings: {},
        toolBindings: [],
        knowledgeBaseBindings: [],
      }),
    ).toEqual(['system_prompt', 'provider_id', 'model_id']);
  });
});
