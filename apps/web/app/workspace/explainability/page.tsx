'use client';

import Link from 'next/link';
import { Card, Badge, workspaceTokens } from '@ai-pass/ui';
import { ModuleScaffold } from '../../components/workspace/ModuleScaffold';
import { WorkspaceLayoutClient } from '../../components/workspace/WorkspaceLayoutClient';

const RUN = {
  id: 'run_demo_8842',
  agent: 'Invoice AI · approve recommend',
  outcome: 'review',
  confidence: 0.86,
  citations: 4,
  rule: 'inv-pay-approval-01@v3',
  reason: 'AMOUNT_ABOVE_APPROVAL_LIMIT',
  model: 'Provider Hub · document specialist',
};

const TIMELINE = [
  { t: '0.0s', label: 'Intake', detail: 'PDF invoice parsed · vendor matched in twin' },
  { t: '0.4s', label: 'Evidence', detail: '4 citations: PO-2291, vendor master, prior invoice, policy pack' },
  { t: '0.7s', label: 'Policy', detail: 'Rule inv-pay-approval-01@v3 → review (amount > €5,000)' },
  { t: '0.9s', label: 'Model', detail: 'Document specialist · temperature 0.1 · cost attributed' },
  { t: '1.1s', label: 'Outcome', detail: 'Escalated to approver role · audit hash chained' },
] as const;

const CITATIONS = [
  { id: 'c1', source: 'Twin · PO-2291', span: 'Line items match invoice within 0.4%' },
  { id: 'c2', source: 'ERP · vendor master', span: 'Vendor status = approved · IBAN verified' },
  { id: 'c3', source: 'History · INV-4410', span: 'Prior payment same vendor · no fraud flags' },
  { id: 'c4', source: 'Policy · AP limits', span: 'Amounts above €5,000 require human approve' },
] as const;

const SCORECARD = [
  { dim: 'Functional', score: 91 },
  { dim: 'Reliability', score: 88 },
  { dim: 'Explainability', score: 93 },
  { dim: 'Compliance', score: 90 },
  { dim: 'Safety', score: 87 },
] as const;

export default function ExplainabilityPage() {
  return (
    <WorkspaceLayoutClient
      title="Explainability Console"
      subtitle="Why agents acted · why models answered · evidence for auditors"
    >
      <ModuleScaffold
        title="Explainability Console"
        description="Inspect decision timelines, citations, policy rationale, and model cards for agents and models. Linked to Trust scorecards and export packs."
        moduleId="explainability"
        icon="◎"
        status="done"
        features={[
          'Decision timelines',
          'Citation panels',
          'Policy reason codes',
          'Trust explainability score',
        ]}
        actions={[
          { label: 'Open Trust Center', href: '/workspace/trust/', primary: true },
          { label: 'Interoperability Hub', href: '/workspace/interop/' },
          { label: 'Ask Chatbox to explain', href: '/workspace/chat/' },
          { label: 'Solution page', href: '/solutions/explainability/' },
        ]}
      >
        <Card padding="lg" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>{RUN.agent}</h3>
              <p style={{ margin: 0, fontSize: 12, color: workspaceTokens.colors.textMuted }}>
                {RUN.id} · {RUN.model}
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Badge variant="default">{RUN.outcome}</Badge>
              <Badge variant="success">{Math.round(RUN.confidence * 100)}% confidence</Badge>
            </div>
          </div>
          <p style={{ margin: '12px 0 0', fontSize: 13 }}>
            Rule <code>{RUN.rule}</code> · reason <code>{RUN.reason}</code> · {RUN.citations} citations
          </p>
        </Card>

        <div
          style={{
            display: 'grid',
            gap: 16,
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            marginBottom: 16,
          }}
        >
          <Card padding="lg">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Decision timeline</h3>
            <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 10 }}>
              {TIMELINE.map((step) => (
                <li key={step.t} style={{ fontSize: 13 }}>
                  <strong>{step.t}</strong> · {step.label}
                  <div style={{ color: workspaceTokens.colors.textMuted }}>{step.detail}</div>
                </li>
              ))}
            </ol>
          </Card>

          <Card padding="lg">
            <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Citations</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {CITATIONS.map((c) => (
                <div key={c.id}>
                  <strong style={{ fontSize: 13 }}>{c.source}</strong>
                  <div style={{ fontSize: 12, color: workspaceTokens.colors.textMuted }}>{c.span}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card padding="lg" style={{ marginBottom: 16 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15 }}>Trust scorecard · explainability dimension</h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: 12,
            }}
          >
            {SCORECARD.map((row) => (
              <div key={row.dim} style={{ textAlign: 'center' }}>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color:
                      row.dim === 'Explainability'
                        ? workspaceTokens.colors.accent
                        : workspaceTokens.colors.text,
                  }}
                >
                  {row.score}
                </div>
                <div style={{ fontSize: 12, color: workspaceTokens.colors.textMuted }}>{row.dim}</div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16, fontSize: 13 }}>
            <Link href="/workspace/trust/reports" style={{ color: workspaceTokens.colors.accent }}>
              Export auditor pack →
            </Link>
            {' · '}
            <Link href="/workspace/trust/tests" style={{ color: workspaceTokens.colors.accent }}>
              Run citation scenarios →
            </Link>
          </p>
        </Card>
      </ModuleScaffold>
    </WorkspaceLayoutClient>
  );
}
