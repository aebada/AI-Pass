import { randomUUID } from 'node:crypto';
import { getPrisma, type Prisma } from '@ai-pass/db';
import { parseDraftConfig, validatePublishableConfig } from './agent-config.js';

type AgentDatabase = Pick<Prisma.TransactionClient, 'agent' | 'agentVersion' | 'team'>;
type AgentMetadataPatch = Partial<Pick<AgentMetadata, 'name' | 'slug'>> & {
  description?: string | null;
};

export class WorkspaceNotFoundError extends Error {}
export class WorkspaceArchivedError extends Error {
  constructor() {
    super('cannot create agents in an archived workspace');
  }
}
export class AgentNotFoundError extends Error {}
export class AgentVersionNotFoundError extends Error {}

export class AgentArchivedError extends Error {
  constructor() {
    super('agent is archived and can no longer be modified');
  }
}

export class AgentSlugConflictError extends Error {
  constructor(readonly slug: string) {
    super(`slug '${slug}' is already used in this workspace`);
  }
}

export class AgentValidationError extends Error {
  constructor(
    message: string,
    readonly fields: string[] = [],
  ) {
    super(message);
  }
}

export class DraftIncompleteError extends Error {
  constructor(readonly invalidFields: string[]) {
    super('draft is not ready to publish');
  }
}

export class PublishConflictError extends Error {
  constructor() {
    super('another version was published concurrently; retry');
  }
}

export class ConcurrentUpdateError extends Error {
  constructor() {
    super('the agent was changed at the same time; retry');
  }
}

export interface AgentMetadata {
  name: string;
  slug: string;
  description: string | null;
}

function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

function makeSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 140);
}

function assertSlug(value: string): void {
  if (!value || value.length > 140 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw new AgentValidationError(
      'could not derive a valid slug from the name; provide an explicit slug',
      ['slug'],
    );
  }
}

async function assertWorkspace(
  database: AgentDatabase,
  organizationId: string,
  workspaceId: string,
): Promise<{ isArchived: boolean }> {
  const workspace = await database.team.findFirst({
    where: { id: workspaceId, organizationId },
    select: { id: true, isArchived: true },
  });
  if (!workspace) throw new WorkspaceNotFoundError('workspace not found');
  return workspace;
}

async function findAgent(
  database: AgentDatabase,
  organizationId: string,
  workspaceId: string,
  agentId: string,
) {
  await assertWorkspace(database, organizationId, workspaceId);
  const agent = await database.agent.findFirst({
    where: { id: agentId, organizationId, workspaceId },
  });
  if (!agent) throw new AgentNotFoundError('agent not found');
  return agent;
}

async function findDraft(database: AgentDatabase, agentId: string) {
  return database.agentVersion.findFirst({
    where: { agentId, publishedAt: null },
  });
}

async function getOrCreateDraft(
  database: AgentDatabase,
  agentId: string,
  createdById: string | null,
) {
  const existing = await findDraft(database, agentId);
  if (existing) return existing;
  return database.agentVersion.create({
    data: { id: randomUUID(), agentId, createdById },
  });
}

function isObject(input: unknown): input is Record<string, unknown> {
  return typeof input === 'object' && input !== null && !Array.isArray(input);
}

function metadataFromInput(input: unknown, create: true): AgentMetadata;
function metadataFromInput(input: unknown, create: false): AgentMetadataPatch;
function metadataFromInput(
  input: unknown,
  create: boolean,
): AgentMetadata | AgentMetadataPatch {
  if (!isObject(input)) throw new AgentValidationError('request body must be an object');
  const body = input;
  const allowed = new Set(create
    ? ['name', 'slug', 'description', 'system_prompt', 'provider_id', 'model_id',
      'generation_settings', 'tool_bindings', 'knowledge_base_bindings']
    : ['name', 'slug', 'description']);
  const unknown = Object.keys(body).filter((key) => !allowed.has(key));
  if (unknown.length) {
    throw new AgentValidationError('request body contains unsupported fields', unknown);
  }

  const result: {
    name?: string;
    slug?: string;
    description?: string | null;
  } = {};
  if (create) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) {
      throw new AgentValidationError('name must be 1-120 characters', ['name']);
    }
    result.name = name;
  } else if ('name' in body && body.name !== null && body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name || name.length > 120) {
      throw new AgentValidationError('name must be 1-120 characters', ['name']);
    }
    result.name = name;
  }

  if (create || 'slug' in body) {
    if (body.slug === null || body.slug === undefined) {
      if (create) result.slug = makeSlug(result.name ?? '');
    } else if (typeof body.slug === 'string') {
      result.slug = body.slug.trim().toLowerCase();
    } else {
      throw new AgentValidationError('slug must be a string or null', ['slug']);
    }
    if (result.slug !== undefined) assertSlug(result.slug);
  }

  if (create || 'description' in body) {
    if (body.description === null || body.description === undefined) {
      result.description = null;
    } else if (typeof body.description === 'string') {
      const description = body.description.trim();
      if (description.length > 2000) {
        throw new AgentValidationError('description must be at most 2000 characters', ['description']);
      }
      result.description = description || null;
    } else {
      throw new AgentValidationError('description must be a string or null', ['description']);
    }
  }

  if (!create) return result;
  if (result.name === undefined || result.slug === undefined) {
    throw new AgentValidationError('agent name and slug are required', ['name', 'slug']);
  }
  return {
    name: result.name,
    slug: result.slug,
    description: result.description ?? null,
  };
}

function configInput(input: unknown): Record<string, unknown> {
  if (!isObject(input)) throw new AgentValidationError('request body must be an object');
  const fields = [
    'system_prompt',
    'provider_id',
    'model_id',
    'generation_settings',
    'tool_bindings',
    'knowledge_base_bindings',
  ];
  return Object.fromEntries(fields.filter((field) => field in input).map((field) => [field, input[field]]));
}

export class AgentService {
  private get prisma() {
    return getPrisma();
  }

  async create(
    organizationId: string,
    workspaceId: string,
    createdById: string,
    input: unknown,
  ) {
    const metadata = metadataFromInput(input, true);
    const config = parseDraftConfig(configInput(input), { partial: false, allowChangeNote: false });
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const workspace = await assertWorkspace(transaction, organizationId, workspaceId);
        if (workspace.isArchived) throw new WorkspaceArchivedError();
        const agent = await transaction.agent.create({
          data: {
            id: randomUUID(),
            organizationId,
            workspaceId,
            name: metadata.name,
            slug: metadata.slug,
            description: metadata.description,
            createdById,
          },
        });
        await transaction.agentVersion.create({
          data: {
            id: randomUUID(),
            agentId: agent.id,
            createdById,
            systemPrompt: config.systemPrompt,
            providerId: config.providerId,
            modelId: config.modelId,
            generationSettings: config.generationSettings,
            toolBindings: config.toolBindings,
            knowledgeBaseBindings: config.knowledgeBaseBindings,
          },
        });
        return agent;
      });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002')) {
        throw new AgentSlugConflictError(metadata.slug);
      }
      throw error;
    }
  }

  async list(
    organizationId: string,
    workspaceId: string,
    options: { status?: string; includeArchived?: boolean } = {},
  ) {
    await assertWorkspace(this.prisma, organizationId, workspaceId);
    const status = options.status;
    if (status !== undefined && !['draft', 'published', 'archived'].includes(status)) {
      throw new AgentValidationError('status must be draft, published or archived', ['status']);
    }
    return this.prisma.agent.findMany({
      where: {
        organizationId,
        workspaceId,
        ...(status !== undefined
          ? { status }
          : options.includeArchived
            ? {}
            : { status: { not: 'archived' } }),
      },
      orderBy: [{ createdAt: 'asc' }, { slug: 'asc' }],
    });
  }

  async get(organizationId: string, workspaceId: string, agentId: string) {
    return findAgent(this.prisma, organizationId, workspaceId, agentId);
  }

  async update(
    organizationId: string,
    workspaceId: string,
    agentId: string,
    input: unknown,
  ) {
    const metadata = metadataFromInput(input, false);
    const agent = await findAgent(this.prisma, organizationId, workspaceId, agentId);
    if (agent.status === 'archived') throw new AgentArchivedError();

    if (metadata.slug && metadata.slug !== agent.slug) {
      assertSlug(metadata.slug);
      const existing = await this.prisma.agent.findFirst({
        where: { workspaceId, slug: metadata.slug, id: { not: agent.id } },
        select: { id: true },
      });
      if (existing) throw new AgentSlugConflictError(metadata.slug);
    }

    const data: Prisma.AgentUpdateInput = {};
    if (metadata.name !== undefined) data.name = metadata.name;
    if (metadata.slug !== undefined) data.slug = metadata.slug;
    if (metadata.description !== undefined) data.description = metadata.description;
    if (!Object.keys(data).length) return agent;

    try {
      return await this.prisma.agent.update({ where: { id: agentId }, data });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002')) {
        throw new AgentSlugConflictError(metadata.slug ?? agent.slug);
      }
      throw error;
    }
  }

  async archive(organizationId: string, workspaceId: string, agentId: string) {
    const agent = await findAgent(this.prisma, organizationId, workspaceId, agentId);
    if (agent.status === 'archived') return agent;
    return this.prisma.agent.update({
      where: { id: agentId },
      data: { status: 'archived', archivedAt: new Date() },
    });
  }

  async getDraft(organizationId: string, workspaceId: string, agentId: string) {
    const agent = await findAgent(this.prisma, organizationId, workspaceId, agentId);
    try {
      return await getOrCreateDraft(this.prisma, agent.id, agent.createdById);
    } catch (error) {
      if (!isPrismaErrorCode(error, 'P2002')) throw error;
      const raced = await findDraft(this.prisma, agent.id);
      if (!raced) throw error;
      return raced;
    }
  }

  async updateDraft(
    organizationId: string,
    workspaceId: string,
    agentId: string,
    input: unknown,
  ) {
    const patch = parseDraftConfig(input, { partial: true });
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const agent = await findAgent(transaction, organizationId, workspaceId, agentId);
        if (agent.status === 'archived') throw new AgentArchivedError();
        const draft = await getOrCreateDraft(transaction, agent.id, agent.createdById);
        const data: Prisma.AgentVersionUpdateInput = {};
        if (patch.systemPrompt !== undefined) data.systemPrompt = patch.systemPrompt;
        if (patch.providerId !== undefined) data.providerId = patch.providerId;
        if (patch.modelId !== undefined) data.modelId = patch.modelId;
        if (patch.generationSettings !== undefined) data.generationSettings = patch.generationSettings;
        if (patch.toolBindings !== undefined) data.toolBindings = patch.toolBindings;
        if (patch.knowledgeBaseBindings !== undefined) {
          data.knowledgeBaseBindings = patch.knowledgeBaseBindings;
        }
        if (patch.changeNote !== undefined) data.changeNote = patch.changeNote;
        if (!Object.keys(data).length) return draft;
        return transaction.agentVersion.update({ where: { id: draft.id }, data });
      }, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002') || isPrismaErrorCode(error, 'P2034')) {
        throw new ConcurrentUpdateError();
      }
      throw error;
    }
  }

  async publish(
    organizationId: string,
    workspaceId: string,
    agentId: string,
    publishedById: string,
    input: unknown,
  ) {
    const payload = parseDraftConfig(input ?? {}, { partial: true });
    const invalidPayloadFields = Object.keys(payload).filter((field) => field !== 'changeNote');
    if (invalidPayloadFields.length) {
      throw new AgentValidationError('publish request only accepts change_note', invalidPayloadFields);
    }
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const agent = await findAgent(transaction, organizationId, workspaceId, agentId);
        if (agent.status === 'archived') throw new AgentArchivedError();
        const draft = await getOrCreateDraft(transaction, agent.id, agent.createdById);
        const invalidFields = validatePublishableConfig(draft);
        if (invalidFields.length) throw new DraftIncompleteError(invalidFields);

        const config = parseDraftConfig(
          {
            system_prompt: draft.systemPrompt,
            provider_id: draft.providerId,
            model_id: draft.modelId,
            generation_settings: draft.generationSettings,
            tool_bindings: draft.toolBindings,
            knowledge_base_bindings: draft.knowledgeBaseBindings,
          },
          { partial: false, allowChangeNote: false },
        );
        if (!config.systemPrompt || !config.providerId || !config.modelId) {
          throw new DraftIncompleteError(['system_prompt', 'provider_id', 'model_id']);
        }

        const latest = await transaction.agentVersion.aggregate({
          where: { agentId: agent.id },
          _max: { versionNumber: true },
        });
        const version = await transaction.agentVersion.create({
          data: {
            id: randomUUID(),
            agentId: agent.id,
            versionNumber: (latest._max.versionNumber ?? 0) + 1,
            systemPrompt: config.systemPrompt,
            providerId: config.providerId,
            modelId: config.modelId,
            generationSettings: config.generationSettings,
            toolBindings: config.toolBindings,
            knowledgeBaseBindings: config.knowledgeBaseBindings,
            changeNote: payload.changeNote ?? draft.changeNote,
            createdById: publishedById,
            publishedAt: new Date(),
          },
        });
        await transaction.agent.update({
          where: { id: agent.id },
          data: { currentVersionId: version.id, status: 'published' },
        });
        await transaction.agentVersion.update({
          where: { id: draft.id },
          data: { changeNote: null },
        });
        return version;
      }, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002') || isPrismaErrorCode(error, 'P2034')) {
        throw new PublishConflictError();
      }
      throw error;
    }
  }

  async listVersions(organizationId: string, workspaceId: string, agentId: string) {
    const agent = await findAgent(this.prisma, organizationId, workspaceId, agentId);
    return this.prisma.agentVersion.findMany({
      where: { agentId: agent.id, publishedAt: { not: null } },
      orderBy: { versionNumber: 'desc' },
    });
  }

  async getVersion(
    organizationId: string,
    workspaceId: string,
    agentId: string,
    versionId: string,
  ) {
    const agent = await findAgent(this.prisma, organizationId, workspaceId, agentId);
    const version = await this.prisma.agentVersion.findFirst({
      where: { id: versionId, agentId: agent.id, publishedAt: { not: null } },
    });
    if (!version) throw new AgentVersionNotFoundError('version not found');
    return version;
  }

  async restore(
    organizationId: string,
    workspaceId: string,
    agentId: string,
    versionId: string,
  ) {
    try {
      return await this.prisma.$transaction(async (transaction) => {
        const agent = await findAgent(transaction, organizationId, workspaceId, agentId);
        if (agent.status === 'archived') throw new AgentArchivedError();
        const source = await transaction.agentVersion.findFirst({
          where: { id: versionId, agentId: agent.id, publishedAt: { not: null } },
        });
        if (!source) throw new AgentVersionNotFoundError('version not found');
        const config = parseDraftConfig(
          {
            system_prompt: source.systemPrompt,
            provider_id: source.providerId,
            model_id: source.modelId,
            generation_settings: source.generationSettings,
            tool_bindings: source.toolBindings,
            knowledge_base_bindings: source.knowledgeBaseBindings,
          },
          { partial: false, allowChangeNote: false },
        );
        const draft = await getOrCreateDraft(transaction, agent.id, agent.createdById);
        return transaction.agentVersion.update({
          where: { id: draft.id },
          data: {
            systemPrompt: config.systemPrompt,
            providerId: config.providerId,
            modelId: config.modelId,
            generationSettings: config.generationSettings,
            toolBindings: config.toolBindings,
            knowledgeBaseBindings: config.knowledgeBaseBindings,
            changeNote: `Restored from version ${source.versionNumber}`,
          },
        });
      }, { isolationLevel: 'Serializable' });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002') || isPrismaErrorCode(error, 'P2034')) {
        throw new ConcurrentUpdateError();
      }
      throw error;
    }
  }
}
