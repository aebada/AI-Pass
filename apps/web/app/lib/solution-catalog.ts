/** Complete AI-Pass solutions catalog — launched from the main product Chatbox. */

export type SolutionKind = 'capability' | 'vertical' | 'industry' | 'platform';

export type SolutionCatalogItem = {
  id: string;
  title: string;
  kind: SolutionKind;
  summary: string;
  /** Natural-language seed used when Chatbox builds this solution */
  buildPrompt: string;
  href: string;
  match: RegExp;
  tags: string[];
};

export const SOLUTION_CATALOG: SolutionCatalogItem[] = [
  {
    id: 'ai-builder',
    title: 'AI Form Builder',
    kind: 'capability',
    summary: 'Prompt, PDF, image, or URL → governed form with fields, pages, and logic.',
    buildPrompt:
      'Build an AI form builder solution: generate multi-page intake forms from a prompt, PDF, image, or URL with validation, themes, and conditional logic under AI-Pass governance.',
    href: '/solutions#ai-builder',
    match: /\b(form builder|ai form|generate form|intake form|from (pdf|url|image|prompt))\b/i,
    tags: ['forms', 'intake', 'builder'],
  },
  {
    id: 'ai-kits',
    title: 'Quiz, survey, poll & test kits',
    kind: 'capability',
    summary: 'Scored quizzes, outcome flows, research surveys, and polls.',
    buildPrompt:
      'Build a quiz and survey kit with scored questions, outcome branching, polls, skill tests, and feedback wired into agents and analytics.',
    href: '/solutions#ai-kits',
    match: /\b(quiz|survey|poll|test kit|scored)\b/i,
    tags: ['quiz', 'survey', 'poll'],
  },
  {
    id: 'visual-editor',
    title: 'Visual builder & 50+ fields',
    kind: 'capability',
    summary: 'Drag-and-drop multi-page layouts with 50+ field types.',
    buildPrompt:
      'Build a visual form editor with 50+ field types, multi-page and multi-column layouts, file upload, signature, payments, and ranking fields.',
    href: '/solutions#visual-editor',
    match: /\b(visual builder|drag.?and.?drop|field types|multi-?page)\b/i,
    tags: ['editor', 'fields'],
  },
  {
    id: 'logic',
    title: 'Logic, piping & calculations',
    kind: 'capability',
    summary: 'Branching, answer piping, scoring, and dead-end detection.',
    buildPrompt:
      'Build conditional logic, answer piping, quiz scoring, and calculation rules for forms with a visual branch map.',
    href: '/solutions#logic',
    match: /\b(conditional logic|branching|piping|calculat|scoring)\b/i,
    tags: ['logic', 'branching'],
  },
  {
    id: 'design',
    title: 'Design, themes & assets',
    kind: 'capability',
    summary: 'Brand themes, logos, fonts, and shared asset library.',
    buildPrompt:
      'Build a branded form design system with themes, logos, fonts, backgrounds, Open Graph images, and a shared asset library.',
    href: '/solutions#design',
    match: /\b(theme|branding|white.?label|logo|design system)\b/i,
    tags: ['design', 'brand'],
  },
  {
    id: 'publish',
    title: 'Publish, versions & scheduling',
    kind: 'capability',
    summary: 'Draft/live versions, history, open/close windows.',
    buildPrompt:
      'Build publish controls with draft and live versions, publish history, scheduled open/close windows, and unpublish without deleting data.',
    href: '/solutions#publish',
    match: /\b(publish|version|schedule|go.?live|unpublish)\b/i,
    tags: ['publish', 'versions'],
  },
  {
    id: 'share',
    title: 'Share, QR, embeds & domains',
    kind: 'capability',
    summary: 'Public links, QR, embeds, popups, custom domains.',
    buildPrompt:
      'Build form sharing with public links, QR codes, inline embeds, popups, email embeds, and custom domains with SSL.',
    href: '/solutions#share',
    match: /\b(share|qr|embed|custom domain|popup)\b/i,
    tags: ['share', 'embed'],
  },
  {
    id: 'collaboration',
    title: 'Teams & collaboration',
    kind: 'capability',
    summary: 'Roles, co-authoring, org-owned forms.',
    buildPrompt:
      'Build team collaboration for forms: admin and builder roles, co-authoring, multi-user responses, and org-owned workspaces.',
    href: '/solutions#collaboration',
    match: /\b(team|collaborat|co-?author|roles)\b/i,
    tags: ['teams', 'roles'],
  },
  {
    id: 'pdf',
    title: 'PDF & document generation',
    kind: 'capability',
    summary: 'Branded PDFs, invoices, contracts from submissions.',
    buildPrompt:
      'Build PDF and document generation that turns form submissions into branded PDFs, invoices, contracts, and packets.',
    href: '/solutions#pdf',
    match: /\b(pdf|document generation|contract packet)\b/i,
    tags: ['pdf', 'docs'],
  },
  {
    id: 'esign',
    title: 'Digital signatures',
    kind: 'capability',
    summary: 'E-sign inside the form flow for consent and approvals.',
    buildPrompt:
      'Build digital signature capture inside forms for consent, HR paperwork, vendor onboarding, and approvals with audit trail.',
    href: '/solutions#esign',
    match: /\b(e-?sign|signature|digital sign)\b/i,
    tags: ['esign'],
  },
  {
    id: 'payments',
    title: 'Payments',
    kind: 'capability',
    summary: 'Orders, donations, fees tied to wallet and audit.',
    buildPrompt:
      'Build payment fields for orders, donations, event fees, and paid registrations integrated with AI-Pass wallet and audit trails.',
    href: '/solutions#payments',
    match: /\b(payment|checkout|donation|paid registration)\b/i,
    tags: ['payments'],
  },
  {
    id: 'workflows',
    title: 'Workflows & integrations',
    kind: 'capability',
    summary: 'Sheets, CRM, Zapier/Make, agents with retries.',
    buildPrompt:
      'Build submission workflows to Google Sheets, CRM, Airtable, Zapier/Make, and AI-Pass agents with retries, mapping, and execution history.',
    href: '/solutions#workflows',
    match: /\b(integration|zapier|make\.com|sheets|airtable|webhook)\b/i,
    tags: ['workflows', 'integrations'],
  },
  {
    id: 'api-mcp',
    title: 'REST API & MCP for agents',
    kind: 'capability',
    summary: 'Expose submissions to copilots and warehouses over MCP.',
    buildPrompt:
      'Build REST API and MCP endpoints so agents and copilots can pull submissions, push prefills from CRM, and automate form ops.',
    href: '/solutions#api-mcp',
    match: /\b(mcp|rest api|agent api|copilot)\b/i,
    tags: ['api', 'mcp'],
  },
  {
    id: 'analytics',
    title: 'Analytics & AI insights',
    kind: 'capability',
    summary: 'Completion, drop-off, CSV, Sheets, AI recommendations.',
    buildPrompt:
      'Build form analytics with completion rates, drop-off, device breakdowns, CSV export, Sheets sync, and AI conversion recommendations.',
    href: '/solutions#analytics',
    match: /\b(analytics|drop-?off|completion rate|insights)\b/i,
    tags: ['analytics'],
  },
  {
    id: 'privacy',
    title: 'Privacy-first AI',
    kind: 'capability',
    summary: 'Encryption, residency, audit, deletion under governance.',
    buildPrompt:
      'Build a privacy-first form AI layer with encryption, residency, audit, and deletion controls under AI-Pass governance.',
    href: '/solutions#privacy',
    match: /\b(privacy|residency|gdpr|encryption|deletion)\b/i,
    tags: ['privacy', 'trust'],
  },
  {
    id: 'templates',
    title: 'Templates library',
    kind: 'capability',
    summary: 'Lead capture, registration, quizzes, industry packs.',
    buildPrompt:
      'Build a templates library for lead capture, registration, applications, quizzes, surveys, orders, and industry packs with duplicate and tag reuse.',
    href: '/solutions#templates',
    match: /\b(template|gallery|industry pack)\b/i,
    tags: ['templates'],
  },
  {
    id: 'interoperability',
    title: 'Interoperability Hub',
    kind: 'platform',
    summary: 'Agents, models, and systems of record on one twin and protocol plane.',
    buildPrompt:
      'Build an Interoperability Hub solution: map ERP/CRM/PLM connectors into the twin, declare agent-to-agent mesh over MCP/REST, attach Provider Hub model ports, and keep identity/wallet/Trust shared across surfaces.',
    href: '/workspace/interop/',
    match: /\b(interop|interoperab|agent mesh|model port|cross.?system|connect(or)?s? (for )?agents|mcp mesh)\b/i,
    tags: ['interop', 'agents', 'models', 'connectors'],
  },
  {
    id: 'explainability',
    title: 'Explainability Console',
    kind: 'platform',
    summary: 'Why agents acted and models answered — citations, policy, Trust scores.',
    buildPrompt:
      'Build an Explainability Console for AI agents and models: decision timelines, citation panels, policy reason codes, model cards, Trust explainability scores, and auditor export packs.',
    href: '/workspace/explainability/',
    match: /\b(explainab|xai|why (did|the) (agent|model)|citation(s)?|decision (timeline|rationale)|model (card|transparency)|interpretab)\b/i,
    tags: ['explainability', 'trust', 'agents', 'models'],
  },
  {
    id: 'invoice-ai',
    title: 'Invoice AI',
    kind: 'vertical',
    summary: 'Parse invoices, fraud checks, ERP sync, approval recommendations.',
    buildPrompt:
      'Build an Invoice AI solution for accounts payable: parse PDF invoices, validate vendors, detect fraud, sync ERP, and recommend approval with governance.',
    href: '/workspace/apps/invoice-ai/',
    match: /\b(invoice|accounts payable|ap automation|vendor bill)\b/i,
    tags: ['finance', 'erp'],
  },
  {
    id: 'customer-support',
    title: 'Customer Support AI',
    kind: 'vertical',
    summary: 'Tickets, replies, escalation, knowledge-backed agents.',
    buildPrompt:
      'Build a Customer Support AI solution: ticket intake, draft replies, escalation workflows, and knowledge-backed agents under trust controls.',
    href: '/workspace/apps/customer-support-ai/',
    match: /\b(customer support|ticket|helpdesk|support reply)\b/i,
    tags: ['support', 'tickets'],
  },
  {
    id: 'supply-chain',
    title: 'Supply Chain AI',
    kind: 'vertical',
    summary: 'Sourcing, offers, procurement workflows.',
    buildPrompt:
      'Build a Supply Chain AI solution for sourcing requirements, supplier offers, scoring, and procurement workflows with LiveSync.',
    href: '/workspace/apps/supply-chain-ai/',
    match: /\b(supply chain|procurement|sourcing|supplier)\b/i,
    tags: ['procurement'],
  },
  {
    id: 'sales-ai',
    title: 'Sales AI',
    kind: 'vertical',
    summary: 'Lead gen, CRM routing, outreach.',
    buildPrompt:
      'Build a Sales AI solution for lead capture forms, CRM routing, outreach drafts, and campaign attribution under wallet credits.',
    href: '/workspace/apps/sales-ai/',
    match: /\b(sales|lead gen|crm|outreach)\b/i,
    tags: ['sales', 'crm'],
  },
  {
    id: 'healthcare-intake',
    title: 'Healthcare intake',
    kind: 'industry',
    summary: 'Patient intake, consent, appointment requests.',
    buildPrompt:
      'Build a healthcare patient intake solution with consent, appointment requests, encryption, audit, and residency controls.',
    href: '/industries/healthcare/',
    match: /\b(healthcare|patient intake|medical consent)\b/i,
    tags: ['healthcare'],
  },
  {
    id: 'hr-onboarding',
    title: 'HR & People onboarding',
    kind: 'industry',
    summary: 'Onboarding packets, policy ack, payroll setup.',
    buildPrompt:
      'Build an HR onboarding solution with policy acknowledgements, document collection, payroll setup, and welcome surveys with e-sign.',
    href: '/solutions#collaboration',
    match: /\b(hr|onboarding|people ops|policy ack)\b/i,
    tags: ['hr'],
  },
  {
    id: 'education',
    title: 'Education forms & quizzes',
    kind: 'industry',
    summary: 'Course signups, parent consent, scored quizzes.',
    buildPrompt:
      'Build an education solution with course signups, parent consent, scored quizzes, and multi-language support.',
    href: '/industries/education/',
    match: /\b(education|course signup|parent consent|school)\b/i,
    tags: ['education'],
  },
  {
    id: 'it-ops',
    title: 'IT & Operations ticketing',
    kind: 'industry',
    summary: 'Access requests, incidents, equipment workflows.',
    buildPrompt:
      'Build an IT operations solution for ticketing, access requests, incident intake, and equipment workflows with approval gates.',
    href: '/workspace/workflows/',
    match: /\b(it ops|access request|incident|equipment)\b/i,
    tags: ['it', 'ops'],
  },
];

export function matchSolution(text: string): SolutionCatalogItem | undefined {
  return SOLUTION_CATALOG.find((item) => item.match.test(text));
}

export function listSolutionsByKind(kind?: SolutionKind): SolutionCatalogItem[] {
  if (!kind) return SOLUTION_CATALOG;
  return SOLUTION_CATALOG.filter((s) => s.kind === kind);
}

export const SOLUTION_CHAT_SUGGESTIONS = [
  'Build Interoperability Hub for agents and models',
  'Build Explainability Console for AI agents and models',
  'Build Invoice AI: parse PDF and recommend approval',
  'Build a lead capture form with CRM sync',
  'Create a healthcare patient intake with e-sign',
  'Explain the last agent run with citations',
  'Open my solutions',
  'List complete form capabilities',
] as const;
