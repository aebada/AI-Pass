# Agent Studio — Core Intelligence Layer

Agent Studio is the **professional agent development platform** at the heart of AI-Pass. It is not a chatbot builder — it provides reusable agent infrastructure for all marketplace vertical apps (Invoice AI, Supply Chain AI, Customer Support AI, Compliance AI, etc.).

## Architecture

```mermaid
flowchart TB
  subgraph UI["Workspace UI"]
    Dashboard["Agent Dashboard"]
    Wizard["10-Step Wizard"]
    Console["Execution Console"]
    Skills["Skill Library"]
    Workflows["Workflow Builder"]
  end

  subgraph AgentStudio["@ai-pass/agent-studio"]
    AgentSvc["AgentService"]
    SkillSvc["SkillService"]
    WorkflowSvc["WorkflowService"]
    ExecSvc["ExecutionService"]
    PlannerSvc["PlannerService"]
    EvalSvc["EvaluationService"]
    Orchestrator["MultiAgentOrchestrator"]
    PublishSvc["PublishingService"]
    MonitorSvc["MonitoringService"]
  end

  subgraph Runtime["@ai-pass/runtime-core"]
    Planner["Planner"]
    Engine["ExecutionEngine"]
    Router["ToolRouter"]
    Evaluator["Evaluator"]
    Output["OutputComposer"]
  end

  subgraph Integrations["Platform Integrations"]
    ProviderHub["Provider Hub"]
    Wallet["AI Wallet"]
    Membership["Membership"]
    LiveSync["LiveSync"]
    Knowledge["Knowledge Pipeline"]
    Trust["Trust Engine"]
    Governance["Governance"]
    Marketplace["Marketplace"]
    Automation["Automation Engine"]
  end

  UI --> AgentStudio
  ExecSvc --> Runtime
  SkillSvc --> Marketplace
  WorkflowSvc --> Automation
  ExecSvc --> ProviderHub
  ExecSvc --> Wallet
  ExecSvc --> Governance
  ExecSvc --> Trust
  PlannerSvc --> Planner
  EvalSvc --> Evaluator
  PublishSvc --> Marketplace
  AgentStudio --> Membership
  AgentStudio --> LiveSync
  AgentStudio --> Knowledge
```

## Execution Lifecycle

Every agent execution follows the runtime-core lifecycle:

```
Input → Planning → Skill Selection → Execution → Evaluation → Output → Logging → Monitoring
```

## Services

| Service | Responsibility |
|---------|----------------|
| `AgentService` | CRUD, clone, archive, version, publish, share |
| `SkillService` | Skill registry, versioning, credit cost, marketplace integration |
| `WorkflowService` | Sequential/conditional/parallel workflows; wires automation-engine |
| `ExecutionService` | Full lifecycle via runtime-core |
| `PlannerService` | Delegates to runtime-core planner |
| `EvaluationService` | Delegates to runtime-core evaluator |
| `MultiAgentOrchestrator` | Agent A→B→C chains; coordinator/planner/evaluator/supervisor roles |
| `PublishingService` | Marketplace publish, version, monetize, usage/revenue tracking |
| `MonitoringService` | Execution count, latency, failures, confidence, health |
| `AnalyticsService` | Top agents/skills, success rate, credit usage |

## API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET/POST/DELETE | `/api/v1/agents` | List/create/delete agents |
| GET/PUT/DELETE | `/api/v1/agents/{id}` | Agent details, update, delete |
| POST | `/api/v1/agents/{id}/execute` | Execute agent via runtime-core |
| POST | `/api/v1/agents/{id}/publish` | Publish to marketplace |
| GET/POST | `/api/v1/agents/skills` | List/create skills |
| GET | `/api/v1/agents/executions` | Execution history |
| GET | `/api/v1/agents/executions/{id}` | Execution detail + logs |
| GET | `/api/v1/agents/monitoring` | Health and metrics snapshot |
| GET | `/api/v1/agents/analytics` | Analytics summary + listings |

### Current TypeScript Agent API

The API server exposes workspace-scoped agent management at:

`/api/v1/organizations/{organizationId}/workspaces/{workspaceId}/agents`

It supports create, list, read, metadata update, soft archive, draft read/update,
publish, version history, version reads, and restoring a published snapshot into
the editable draft. Publishing creates a new immutable version; restoring does
not change the currently published version. Draft configuration rejects unknown
fields and credentials, validates provider/model/settings/bindings, and requires
`system_prompt`, `provider_id`, and `model_id` before publishing.

Owners and admins can create, update, publish, and archive agents. Members can
read agents. Every route verifies the active organization and workspace scope.
Agent creation is blocked for archived workspaces.
Reusable workspace templates are provided by
`bootstrapAgentTemplates` in `packages/api-server/src/seed/agent-templates.ts`.
Run `pnpm --filter @ai-pass/api-server run seed:agent-templates -- --organization-id <id> --workspace-id <id> --created-by <user-id>` to seed them into a workspace. The user must be a member of the organization. The local seed (`pnpm local:seed`) already creates the Customer Support Agent in the Acme Support workspace.

## Seed Data

- **8 demo agents**: Invoice Extraction, Fraud Detection, Procurement Evaluator, Support Intent Router, Compliance Copilot, Research Analyst, Workflow Automation, Document Analysis
- **12 skills**: OCR, Fraud Scoring, RAG Retrieval, Decision Engine, Summarizer, Compliance Validator, Notifications, Support Intent, Procurement Scorer, Translation, Vision Inspector, API Bridge
- **5 executions** with full step logs and decisions

## Multi-Agent Orchestration

Merge strategies: `sequential`, `vote`, `supervisor`. Requires Power plan (`multi_agent` feature gate).
