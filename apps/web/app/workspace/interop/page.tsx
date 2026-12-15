'use client';

import Link from 'next/link';
import { Card, Badge, workspaceTokens } from '@ai-pass/ui';
import { ModuleScaffold } from '../../components/workspace/ModuleScaffold';
import { WorkspaceLayoutClient } from '../../components/workspace/WorkspaceLayoutClient';

const SYSTEMS = [
  { name: 'SAP-class ERP', status: 'mapped', entities: 1284, protocol: 'REST + LiveSync' },
  { name: 'Salesforce-class CRM', status: 'mapped', entities: 642, protocol: 'REST + webhooks' },
  { name: 'PLM / BOM twin', status: 'syncing', entities: 9102, protocol: 'Connector pack' },
  { name: 'Helpdesk tickets', status: 'mapped', entities: 318, protocol: 'REST' },
] as const;

const AGENT_MESH = [
  { from: 'Invoice AI', to: 'ERP connector', mode: 'tool' },
  { from: 'Support agent', to: 'Knowledge Pipeline', mode: 'RAG' },
  { from: 'Chatbox', to: 'Requirements Manager', mode: 'MCP' },
  { from: 'Studio app', to: 'LiveSync bus', mode: 'events' },
] as const;

const MODEL_PORTS = [
  { workload: 'Chatbox default', provider: 'Provider Hub', model: 'routed · multi-model' },
  { workload: 'Invoice parse', provider: 'BYOK vision', model: 'document specialist' },
  { workload: 'Ticket summarize', provider: 'Provider Hub', model: 'cost-optimized' },
  { workload: 'Explorer Q&A', provider: 'Provider Hub', model: 'RAG + citations' },
] as const;

export default function InteropPage() {
  return (
    <WorkspaceLayoutClient
      title="Interoperability Hub"
      subtitle="Agents, models, and systems of record on one twin and protocol plane"
    >
      <ModuleScaffold
        title="Interoperability Hub"
        description="Map connectors, declare agent mesh edges, and attach model ports — without rip-and-replace. Pair with Explainability for evidence on every hop."
        moduleId="interop"
        icon="🔗"
        status="done"
        features={[
          'System map & twin coverage',
          'Agent-to-agent mesh',
          'Model ports (Provider Hub)',
          'REST · MCP · LiveSync packs',
        ]}
        actions={[
          { label: 'Open Chatbox to build', href: '/workspace/chat/', primary: true },
          { label: 'Explainability Console', href: '/workspace/explainability/' },
          { label: 'Connectors docs', href: '/docs/technology/connectors/' },
          { label: 'Solution page', href: '/solutions/interoperability/' },
        ]}
      >
        <div
          style={{
            display: 'grid',
            gap: 16,
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            marginBottom: 16,
          }}
        >
          <Card padding="md">
            <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Systems mapped</h3>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: workspaceTokens.colors.accent }}>
              {SYSTEMS.length}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: workspaceTokens.colors.textMuted }}>
              Demo tenant · connector health green
            </p>
          </Card>
          <Card padding="md">
            <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Agent mesh edges</h3>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: workspaceTokens.colors.accent }}>
              {AGENT_MESH.length}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: workspaceTokens.colors.textMuted }}>
              Tool · RAG · MCP · events
            </p>
          </Card>
          <Card padding="md">
            <h3 style={{ margin: '0 0 8px', fontSize: 14 }}>Model ports</h3>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 700, color: workspaceTokens.colors.accent }}>
              {MODEL_PORTS.length}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: workspaceTokens.colors.textMuted }}>
              Routed via Provider Hub
            </p>
          </Card>
        </div>

        <Card padding="lg" style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>System map</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {SYSTEMS.map((sys) => (
              <div
                key={sys.name}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  padding: '10px 0',
                  borderBottom: `1px solid ${workspaceTokens.colors.border}`,
                }}
              >
                <div>
                  <strong style={{ fontSize: 13 }}>{sys.name}</strong>
                  <div style={{ fontSize: 12, color: workspaceTokens.colors.textMuted }}>
                    {sys.entities.toLocaleString()} entities · {sys.protocol}
                  </div>
                </div>
                <Badge variant={sys.status === 'mapped' ? 'success' : 'default'}>{sys.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="lg" style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Agent mesh</h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {AGENT_MESH.map((edge) => (
              <div
                key={`${edge.from}-${edge.to}`}
                style={{
                  display: 'flex',
                  gap: 8,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  fontSize: 13,
                }}
              >
                <span>{edge.from}</span>
                <span style={{ color: workspaceTokens.colors.textMuted }}>→</span>
                <span>{edge.to}</span>
                <Badge variant="default">{edge.mode}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card padding="lg">
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Model ports</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {MODEL_PORTS.map((port) => (
              <div key={port.workload} style={{ fontSize: 13 }}>
                <strong>{port.workload}</strong>
                <div style={{ color: workspaceTokens.colors.textMuted }}>
                  {port.provider} · {port.model}
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16, fontSize: 13 }}>
            <Link href="/workspace/providers" style={{ color: workspaceTokens.colors.accent }}>
              Configure Provider Hub →
            </Link>
          </p>
        </Card>
      </ModuleScaffold>
    </WorkspaceLayoutClient>
  );
}
