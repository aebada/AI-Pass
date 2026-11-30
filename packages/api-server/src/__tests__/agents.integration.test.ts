import { randomUUID } from 'node:crypto';
import { disconnectPrisma, getPrisma } from '@ai-pass/db';
import type { Express } from 'express';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApiServer } from '../index.js';
import { bootstrapAgentTemplates } from '../seed/agent-templates.js';
import { resetDatabase, signedInAgent } from './support.js';

const hasDatabase = Boolean(process.env.DATABASE_URL);

if (!hasDatabase && process.env.CI) {
  throw new Error(
    'DATABASE_URL is not set in CI. The agents integration suite must run there, ' +
      'not skip. Check the env list on the test task in turbo.json.',
  );
}

describe.skipIf(!hasDatabase)('agent studio API', () => {
  let app: Express;

  beforeAll(() => {
    app = createApiServer();
  });

  beforeEach(async () => {
    await resetDatabase();
  });

  afterAll(async () => {
    await disconnectPrisma();
  });

  async function createAgent(email: string) {
    const signedIn = await signedInAgent(app, email);
    const workspaceId = signedIn.me.workspaces[0]!.id;
    const base = `/api/v1/organizations/${signedIn.me.organizationId}/workspaces/${workspaceId}/agents`;
    const response = await signedIn.agent.post(base).send({ name: 'Policy Assistant' });
    expect(response.status).toBe(201);
    return { ...signedIn, workspaceId, base, agentId: response.body.id as string };
  }

  it('creates a draft, publishes immutable versions and restores a snapshot to the draft', async () => {
    const { agent, base, agentId } = await createAgent('agent-lifecycle@example.com');
    const item = `${base}/${agentId}`;
    const draftUrl = `${item}/draft`;

    const draft = await agent.get(draftUrl);
    expect(draft.status).toBe(200);
    expect(draft.body.is_published).toBe(false);
    expect(draft.body.system_prompt).toBeNull();

    const configured = await agent.patch(draftUrl).send({
      system_prompt: 'Use only verified policy sources.',
      provider_id: 'OpenAI',
      model_id: 'gpt-4o-mini',
      generation_settings: { temperature: 0.2, max_tokens: 1024 },
      tool_bindings: [],
      knowledge_base_bindings: [],
      change_note: 'Initial reviewed configuration',
    });
    expect(configured.status).toBe(200);

    const first = await agent.post(`${item}/publish`).send({});
    expect(first.status).toBe(201);
    expect(first.body.version_number).toBe(1);
    expect(first.body.is_published).toBe(true);

    const edited = await agent.patch(draftUrl).send({ system_prompt: 'A newer draft.' });
    expect(edited.body.system_prompt).toBe('A newer draft.');
    const second = await agent.post(`${item}/publish`).send({ change_note: 'Second release' });
    expect(second.status).toBe(201);
    expect(second.body.version_number).toBe(2);

    const history = await agent.get(`${item}/versions`);
    expect(history.body.map((version: { version_number: number }) => version.version_number)).toEqual([2, 1]);
    const original = await agent.get(`${item}/versions/${first.body.id}`);
    expect(original.body.system_prompt).toBe('Use only verified policy sources.');

    const restored = await agent.post(`${item}/versions/${first.body.id}/restore`);
    expect(restored.status).toBe(200);
    expect(restored.body.system_prompt).toBe('Use only verified policy sources.');
    const currentAgent = await agent.get(item);
    expect(currentAgent.body.current_version_id).toBe(second.body.id);
  });

  it('rejects invalid and credential-bearing configuration without leaking secrets', async () => {
    const { agent, base, agentId } = await createAgent('agent-validation@example.com');
    const draftUrl = `${base}/${agentId}/draft`;
    const secret = 'sk-' + 'b'.repeat(30);

    const invalid = await agent.patch(draftUrl).send({ api_key: 'never-store-this' });
    expect(invalid.status).toBe(400);
    expect(JSON.stringify(invalid.body)).not.toContain('never-store-this');

    const credential = await agent.patch(draftUrl).send({ system_prompt: `Secret: ${secret}` });
    expect(credential.status).toBe(400);
    expect(JSON.stringify(credential.body)).not.toContain(secret);

    const publish = await agent.post(`${base}/${agentId}/publish`).send({});
    expect(publish.status).toBe(400);
    expect(publish.body.error.fields).toEqual(['system_prompt', 'provider_id', 'model_id']);
    expect(await getPrisma().agentVersion.count({ where: { agentId, publishedAt: { not: null } } })).toBe(0);
  });

  it('scopes agent reads to the requested workspace and soft-archives agents', async () => {
    const { agent, me, base, agentId } = await createAgent('agent-scope@example.com');
    const secondWorkspace = await agent
      .post(`/api/v1/organizations/${me.organizationId}/workspaces`)
      .send({ name: 'Other Workspace' });
    expect(secondWorkspace.status).toBe(201);
    const wrongWorkspaceUrl =
      `/api/v1/organizations/${me.organizationId}/workspaces/` +
      `${secondWorkspace.body.workspace.id}/agents/${agentId}`;
    expect((await agent.get(wrongWorkspaceUrl)).status).toBe(404);

    const archived = await agent.post(`${base}/${agentId}/archive`);
    expect(archived.status).toBe(200);
    expect(archived.body.status).toBe('archived');
    expect((await agent.patch(`${base}/${agentId}`).send({ name: 'Cannot edit' })).status).toBe(409);
    expect((await agent.get(`${base}?include_archived=true`)).body).toHaveLength(1);
    expect((await agent.get(base)).body).toHaveLength(0);
  });

  it('refuses to create agents in archived workspaces', async () => {
    const signedIn = await signedInAgent(app, 'archived-workspace@example.com');
    const workspaceId = signedIn.me.workspaces[0]!.id;
    await getPrisma().team.update({
      where: { id: workspaceId },
      data: { isArchived: true },
    });

    const response = await signedIn.agent
      .post(`/api/v1/organizations/${signedIn.me.organizationId}/workspaces/${workspaceId}/agents`)
      .send({ name: 'Blocked Agent' });

    expect(response.status).toBe(409);
    expect(await getPrisma().agent.count({ where: { workspaceId } })).toBe(0);
  });

  it('seeds three validated templates idempotently per workspace', async () => {
    const signedIn = await signedInAgent(app, 'agent-templates@example.com');
    const workspaceId = signedIn.me.workspaces[0]!.id;
    const organizationId = signedIn.me.organizationId!;

    const first = await bootstrapAgentTemplates(organizationId, workspaceId, signedIn.me.user.id);
    const second = await bootstrapAgentTemplates(organizationId, workspaceId, signedIn.me.user.id);

    expect(first).toHaveLength(3);
    expect(first.every((result) => result.created)).toBe(true);
    expect(second.every((result) => !result.created)).toBe(true);
    expect(new Set(first.map((result) => result.agent.slug)).size).toBe(3);
    expect(await getPrisma().agent.count({ where: { organizationId, workspaceId } })).toBe(3);
    expect(await getPrisma().agentVersion.count()).toBe(3);
  });

  it('allows workspace members to read but not modify agents', async () => {
    const owner = await createAgent('agent-owner@example.com');
    const member = await signedInAgent(app, 'agent-member@example.com');
    const prisma = getPrisma();
    await prisma.member.create({
      data: {
        id: randomUUID(),
        organizationId: owner.me.organizationId!,
        userId: member.me.user.id,
        role: 'member',
      },
    });
    await prisma.teamMember.create({
      data: { id: randomUUID(), teamId: owner.workspaceId, userId: member.me.user.id },
    });
    await prisma.session.updateMany({
      where: { userId: member.me.user.id },
      data: { activeOrganizationId: owner.me.organizationId },
    });

    const url = `${owner.base}/${owner.agentId}`;
    expect((await member.agent.get(url)).status).toBe(200);
    expect((await member.agent.patch(url).send({ name: 'Not allowed' })).status).toBe(403);
  });
});
