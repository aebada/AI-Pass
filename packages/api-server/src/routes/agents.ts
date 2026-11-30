import {
  requireAuth,
  requireOrganization,
  requirePermission,
  requireWorkspace,
} from '@ai-pass/auth-core/server';
import type { Prisma } from '@ai-pass/db';
import {
  Router,
  type NextFunction,
  type Request,
  type RequestHandler,
  type Response,
} from 'express';
import { AgentConfigError } from '../services/agent-config.js';
import {
  AgentArchivedError,
  AgentNotFoundError,
  AgentService,
  AgentSlugConflictError,
  AgentValidationError,
  ConcurrentUpdateError,
  DraftIncompleteError,
  PublishConflictError,
  WorkspaceArchivedError,
  WorkspaceNotFoundError,
  AgentVersionNotFoundError,
} from '../services/agents.js';

function wrap(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}

function invalidRequest(res: Response, message: string, fields?: string[]): void {
  res.status(400).json({
    error: { code: 'invalid_request', message, ...(fields?.length ? { fields } : {}) },
  });
}

function notFound(res: Response, message: string): void {
  res.status(404).json({ error: { code: 'not_found', message } });
}

function conflict(res: Response, message: string): void {
  res.status(409).json({ error: { code: 'conflict', message } });
}

function agentRead(agent: {
  id: string;
  organizationId: string;
  workspaceId: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  currentVersionId: string | null;
  createdById: string | null;
  archivedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: agent.id,
    organization_id: agent.organizationId,
    workspace_id: agent.workspaceId,
    name: agent.name,
    slug: agent.slug,
    description: agent.description,
    status: agent.status,
    current_version_id: agent.currentVersionId,
    created_by: agent.createdById,
    archived_at: agent.archivedAt,
    created_at: agent.createdAt,
    updated_at: agent.updatedAt,
  };
}

function versionRead(version: {
  id: string;
  agentId: string;
  versionNumber: number | null;
  systemPrompt: string | null;
  providerId: string | null;
  modelId: string | null;
  generationSettings: Prisma.JsonValue;
  toolBindings: Prisma.JsonValue;
  knowledgeBaseBindings: Prisma.JsonValue;
  changeNote: string | null;
  createdById: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: version.id,
    agent_id: version.agentId,
    version_number: version.versionNumber,
    is_published: version.publishedAt !== null,
    system_prompt: version.systemPrompt,
    provider_id: version.providerId,
    model_id: version.modelId,
    generation_settings: version.generationSettings,
    tool_bindings: version.toolBindings,
    knowledge_base_bindings: version.knowledgeBaseBindings,
    change_note: version.changeNote,
    created_by: version.createdById,
    published_at: version.publishedAt,
    created_at: version.createdAt,
    updated_at: version.updatedAt,
  };
}

function versionSummary(version: {
  id: string;
  versionNumber: number | null;
  providerId: string | null;
  modelId: string | null;
  changeNote: string | null;
  createdById: string | null;
  publishedAt: Date | null;
}) {
  return {
    id: version.id,
    version_number: version.versionNumber,
    provider_id: version.providerId,
    model_id: version.modelId,
    change_note: version.changeNote,
    created_by: version.createdById,
    published_at: version.publishedAt,
  };
}

function handleExpectedError(res: Response, error: unknown): boolean {
  if (error instanceof AgentConfigError || error instanceof AgentValidationError) {
    invalidRequest(res, error.message, error.fields);
  } else if (error instanceof WorkspaceNotFoundError) {
    notFound(res, 'Workspace not found');
  } else if (error instanceof AgentVersionNotFoundError) {
    notFound(res, 'Version not found');
  } else if (error instanceof AgentNotFoundError) {
    notFound(res, 'Agent not found');
  } else if (error instanceof AgentSlugConflictError) {
    conflict(res, error.message);
  } else if (
    error instanceof AgentArchivedError ||
    error instanceof PublishConflictError ||
    error instanceof ConcurrentUpdateError
  ) {
    conflict(res, error.message);
  } else if (error instanceof WorkspaceArchivedError) {
    conflict(res, error.message);
  } else if (error instanceof DraftIncompleteError) {
    invalidRequest(res, error.message, error.invalidFields);
  } else {
    return false;
  }
  return true;
}

function respondExpectedError(
  handler: (req: Request, res: Response) => Promise<void>,
): RequestHandler {
  return wrap(async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (!handleExpectedError(res, error)) throw error;
    }
  });
}

function requiredActorId(req: Request, res: Response): string | null {
  const id = req.auth?.user.id;
  if (!id) {
    res.status(401).json({ error: { code: 'unauthenticated', message: 'Sign in required' } });
    return null;
  }
  return id;
}

export function createAgentsRouter(): Router {
  const router = Router();
  const base = '/organizations/:organizationId/workspaces/:workspaceId/agents';
  const guards = [requireAuth(), requireOrganization(), requireWorkspace()];
  const service = new AgentService();

  router.post(
    base,
    ...guards,
    requirePermission({ agent: ['create'] }),
    respondExpectedError(async (req, res) => {
      const actorId = requiredActorId(req, res);
      if (!actorId) return;
      const agent = await service.create(
        req.params.organizationId!,
        req.params.workspaceId!,
        actorId,
        req.body,
      );
      res.status(201).json(agentRead(agent));
    }),
  );

  router.get(
    base,
    ...guards,
    requirePermission({ agent: ['read'] }),
    respondExpectedError(async (req, res) => {
      if (req.query.status !== undefined && typeof req.query.status !== 'string') {
        invalidRequest(res, 'status must be a single value', ['status']);
        return;
      }
      const status = typeof req.query.status === 'string' ? req.query.status : undefined;
      let includeArchived = false;
      if (req.query.include_archived !== undefined) {
        if (req.query.include_archived !== 'true' && req.query.include_archived !== 'false') {
          invalidRequest(res, 'include_archived must be true or false', ['include_archived']);
          return;
        }
        includeArchived = req.query.include_archived === 'true';
      }
      const agents = await service.list(
        req.params.organizationId!,
        req.params.workspaceId!,
        { status, includeArchived },
      );
      res.json(agents.map(agentRead));
    }),
  );

  router.get(
    `${base}/:agentId`,
    ...guards,
    requirePermission({ agent: ['read'] }),
    respondExpectedError(async (req, res) => {
      const agent = await service.get(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
      );
      res.json(agentRead(agent));
    }),
  );

  router.patch(
    `${base}/:agentId`,
    ...guards,
    requirePermission({ agent: ['update'] }),
    respondExpectedError(async (req, res) => {
      const agent = await service.update(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
        req.body,
      );
      res.json(agentRead(agent));
    }),
  );

  router.post(
    `${base}/:agentId/archive`,
    ...guards,
    requirePermission({ agent: ['archive'] }),
    respondExpectedError(async (req, res) => {
      const agent = await service.archive(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
      );
      res.json(agentRead(agent));
    }),
  );

  router.get(
    `${base}/:agentId/draft`,
    ...guards,
    requirePermission({ agent: ['read'] }),
    respondExpectedError(async (req, res) => {
      const draft = await service.getDraft(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
      );
      res.json(versionRead(draft));
    }),
  );

  router.patch(
    `${base}/:agentId/draft`,
    ...guards,
    requirePermission({ agent: ['update'] }),
    respondExpectedError(async (req, res) => {
      const draft = await service.updateDraft(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
        req.body,
      );
      res.json(versionRead(draft));
    }),
  );

  router.post(
    `${base}/:agentId/publish`,
    ...guards,
    requirePermission({ agent: ['publish'] }),
    respondExpectedError(async (req, res) => {
      const actorId = requiredActorId(req, res);
      if (!actorId) return;
      const version = await service.publish(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
        actorId,
        req.body,
      );
      res.status(201).json(versionRead(version));
    }),
  );

  router.get(
    `${base}/:agentId/versions`,
    ...guards,
    requirePermission({ agent: ['read'] }),
    respondExpectedError(async (req, res) => {
      const versions = await service.listVersions(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
      );
      res.json(versions.map(versionSummary));
    }),
  );

  router.get(
    `${base}/:agentId/versions/:versionId`,
    ...guards,
    requirePermission({ agent: ['read'] }),
    respondExpectedError(async (req, res) => {
      const version = await service.getVersion(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
        req.params.versionId!,
      );
      res.json(versionRead(version));
    }),
  );

  router.post(
    `${base}/:agentId/versions/:versionId/restore`,
    ...guards,
    requirePermission({ agent: ['update'] }),
    respondExpectedError(async (req, res) => {
      const draft = await service.restore(
        req.params.organizationId!,
        req.params.workspaceId!,
        req.params.agentId!,
        req.params.versionId!,
      );
      res.json(versionRead(draft));
    }),
  );

  return router;
}
