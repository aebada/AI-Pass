import { disconnectPrisma, getPrisma } from '@ai-pass/db';
import type { Express } from 'express';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiServer } from '../index.js';
import { seedLocalData } from '../seed/seed.js';
import { SEED_USERS } from '../seed/data.js';
import { agentFor, resetDatabase, signIn, type MePayload } from './support.js';

const hasDatabase = Boolean(process.env.DATABASE_URL);

if (!hasDatabase && process.env.CI) {
  throw new Error(
    'DATABASE_URL is not set in CI. The seed integration suite must run there, ' +
      'not skip. Check the env list on the test task in turbo.json.',
  );
}

const SEED_PASSWORD = 'seed-suite-password-2026';

async function counts() {
  const prisma = getPrisma();
  return {
    user: await prisma.user.count(),
    organization: await prisma.organization.count(),
    team: await prisma.team.count(),
    tool: await prisma.tool.count(),
    knowledgeBase: await prisma.knowledgeBase.count(),
    agent: await prisma.agent.count(),
  };
}

describe.skipIf(!hasDatabase)('local seed', () => {
  let app: Express;

  beforeAll(() => {
    app = createApiServer();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  async function signedIn(email: string) {
    const agent = agentFor(app);
    const response = await signIn(agent, email, SEED_PASSWORD);
    expect(response.status).toBe(200);
    return agent;
  }

  it('creates the sample data on the first run', async () => {
    const { created } = await seedLocalData({ password: SEED_PASSWORD });

    expect(created).toEqual({
      users: 5,
      organizations: 2,
      workspaces: 3,
      tools: 4,
      knowledgeBases: 4,
      agents: 1,
    });
  });

  it('creates nothing on a second run', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const before = await counts();

    const { created } = await seedLocalData({ password: SEED_PASSWORD });

    expect(created).toEqual({
      users: 0,
      organizations: 0,
      workspaces: 0,
      tools: 0,
      knowledgeBases: 0,
      agents: 0,
    });
    expect(await counts()).toEqual(before);
  });

  it('recreates a deleted row but never overwrites an edited one', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const prisma = getPrisma();
    await prisma.tool.deleteMany({ where: { slug: 'issue-refund' } });
    const member = await prisma.user.findUniqueOrThrow({ where: { email: 'member@acme.test' } });
    await prisma.member.updateMany({ where: { userId: member.id }, data: { role: 'admin' } });

    const { created } = await seedLocalData({ password: SEED_PASSWORD });

    expect(created.tools).toBe(1);
    expect(await prisma.tool.count({ where: { slug: 'issue-refund' } })).toBe(1);
    const row = await prisma.member.findFirstOrThrow({ where: { userId: member.id } });
    expect(row.role).toBe('admin');
  });

  it('creates a draft Customer Support Agent in the Acme Support workspace', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const prisma = getPrisma();
    const support = await prisma.team.findFirstOrThrow({ where: { name: 'Support' } });

    const agents = await prisma.agent.findMany({ where: { workspaceId: support.id } });

    expect(agents.map((a) => [a.slug, a.status])).toEqual([['customer-support-agent', 'draft']]);
    expect(await prisma.agentVersion.count({ where: { agentId: agents[0]!.id } })).toBe(1);
  });

  it('applies the default workspace settings to every workspace', async () => {
    await seedLocalData({ password: SEED_PASSWORD });

    const settings = await getPrisma().workspaceSettings.findMany();

    expect(settings).toHaveLength(3);
    for (const row of settings) {
      expect(row.defaultModelId).toBe('mock-1');
      expect(row.allowedProviders).toEqual(['mock', 'local', 'openai', 'anthropic', 'mistral']);
    }
  });

  it('lets the Acme owner sign in and see both workspaces', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const agent = await signedIn('owner@acme.test');

    const me = (await agent.get('/api/v1/me')).body as MePayload;

    expect(me.role).toBe('owner');
    expect(me.workspaces.map((w) => w.name).sort()).toEqual(['Finance', 'Support']);
  });

  it('shows the Acme member only the Support workspace', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const agent = await signedIn('member@acme.test');

    const me = (await agent.get('/api/v1/me')).body as MePayload;

    expect(me.workspaces.map((w) => w.name)).toEqual(['Support']);
  });

  it('keeps the Globex member out of the Acme workspace', async () => {
    await seedLocalData({ password: SEED_PASSWORD });
    const support = await getPrisma().team.findFirstOrThrow({ where: { name: 'Support' } });
    const agent = await signedIn('member@globex.test');

    const response = await agent.get(`/api/v1/workspaces/${support.id}/tools`);

    expect(response.status).toBe(404);
  });

  it('does not provision extra organizations when seeded users sign in', async () => {
    await seedLocalData({ password: SEED_PASSWORD });

    for (const user of SEED_USERS) {
      await signedIn(user.email);
    }

    expect(await getPrisma().organization.count()).toBe(2);
  });

  it('refuses to run outside local and test environments', async () => {
    vi.stubEnv('APP_ENV', 'production');

    await expect(seedLocalData({ password: SEED_PASSWORD })).rejects.toThrow(
      'Seeding is only allowed when APP_ENV is local or test',
    );
    expect(await counts()).toEqual({
      user: 0,
      organization: 0,
      team: 0,
      tool: 0,
      knowledgeBase: 0,
      agent: 0,
    });
  });

  describe('development workspace defaults', () => {
    async function createWorkspace(name: string) {
      await seedLocalData({ password: SEED_PASSWORD });
      const agent = await signedIn('owner@acme.test');
      const me = (await agent.get('/api/v1/me')).body as MePayload;
      const response = await agent
        .post(`/api/v1/organizations/${me.organizationId}/workspaces`)
        .send({ name });
      expect(response.status).toBe(201);
      return getPrisma().workspaceSettings.findUniqueOrThrow({
        where: { teamId: response.body.workspace.id },
      });
    }

    it('gives a workspace created through the API the mock provider defaults', async () => {
      const settings = await createWorkspace('Created via API');

      expect(settings.defaultProviderId).toBe('mock');
      expect(settings.defaultModelId).toBe('mock-1');
      expect(settings.allowedProviders).toEqual(['mock', 'local', 'openai', 'anthropic', 'mistral']);
    });

    it('follows DEFAULT_MODEL_PROVIDER and has no model for a non-mock provider', async () => {
      vi.stubEnv('DEFAULT_MODEL_PROVIDER', 'local');

      const settings = await createWorkspace('Created for local model');

      expect(settings.defaultProviderId).toBe('local');
      expect(settings.defaultModelId).toBeNull();
    });
  });
});
