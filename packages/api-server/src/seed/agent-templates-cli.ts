import '../load-env.js';
import { disconnectPrisma } from '@ai-pass/db';
import { bootstrapAgentTemplates } from './agent-templates.js';

// IDs are not UUIDs: Better Auth generates its own user ids. bootstrapAgentTemplates
// checks that the user is a member of the organization, which also rejects bad ids.
function argument(name: string): string {
  const index = process.argv.indexOf(name);
  const value = index >= 0 ? process.argv[index + 1]?.trim() : undefined;
  if (!value || value.startsWith('--')) {
    throw new Error(`expected ${name} followed by an id`);
  }
  return value;
}

try {
  const organizationId = argument('--organization-id');
  const workspaceId = argument('--workspace-id');
  const createdById = argument('--created-by');
  const results = await bootstrapAgentTemplates(organizationId, workspaceId, createdById);
  for (const result of results) {
    console.log(`${result.created ? 'created' : 'exists '}  ${result.agent.slug}  (${result.agent.id})`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}
