export type DocsNavItem = {
  href: string;
  label: string;
  description: string;
  group?: string;
};

/**
 * Docs IA — Spread-class depth for AI-Pass:
 * Start → Solutions (lifecycle apps) → Product → Technology → Admin → Reference
 */
export const DOCS_NAV: DocsNavItem[] = [
  {
    href: '/docs/',
    label: 'Overview',
    description: 'Make enterprise AI accessible, governed, and actionable',
    group: 'Start',
  },
  {
    href: '/docs/get-started/',
    label: 'Get started',
    description: 'Sign in, open Chatbox, first governed run',
    group: 'Start',
  },
  {
    href: '/docs/platform-overview/',
    label: 'Platform overview',
    description: 'Launcher, sidebar, apps vs management',
    group: 'Start',
  },
  {
    href: '/docs/solutions/',
    label: 'Solutions overview',
    description: 'Lifecycle apps across R&D, ops, and aftermarket',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/studio/',
    label: 'Build your own',
    description: 'Studio — low-code solutions under guardrails',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/requirements/',
    label: 'Requirements Manager',
    description: 'Intent → structured specs → linked twins',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/explorer/',
    label: 'Product Explorer',
    description: 'Ask the twin — parts, signals, traceability',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/inspector/',
    label: 'Error Inspector',
    description: 'Trace defects to root cause across systems',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/tickets/',
    label: 'Ticket Analyzer',
    description: 'AI summaries, fixes, and multilingual support',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/interoperability/',
    label: 'Interoperability Hub',
    description: 'Agents, models, and systems on one protocol plane',
    group: 'Solutions',
  },
  {
    href: '/docs/solutions/explainability/',
    label: 'Explainability Console',
    description: 'Why agents acted · why models answered',
    group: 'Solutions',
  },
  {
    href: '/docs/chatbox/',
    label: 'Chatbox',
    description: 'Main product chat — goals, builds, commands',
    group: 'Product',
  },
  {
    href: '/docs/concepts/',
    label: 'Concepts',
    description: 'Twin, agent, workflow, rule, autonomy, audit',
    group: 'Product',
  },
  {
    href: '/docs/data-hub/',
    label: 'Map and manage data',
    description: 'Ingest, map, validate, version datasets',
    group: 'Product',
  },
  {
    href: '/docs/technology/',
    label: 'Architecture',
    description: 'Layers, runtime, providers, hosting',
    group: 'Technology',
  },
  {
    href: '/docs/technology/connectors/',
    label: 'Connectors',
    description: 'ERP, CRM, PLM, CAD, tickets — no migration',
    group: 'Technology',
  },
  {
    href: '/docs/technology/interoperability/',
    label: 'Interoperability',
    description: 'Data, agents, models, control planes',
    group: 'Technology',
  },
  {
    href: '/docs/technology/explainability/',
    label: 'Explainability',
    description: 'Citations, policy rationale, model cards',
    group: 'Technology',
  },
  {
    href: '/docs/technology/api/',
    label: 'API & MCP',
    description: 'REST, streaming, agent tool protocols',
    group: 'Technology',
  },
  {
    href: '/docs/technology/security/',
    label: 'Security & residency',
    description: 'Encryption, SSO, air-gap, audit',
    group: 'Technology',
  },
  {
    href: '/docs/roles-and-permissions/',
    label: 'Roles and permissions',
    description: 'Two-key access: resource + action',
    group: 'Admin',
  },
  {
    href: '/docs/settings-and-users/',
    label: 'Settings and users',
    description: 'Profile, invites, roles, sign-in',
    group: 'Admin',
  },
  {
    href: '/docs/trust-and-governance/',
    label: 'Trust and governance',
    description: 'Permission → rules → autonomy ladder',
    group: 'Admin',
  },
  {
    href: '/docs/release-notes/',
    label: 'Release notes',
    description: 'Monthly changes by application',
    group: 'Reference',
  },
  {
    href: '/docs/glossary/',
    label: 'Glossary',
    description: 'Shared vocabulary across the platform',
    group: 'Reference',
  },
];

export const DOCS_ROLE_ENTRIES = [
  {
    role: 'Admin',
    href: '/docs/settings-and-users/',
    copy: 'Invite users, set roles, and manage workspace settings.',
  },
  {
    role: 'Data engineer',
    href: '/docs/data-hub/',
    copy: 'Ingest and map product or business data into the twin.',
  },
  {
    role: 'Creator',
    href: '/docs/solutions/studio/',
    copy: 'Build solutions in Studio and Chatbox under guardrails.',
  },
  {
    role: 'Approver',
    href: '/docs/trust-and-governance/',
    copy: 'Clear review queue items for payments and external sends.',
  },
  {
    role: 'Auditor',
    href: '/docs/trust-and-governance/#audit',
    copy: 'Export evidence packs and verify the hash-chained audit log.',
  },
] as const;
