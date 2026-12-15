import { defaultModuleRegistry } from '@ai-pass/platform-core';
import { ModulePageClient } from '../../components/workspace/ModulePageClient';
import { notFound } from 'next/navigation';

/**
 * Modules that have a dedicated route under apps/web/app/workspace/**.
 * Static export must NOT generate /workspace/<id> from this catch-all or it
 * overwrites the real page (Chatbox was shipping as a Module ID stub).
 */
const DEDICATED_MODULE_IDS = new Set([
  'workspace',
  'chat',
  'execution',
  'playground',
  'automation',
  'skills',
  'monitoring',
  'agents',
  'workflows',
  'knowledge',
  'analysis',
  'store',
  'discover',
  'marketplace',
  'apps',
  'governance',
  'trust',
  'compliance',
  'presence',
  'interop',
  'explainability',
  'wallet',
  'settings',
  'admin',
  'provider-hub',
  'membership',
  'agent-studio',
  'livesync',
  'invoice-ai',
  'invoice-ai-erp',
  'supply-chain',
  'customer-support',
  'sales-ai',
  'compliance-ai',
]);

export function generateStaticParams() {
  return defaultModuleRegistry
    .list()
    .filter((mod) => !DEDICATED_MODULE_IDS.has(mod.id))
    .map((mod) => ({ module: mod.id }));
}

export default async function WorkspaceModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: moduleId } = await params;

  // Never render the stub for modules that have real pages
  if (DEDICATED_MODULE_IDS.has(moduleId)) {
    notFound();
  }

  const mod = defaultModuleRegistry.get(moduleId);

  if (!mod) {
    return (
      <ModulePageClient
        title="Module not found"
        description={`No module registered for "${moduleId}"`}
        moduleId={moduleId}
      />
    );
  }

  return (
    <ModulePageClient
      title={mod.name}
      description={mod.description}
      moduleId={mod.id}
      status={mod.status}
      legacyRoute={mod.legacyRoute}
      icon={mod.icon}
    />
  );
}
