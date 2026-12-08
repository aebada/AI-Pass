// Sample data for local development and testing. Everything here is fictional.

export type OrgRole = 'owner' | 'admin' | 'member';

export interface SeedUser {
  email: string;
  name: string;
}

export interface SeedTool {
  slug: string;
  name: string;
  description: string;
  kind: 'READ' | 'WRITE';
  enabled: boolean;
  inputSchema: Record<string, unknown>;
}

export interface SeedKnowledgeBase {
  name: string;
  description: string;
  status: 'ACTIVE' | 'PENDING' | 'ARCHIVED';
}

export interface SeedWorkspace {
  name: string;
  /** Emails of the users who belong to this workspace. */
  members: string[];
  tools: SeedTool[];
  knowledgeBases: SeedKnowledgeBase[];
  /** Slugs of agent templates (see agent-templates.ts) to create as draft agents. */
  agents: string[];
}

export interface SeedOrganization {
  name: string;
  slug: string;
  /** Email of the user recorded as creator of the knowledge bases and agents. */
  knowledgeBaseCreator: string;
  members: Array<{ email: string; role: OrgRole }>;
  workspaces: SeedWorkspace[];
}

export const SEED_USERS: SeedUser[] = [
  { email: 'owner@acme.test', name: 'Acme Owner' },
  { email: 'admin@acme.test', name: 'Acme Admin' },
  { email: 'member@acme.test', name: 'Acme Member' },
  { email: 'owner@globex.test', name: 'Globex Owner' },
  { email: 'member@globex.test', name: 'Globex Member' },
];

const orderSchema = {
  type: 'object',
  properties: { orderId: { type: 'string' } },
  required: ['orderId'],
};

export const SEED_ORGANIZATIONS: SeedOrganization[] = [
  {
    name: 'Acme Test Co',
    slug: 'acme-test-co',
    knowledgeBaseCreator: 'owner@acme.test',
    members: [
      { email: 'owner@acme.test', role: 'owner' },
      { email: 'admin@acme.test', role: 'admin' },
      { email: 'member@acme.test', role: 'member' },
    ],
    workspaces: [
      {
        name: 'Support',
        members: ['owner@acme.test', 'admin@acme.test', 'member@acme.test'],
        tools: [
          {
            slug: 'look-up-order',
            name: 'Look up order',
            description: 'Finds an order by its id.',
            kind: 'READ',
            enabled: true,
            inputSchema: orderSchema,
          },
          {
            slug: 'issue-refund',
            name: 'Issue refund',
            description: 'Refunds an order.',
            kind: 'WRITE',
            enabled: true,
            inputSchema: orderSchema,
          },
          {
            slug: 'legacy-crm-export',
            name: 'Legacy CRM export',
            description: 'Exports customers from the old CRM. Disabled.',
            kind: 'READ',
            enabled: false,
            inputSchema: {
              type: 'object',
              properties: { since: { type: 'string' } },
            },
          },
        ],
        knowledgeBases: [
          { name: 'Help center articles', description: 'Public help articles.', status: 'ACTIVE' },
          { name: 'Return policy drafts', description: 'Drafts awaiting review.', status: 'PENDING' },
          { name: 'Old FAQ', description: 'Retired FAQ content.', status: 'ARCHIVED' },
        ],
        agents: ['customer-support-agent'],
      },
      {
        name: 'Finance',
        members: ['owner@acme.test', 'admin@acme.test'],
        tools: [],
        knowledgeBases: [],
        agents: [],
      },
    ],
  },
  {
    name: 'Globex Test Co',
    slug: 'globex-test-co',
    knowledgeBaseCreator: 'owner@globex.test',
    members: [
      { email: 'owner@globex.test', role: 'owner' },
      { email: 'member@globex.test', role: 'member' },
    ],
    workspaces: [
      {
        name: 'Operations',
        members: ['owner@globex.test', 'member@globex.test'],
        tools: [
          {
            slug: 'check-shipment',
            name: 'Check shipment',
            description: 'Looks up the status of a shipment.',
            kind: 'READ',
            enabled: true,
            inputSchema: {
              type: 'object',
              properties: { shipmentId: { type: 'string' } },
              required: ['shipmentId'],
            },
          },
        ],
        knowledgeBases: [
          { name: 'Warehouse manual', description: 'Warehouse procedures.', status: 'ACTIVE' },
        ],
        agents: [],
      },
    ],
  },
];
