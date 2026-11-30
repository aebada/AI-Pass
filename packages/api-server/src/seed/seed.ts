import { randomUUID } from 'node:crypto';
import { getAuth } from '@ai-pass/auth-core/server';
import { getPrisma } from '@ai-pass/db';
import { developmentWorkspaceSettings, isDevelopmentEnv } from '@ai-pass/shared';
import { AgentService } from '../services/agents.js';
import { AGENT_TEMPLATES } from './agent-templates.js';
import { SEED_ORGANIZATIONS, SEED_USERS } from './data.js';

export interface SeedResult {
  created: {
    users: number;
    organizations: number;
    workspaces: number;
    tools: number;
    knowledgeBases: number;
    agents: number;
  };
}

/**
 * Creates the local sample data. Only ever adds what is missing: existing rows
 * are never updated or deleted, so re-running is safe and keeps local edits.
 * Memberships are created before anyone signs in, so first sign-in does not
 * provision a personal organization.
 */
export async function seedLocalData(options: { password: string }): Promise<SeedResult> {
  if (!isDevelopmentEnv()) {
    throw new Error('Seeding is only allowed when APP_ENV is local or test');
  }

  const prisma = getPrisma();
  const created = { users: 0, organizations: 0, workspaces: 0, tools: 0, knowledgeBases: 0, agents: 0 };
  const agentService = new AgentService();

  const userIds = new Map<string, string>();
  for (const seedUser of SEED_USERS) {
    let user = await prisma.user.findUnique({ where: { email: seedUser.email } });
    if (!user) {
      await getAuth().api.signUpEmail({
        body: { email: seedUser.email, password: options.password, name: seedUser.name },
      });
      user = await prisma.user.findUnique({ where: { email: seedUser.email } });
      if (!user) throw new Error(`Sign-up did not create ${seedUser.email}`);
      created.users += 1;
    }
    userIds.set(seedUser.email, user.id);
  }

  const userId = (email: string): string => {
    const id = userIds.get(email);
    if (!id) throw new Error(`Seed references unknown user ${email}`);
    return id;
  };

  // Non-null: the development check at the top of this function passed.
  const workspaceDefaults = developmentWorkspaceSettings()!;

  for (const seedOrg of SEED_ORGANIZATIONS) {
    let organization = await prisma.organization.findUnique({ where: { slug: seedOrg.slug } });
    if (!organization) {
      organization = await prisma.organization.create({
        data: { id: randomUUID(), name: seedOrg.name, slug: seedOrg.slug },
      });
      created.organizations += 1;
    }

    for (const member of seedOrg.members) {
      const existing = await prisma.member.findFirst({
        where: { organizationId: organization.id, userId: userId(member.email) },
      });
      if (!existing) {
        await prisma.member.create({
          data: {
            id: randomUUID(),
            organizationId: organization.id,
            userId: userId(member.email),
            role: member.role,
          },
        });
      }
    }

    for (const seedWorkspace of seedOrg.workspaces) {
      let team = await prisma.team.findFirst({
        where: { organizationId: organization.id, name: seedWorkspace.name },
      });
      if (!team) {
        team = await prisma.team.create({
          data: {
            id: randomUUID(),
            name: seedWorkspace.name,
            organizationId: organization.id,
            memberCount: seedWorkspace.members.length,
          },
        });
        created.workspaces += 1;
      }

      for (const email of seedWorkspace.members) {
        const existing = await prisma.teamMember.findFirst({
          where: { teamId: team.id, userId: userId(email) },
        });
        if (!existing) {
          await prisma.teamMember.create({
            data: { id: randomUUID(), teamId: team.id, userId: userId(email) },
          });
        }
      }

      const settings = await prisma.workspaceSettings.findUnique({ where: { teamId: team.id } });
      if (!settings) {
        await prisma.workspaceSettings.create({
          data: { teamId: team.id, ...workspaceDefaults },
        });
      }

      for (const tool of seedWorkspace.tools) {
        const existing = await prisma.tool.findUnique({
          where: { teamId_slug: { teamId: team.id, slug: tool.slug } },
        });
        if (!existing) {
          await prisma.tool.create({
            data: {
              id: randomUUID(),
              teamId: team.id,
              name: tool.name,
              slug: tool.slug,
              description: tool.description,
              inputSchema: tool.inputSchema as object,
              kind: tool.kind,
              enabled: tool.enabled,
            },
          });
          created.tools += 1;
        }
      }

      for (const kb of seedWorkspace.knowledgeBases) {
        const existing = await prisma.knowledgeBase.findFirst({
          where: { teamId: team.id, name: kb.name },
        });
        if (!existing) {
          await prisma.knowledgeBase.create({
            data: {
              id: randomUUID(),
              teamId: team.id,
              name: kb.name,
              description: kb.description,
              status: kb.status,
              sourceType: 'placeholder',
              createdById: userId(seedOrg.knowledgeBaseCreator),
            },
          });
          created.knowledgeBases += 1;
        }
      }

      for (const slug of seedWorkspace.agents) {
        const existing = await prisma.agent.findFirst({ where: { workspaceId: team.id, slug } });
        if (!existing) {
          const template = AGENT_TEMPLATES.find((candidate) => candidate.slug === slug);
          if (!template) throw new Error(`Seed references unknown agent template ${slug}`);
          await agentService.create(
            organization.id,
            team.id,
            userId(seedOrg.knowledgeBaseCreator),
            template,
          );
          created.agents += 1;
        }
      }
    }
  }

  return { created };
}
