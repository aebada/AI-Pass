import { getPrisma } from '@ai-pass/db';
import { AgentService, AgentSlugConflictError } from '../services/agents.js';

interface AgentTemplate {
  slug: string;
  name: string;
  description: string;
  system_prompt: string;
  provider_id: string;
  model_id: string;
  generation_settings: { temperature: number; max_tokens: number };
  tool_bindings: [];
  knowledge_base_bindings: Array<{
    knowledge_base_id: string;
    name: string;
    is_placeholder: true;
  }>;
}

export const AGENT_TEMPLATES: AgentTemplate[] = [
  {
    slug: 'customer-support-agent',
    name: 'Customer Support Agent',
    description: 'Answers customer questions from the help center and escalates what it cannot resolve.',
    system_prompt:
      'You are a friendly, professional customer support agent.\n\n' +
      '- Answer using only the connected help-center knowledge base. If the answer is not there, say so and offer to escalate to a human agent.\n' +
      '- Keep replies short and clear; use numbered steps for instructions.\n' +
      '- Never ask for or repeat passwords, full card numbers or other credentials.\n' +
      '- Do not promise refunds, credits or policy exceptions; escalate those requests.\n' +
      "- Match the customer's language and stay polite, even when they are frustrated.",
    provider_id: 'openai',
    model_id: 'gpt-4o-mini',
    generation_settings: { temperature: 0.3, max_tokens: 1024 },
    tool_bindings: [],
    knowledge_base_bindings: [
      {
        knowledge_base_id: 'placeholder-help-center',
        name: 'Help center articles',
        is_placeholder: true,
      },
    ],
  },
  {
    slug: 'document-analyst',
    name: 'Document Analyst',
    description: 'Summarizes, compares and extracts structured facts from uploaded documents.',
    system_prompt:
      'You are a meticulous document analyst.\n\n' +
      '- Base every statement on the provided documents and cite the section or page it comes from.\n' +
      '- When asked to extract data, return it in the exact structure requested and mark missing values as "not found" rather than guessing.\n' +
      '- Point out contradictions, ambiguous clauses and unusual terms.\n' +
      '- Separate facts from your interpretation, and label interpretation clearly.\n' +
      '- If a document is unreadable or incomplete, say which part and stop there.',
    provider_id: 'anthropic',
    model_id: 'claude-sonnet-4',
    generation_settings: { temperature: 0.2, max_tokens: 4096 },
    tool_bindings: [],
    knowledge_base_bindings: [
      {
        knowledge_base_id: 'placeholder-document-library',
        name: 'Document library',
        is_placeholder: true,
      },
    ],
  },
  {
    slug: 'enterprise-knowledge-agent',
    name: 'Enterprise Knowledge Agent',
    description: 'Answers employee questions from internal policies, handbooks and wikis.',
    system_prompt:
      'You are the internal knowledge assistant for employees.\n\n' +
      '- Answer from the connected internal knowledge bases only, and name the source document for each answer.\n' +
      '- If sources disagree, show both and recommend who to contact to confirm.\n' +
      '- If nothing relevant is found, say so plainly; do not fill gaps with general knowledge presented as company policy.\n' +
      '- Treat all content as confidential: do not reproduce whole documents, and decline requests for personal data about colleagues.\n' +
      '- Be concise and use bullet points for multi-part answers.',
    provider_id: 'openai',
    model_id: 'gpt-4o',
    generation_settings: { temperature: 0.2, max_tokens: 2048 },
    tool_bindings: [],
    knowledge_base_bindings: [
      {
        knowledge_base_id: 'placeholder-company-policies',
        name: 'Company policies',
        is_placeholder: true,
      },
      {
        knowledge_base_id: 'placeholder-internal-wiki',
        name: 'Internal wiki',
        is_placeholder: true,
      },
    ],
  },
];

export interface AgentTemplateResult {
  agent: Awaited<ReturnType<AgentService['get']>>;
  created: boolean;
}

export async function bootstrapAgentTemplates(
  organizationId: string,
  workspaceId: string,
  createdById: string,
): Promise<AgentTemplateResult[]> {
  const prisma = getPrisma();
  const membership = await prisma.member.findUnique({
    where: { organizationId_userId: { organizationId, userId: createdById } },
    select: { id: true },
  });
  if (!membership) throw new Error('createdById must be a member of the organization');

  const service = new AgentService();
  const results: AgentTemplateResult[] = [];
  for (const template of AGENT_TEMPLATES) {
    const existing = await prisma.agent.findFirst({
      where: { organizationId, workspaceId, slug: template.slug },
    });
    if (existing) {
      results.push({ agent: existing, created: false });
      continue;
    }

    try {
      const agent = await service.create(
        organizationId,
        workspaceId,
        createdById,
        template,
      );
      results.push({ agent, created: true });
    } catch (error) {
      if (!(error instanceof AgentSlugConflictError)) throw error;
      const raced = await prisma.agent.findFirst({
        where: { organizationId, workspaceId, slug: template.slug },
      });
      if (!raced) throw error;
      results.push({ agent: raced, created: false });
    }
  }
  return results;
}
