export type {
  HubProviderId,
  AuthMode,
  ModelSpeed,
  ModelQuality,
  ModelTier,
  ModelAvailability,
  TaskType,
  ModelCatalogEntry,
  ProviderDefinition,
  CatalogSearchFilters,
  RoutingCriteria,
  RoutingDecision,
  ProviderHealth,
  AuthConfig,
  HubRequestContext,
  HubChatRequest,
  HubExecuteRequest,
  HubExecuteResponse,
  ProviderHubOptions,
} from './types.js';

export {
  MODEL_CATALOG,
  PROVIDER_DEFINITIONS,
  ProviderRegistry,
  ModelCatalog,
  defaultProviderRegistry,
  defaultModelCatalog,
} from './catalog.js';

export { RoutingEngine, defaultRoutingEngine } from './routing-engine.js';
export { HealthMonitor, defaultHealthMonitor } from './health-monitor.js';

export {
  ProviderHub,
  createProviderHub,
  createProviderHubFromConfig,
  createHubContext,
} from './provider-hub.js';

export { buildSystemPrompt } from '@ai-pass/ai-core';

export {
  createManagedAuthFromEnv,
  getEnvFreeMonthlyCredits,
  getEnvFreeDailyRequests,
} from './env-auth.js';
