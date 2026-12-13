export type DocsNavItem = {
  href: string;
  label: string;
  description: string;
  group?: string;
};

/** Docs IA — Spread-style sidebar groups, AI-Pass content. */
export const DOCS_NAV: DocsNavItem[] = [
  {
    href: '/docs/',
    label: 'Overview',
    description: 'How AI-Pass documentation is organised',
    group: 'Start',
  },
  {
    href: '/docs/get-started/',
    label: 'Get started',
    description: 'From signup to first governed run',
    group: 'Start',
  },
  {
    href: '/docs/platform-overview/',
    label: 'Platform overview',
    description: 'Launcher, sidebar, and workspace map',
    group: 'Start',
  },
  {
    href: '/docs/chatbox/',
    label: 'Chatbox',
    description: 'Main AI chat — goals, solutions, commands',
    group: 'Product',
  },
  {
    href: '/docs/concepts/',
    label: 'Concepts',
    description: 'Twin, agent, workflow, rule, autonomy, audit',
    group: 'Product',
  },
  {
    href: '/docs/studio/',
    label: 'Studio',
    description: 'Build agents and apps under guardrails',
    group: 'Product',
  },
  {
    href: '/docs/data-hub/',
    label: 'Map and manage data',
    description: 'Ingest, map, validate, and version datasets',
    group: 'Product',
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
    description: 'Profile, invites, roles, sign-in options',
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
