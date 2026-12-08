import type { Prisma } from '@ai-pass/db';

const PROVIDERS = new Set([
  'openai',
  'anthropic',
  'gemini',
  'openrouter',
  'deepseek',
  'grok',
  'mistral',
  'llama',
  'qwen',
  'cerebras',
  'sambanova',
  'ollama',
  'huggingface',
  'together',
  'groq',
  'fireworks',
]);

const CONFIG_FIELDS = [
  'system_prompt',
  'provider_id',
  'model_id',
  'generation_settings',
  'tool_bindings',
  'knowledge_base_bindings',
] as const;
const DRAFT_FIELDS = new Set([...CONFIG_FIELDS, 'change_note']);
const SECRET_PATTERNS = [
  /\bsk-(?:ant-|proj-|live-|test-)?[A-Za-z0-9_-]{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[0-9A-Za-z_-]{35}\b/,
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/,
  /\bxox[abpors]-[A-Za-z0-9-]{10,}/,
  /\bhf_[A-Za-z0-9]{30,}\b/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/i,
];

export class AgentConfigError extends Error {
  constructor(
    message: string,
    readonly fields: string[] = [],
  ) {
    super(message);
    this.name = 'AgentConfigError';
  }
}

export interface DraftConfig {
  systemPrompt: string | null;
  providerId: string | null;
  modelId: string | null;
  generationSettings: Prisma.InputJsonObject;
  toolBindings: Prisma.InputJsonArray;
  knowledgeBaseBindings: Prisma.InputJsonArray;
  changeNote?: string | null;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(field: string, message: string): never {
  throw new AgentConfigError(message, [field]);
}

function rejectUnknownKeys(value: Record<string, unknown>, allowed: Set<string>, field: string): void {
  const unknown = Object.keys(value).filter((key) => !allowed.has(key));
  if (unknown.length) {
    throw new AgentConfigError(`${field} contains unsupported fields`, unknown);
  }
}

function hasSecret(value: string): boolean {
  return SECRET_PATTERNS.some((pattern) => pattern.test(value));
}

function cleanSystemPrompt(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') fail('system_prompt', 'system_prompt must be a string or null');
  const cleaned = value.trim();
  if (!cleaned) fail('system_prompt', 'system_prompt must not be empty or whitespace-only');
  if (cleaned.length > 20_000) fail('system_prompt', 'system_prompt must be at most 20000 characters');
  if (cleaned.includes('\0')) fail('system_prompt', 'system_prompt must not contain NUL characters');
  if (hasSecret(cleaned)) fail('system_prompt', 'system_prompt must not contain credentials');
  return cleaned;
}

function cleanProviderId(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') fail('provider_id', 'provider_id must be a string or null');
  const cleaned = value.trim().toLowerCase();
  if (!PROVIDERS.has(cleaned)) fail('provider_id', 'unknown provider_id');
  return cleaned;
}

function cleanModelId(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') fail('model_id', 'model_id must be a string or null');
  const cleaned = value.trim();
  if (!/^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}$/.test(cleaned)) {
    fail('model_id', 'model_id must be 1-128 characters of letters, digits and . _ : / @ -');
  }
  if (hasSecret(cleaned)) fail('model_id', 'model_id must not contain credentials');
  return cleaned;
}

function cleanChangeNote(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== 'string') fail('change_note', 'change_note must be a string or null');
  const cleaned = value.trim();
  if (!cleaned) return null;
  if (cleaned.length > 500) fail('change_note', 'change_note must be at most 500 characters');
  if (hasSecret(cleaned)) fail('change_note', 'change_note must not contain credentials');
  return cleaned;
}

function cleanGenerationSettings(value: unknown): Prisma.InputJsonObject {
  if (value === null || value === undefined) return {};
  if (!isObject(value)) fail('generation_settings', 'generation_settings must be an object or null');

  const allowed = new Set([
    'temperature',
    'top_p',
    'max_tokens',
    'presence_penalty',
    'frequency_penalty',
    'stop',
  ]);
  rejectUnknownKeys(value, allowed, 'generation_settings');

  const result: Record<string, Prisma.InputJsonValue> = {};
  const ranges: Record<string, [number, number]> = {
    temperature: [0, 2],
    top_p: [0, 1],
    presence_penalty: [-2, 2],
    frequency_penalty: [-2, 2],
    max_tokens: [1, 32_768],
  };
  for (const [field, [minimum, maximum]] of Object.entries(ranges)) {
    const raw = value[field];
    if (raw === undefined || raw === null) continue;
    if (typeof raw !== 'number' || !Number.isFinite(raw)) {
      fail(`generation_settings.${field}`, `${field} must be a finite number`);
    }
    if (raw < minimum || raw > maximum || (field === 'max_tokens' && !Number.isInteger(raw))) {
      fail(`generation_settings.${field}`, `${field} is outside its supported range`);
    }
    result[field] = raw;
  }

  const stop = value.stop;
  if (stop !== undefined && stop !== null) {
    if (!Array.isArray(stop) || stop.length > 4) {
      fail('generation_settings.stop', 'stop must contain at most 4 strings');
    }
    const cleanedStop = stop.map((item) => {
      if (typeof item !== 'string' || !item || item.length > 64) {
        fail('generation_settings.stop', 'stop sequences must be 1-64 characters');
      }
      if (hasSecret(item)) fail('generation_settings.stop', 'stop must not contain credentials');
      return item;
    });
    result.stop = cleanedStop;
  }
  return result;
}

function cleanToolBindings(value: unknown): Prisma.InputJsonArray {
  if (value === null || value === undefined) return [];
  if (!Array.isArray(value) || value.length > 50) {
    fail('tool_bindings', 'tool_bindings must contain at most 50 entries');
  }
  const ids = new Set<string>();
  const bindings = value.map((entry) => {
    if (!isObject(entry)) fail('tool_bindings', 'each tool binding must be an object');
    rejectUnknownKeys(entry, new Set(['tool_id', 'enabled']), 'tool_bindings');
    const id = typeof entry.tool_id === 'string' ? entry.tool_id.trim() : '';
    if (!/^[a-z0-9][a-z0-9._:-]{0,127}$/.test(id)) {
      fail('tool_bindings.tool_id', 'tool_id must use lowercase letters, digits and . _ : -');
    }
    if (ids.has(id)) fail('tool_bindings', 'duplicate tool_id in bindings');
    ids.add(id);
    if (entry.enabled !== undefined && typeof entry.enabled !== 'boolean') {
      fail('tool_bindings.enabled', 'enabled must be a boolean');
    }
    return { tool_id: id, enabled: entry.enabled ?? true };
  });
  return bindings;
}

function cleanKnowledgeBaseBindings(value: unknown): Prisma.InputJsonArray {
  if (value === null || value === undefined) return [];
  if (!Array.isArray(value) || value.length > 50) {
    fail('knowledge_base_bindings', 'knowledge_base_bindings must contain at most 50 entries');
  }
  const ids = new Set<string>();
  const bindings = value.map((entry) => {
    if (!isObject(entry)) fail('knowledge_base_bindings', 'each knowledge base binding must be an object');
    rejectUnknownKeys(
      entry,
      new Set(['knowledge_base_id', 'name', 'is_placeholder']),
      'knowledge_base_bindings',
    );
    const id =
      typeof entry.knowledge_base_id === 'string' ? entry.knowledge_base_id.trim() : '';
    if (!/^[a-z0-9][a-z0-9._:-]{0,127}$/.test(id)) {
      fail(
        'knowledge_base_bindings.knowledge_base_id',
        'knowledge_base_id must use lowercase letters, digits and . _ : -',
      );
    }
    if (ids.has(id)) fail('knowledge_base_bindings', 'duplicate knowledge_base_id in bindings');
    ids.add(id);

    let name: string | null = null;
    if (entry.name !== undefined && entry.name !== null) {
      if (typeof entry.name !== 'string') {
        fail('knowledge_base_bindings.name', 'name must be a string or null');
      }
      name = entry.name.trim() || null;
      if (name && name.length > 120) {
        fail('knowledge_base_bindings.name', 'name must be at most 120 characters');
      }
      if (name && hasSecret(name)) {
        fail('knowledge_base_bindings.name', 'name must not contain credentials');
      }
    }
    if (entry.is_placeholder !== undefined && typeof entry.is_placeholder !== 'boolean') {
      fail('knowledge_base_bindings.is_placeholder', 'is_placeholder must be a boolean');
    }
    return {
      knowledge_base_id: id,
      name,
      is_placeholder: entry.is_placeholder ?? false,
    };
  });
  return bindings;
}

export function parseDraftConfig(
  input: unknown,
  options: { partial: false; allowChangeNote?: boolean },
): DraftConfig;
export function parseDraftConfig(
  input: unknown,
  options: { partial: true; allowChangeNote?: boolean },
): Partial<DraftConfig>;
export function parseDraftConfig(
  input: unknown,
  options: { partial: boolean; allowChangeNote?: boolean },
): Partial<DraftConfig> {
  if (!isObject(input)) throw new AgentConfigError('request body must be an object');
  const allowed = options.allowChangeNote === false
    ? new Set<string>(CONFIG_FIELDS)
    : DRAFT_FIELDS;
  rejectUnknownKeys(input, allowed, 'request body');
  const result: Partial<DraftConfig> = {};

  if (!options.partial || 'system_prompt' in input) {
    result.systemPrompt = cleanSystemPrompt(input.system_prompt);
  }
  if (!options.partial || 'provider_id' in input) {
    result.providerId = cleanProviderId(input.provider_id);
  }
  if (!options.partial || 'model_id' in input) {
    result.modelId = cleanModelId(input.model_id);
  }
  if (!options.partial || 'generation_settings' in input) {
    result.generationSettings = cleanGenerationSettings(input.generation_settings);
  }
  if (!options.partial || 'tool_bindings' in input) {
    result.toolBindings = cleanToolBindings(input.tool_bindings);
  }
  if (!options.partial || 'knowledge_base_bindings' in input) {
    result.knowledgeBaseBindings = cleanKnowledgeBaseBindings(input.knowledge_base_bindings);
  }
  if (options.allowChangeNote !== false && (!options.partial || 'change_note' in input)) {
    result.changeNote = cleanChangeNote(input.change_note);
  }
  return result;
}

export function validatePublishableConfig(config: {
  systemPrompt: string | null;
  providerId: string | null;
  modelId: string | null;
  generationSettings: Prisma.JsonValue;
  toolBindings: Prisma.JsonValue;
  knowledgeBaseBindings: Prisma.JsonValue;
}): string[] {
  const invalidFields: string[] = [];
  const isInvalid = (validate: () => void): boolean => {
    try {
      validate();
      return false;
    } catch (error) {
      if (error instanceof AgentConfigError) return true;
      throw error;
    }
  };
  if (!config.systemPrompt || isInvalid(() => cleanSystemPrompt(config.systemPrompt))) {
    invalidFields.push('system_prompt');
  }
  if (!config.providerId || isInvalid(() => cleanProviderId(config.providerId))) {
    invalidFields.push('provider_id');
  }
  if (!config.modelId || isInvalid(() => cleanModelId(config.modelId))) {
    invalidFields.push('model_id');
  }
  if (isInvalid(() => cleanGenerationSettings(config.generationSettings))) {
    invalidFields.push('generation_settings');
  }
  if (isInvalid(() => cleanToolBindings(config.toolBindings))) {
    invalidFields.push('tool_bindings');
  }
  if (isInvalid(() => cleanKnowledgeBaseBindings(config.knowledgeBaseBindings))) {
    invalidFields.push('knowledge_base_bindings');
  }
  return invalidFields;
}
