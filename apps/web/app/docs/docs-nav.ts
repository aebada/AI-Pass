export type DocsNavItem = {
  href: string;
  label: string;
  description: string;
};

/** Docs information architecture (Spread-inspired structure, AI-Pass content). */
export const DOCS_NAV: DocsNavItem[] = [
  {
    href: '/docs/',
    label: 'Overview',
    description: 'How AI-Pass documentation is organised',
  },
  {
    href: '/docs/get-started/',
    label: 'Get started',
    description: 'From signup to first governed run',
  },
  {
    href: '/docs/concepts/',
    label: 'Concepts',
    description: 'Twin, agent, workflow, rule, autonomy, audit',
  },
  {
    href: '/docs/roles-and-permissions/',
    label: 'Roles and permissions',
    description: 'Two-key access: resource + action',
  },
  {
    href: '/docs/data-hub/',
    label: 'Map and manage data',
    description: 'Ingest, map, validate, and version datasets',
  },
  {
    href: '/docs/studio/',
    label: 'Studio',
    description: 'Build agents and apps under guardrails',
  },
  {
    href: '/docs/trust-and-governance/',
    label: 'Trust and governance',
    description: 'Permission → rules → autonomy ladder',
  },
  {
    href: '/docs/release-notes/',
    label: 'Release notes',
    description: 'Monthly changes by application',
  },
  {
    href: '/docs/glossary/',
    label: 'Glossary',
    description: 'Shared vocabulary across the platform',
  },
];

export const DOCS_ROLE_ENTRIES = [
  {
    role: 'Admin',
    href: '/docs/roles-and-permissions/',
    copy: 'Invite users, set roles, and manage Workplace settings.',
  },
  {
    role: 'Creator',
    href: '/docs/studio/',
    copy: 'Build agents and workflows with the rule builder and confirmation gate.',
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
