'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  createEmptyDashboard,
  type WorkspaceDashboardData,
} from '@ai-pass/platform-core';
import { Card, workspaceTokens } from '@ai-pass/ui';
import { useApp } from '../premium/AppProviders';
import { WalletCredits } from '../dashboard/WalletCredits';
import { PendingApprovals } from '../dashboard/PendingApprovals';
import { ProductChatbox } from './ProductChatbox';
import styles from '../../dashboard/page.module.css';

function displayFirstName(fullName?: string | null): string {
  if (!fullName?.trim()) return 'there';
  const cleaned = fullName
    .trim()
    .replace(/^(?:prof\.?\s*dr\.?|prof\.?|dr\.?|mr\.?|mrs\.?|ms\.?)\.?\s+/i, '');
  const candidate = cleaned.split(/\s+/)[0] ?? 'there';
  return candidate.replace(/,+$/, '') || 'there';
}

function EmptySection({ title, message }: { title: string; message: string }) {
  return (
    <p style={{ margin: 0, fontSize: 13, color: workspaceTokens.colors.textMuted }}>
      <strong style={{ color: workspaceTokens.colors.text }}>{title}</strong>
      {' — '}
      {message}
    </p>
  );
}

const START_TILES = [
  {
    href: '/workspace/chat/',
    icon: '💬',
    title: 'Chatbox',
    copy: 'Enter goals, questions, and commands',
  },
  {
    href: '/workspace/playground/',
    icon: '✦',
    title: 'AI Playground',
    copy: 'Try models with your free credits',
  },
  {
    href: '/workspace/agents/',
    icon: '🤖',
    title: 'Agents',
    copy: 'Build and run automations',
  },
  {
    href: '/workspace/workflows/',
    icon: '⟳',
    title: 'Workflows',
    copy: 'Orchestrate multi-step work',
  },
  {
    href: '/workspace/data-products/',
    icon: '▦',
    title: 'Data Products',
    copy: 'Install twin and sector packs',
  },
  {
    href: '/workspace/store/',
    icon: '🛒',
    title: 'Store',
    copy: 'Invoice AI, Supply Chain, and more',
  },
  {
    href: '/workspace/lifecycle/',
    icon: '♾',
    title: 'Lifecycle',
    copy: 'Concept to aftermarket on one twin',
  },
] as const;

export function WorkspaceHome() {
  const { user } = useApp();
  const [dash, setDash] = useState<WorkspaceDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(false);

  const firstName = useMemo(() => displayFirstName(user?.name), [user?.name]);

  useEffect(() => {
    let cancelled = false;

    const fallback = () => {
      if (cancelled) return;
      if (user) {
        setDash(createEmptyDashboard(user.name ?? undefined));
        setFromApi(false);
      } else {
        setDash(null);
        setFromApi(false);
      }
      setLoading(false);
    };

    // Static Hostinger has no /api/v1 — fall back to a personalized empty dashboard.
    fetch('/api/v1/workspace/summary')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled) return;
        const dashboard = payload?.data?.dashboard as WorkspaceDashboardData | undefined;
        if (dashboard) {
          setDash(dashboard);
          setFromApi(true);
          setLoading(false);
          return;
        }
        fallback();
      })
      .catch(() => fallback());

    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.name]);

  if (loading) {
    return (
      <div className={styles.container}>
        <p style={{ color: workspaceTokens.colors.textMuted }}>Loading your workspace…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Your AI-Pass workspace</h1>
            <p className={styles.subtitle}>
              Sign in to open agents, workflows, data products, and your credit wallet.
            </p>
          </div>
          <div className={styles.headerActions}>
            <a
              href="/login/?callbackUrl=/workspace/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '10px 18px',
                borderRadius: 8,
                background: workspaceTokens.colors.accent,
                color: '#fff',
                fontWeight: 600,
                fontSize: 14,
                textDecoration: 'none',
              }}
            >
              Sign in
            </a>
          </div>
        </header>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 12,
          }}
        >
          {START_TILES.map((tile) => (
            <a
              key={tile.href}
              href="/login/?callbackUrl=/workspace/"
              style={{
                display: 'block',
                padding: 16,
                borderRadius: 12,
                border: `1px solid ${workspaceTokens.colors.border}`,
                background: workspaceTokens.colors.bgElevated,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <div style={{ fontSize: 22, marginBottom: 8 }}>{tile.icon}</div>
              <strong style={{ fontSize: 14 }}>{tile.title}</strong>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: workspaceTokens.colors.textMuted }}>
                {tile.copy}
              </p>
            </a>
          ))}
        </div>
      </div>
    );
  }

  if (!dash) {
    return (
      <div className={styles.container}>
        <p style={{ color: workspaceTokens.colors.textMuted }}>Preparing your workspace…</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Welcome back, {firstName}</h1>
          <p className={styles.subtitle}>
            {fromApi
              ? 'Tasks, agents, workflows, credits, and governance at a glance.'
              : 'Your workspace is ready. Start in the Chatbox — live activity appears as you run agents and workflows.'}
          </p>
        </div>
        <div className={styles.headerActions}>
          <Link
            href="/workspace/chat/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '10px 16px',
              borderRadius: 8,
              background: workspaceTokens.colors.accent,
              color: '#fff',
              fontWeight: 600,
              fontSize: 13,
              textDecoration: 'none',
            }}
          >
            Open Chatbox
          </Link>
          <Link
            href="/workspace/store/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '10px 16px',
              borderRadius: 8,
              border: `1px solid ${workspaceTokens.colors.border}`,
              background: workspaceTokens.colors.bgElevated,
              color: workspaceTokens.colors.text,
              fontWeight: 500,
              fontSize: 13,
              textDecoration: 'none',
            }}
          >
            Browse Store
          </Link>
        </div>
      </header>

      <section style={{ marginBottom: 16 }}>
        <ProductChatbox
          compact
          title="AI-Pass"
          subtitle="Main chat — ask anything or build a complete solution."
        />
        <p style={{ margin: '10px 0 0', fontSize: 13 }}>
          <Link href="/workspace/chat/" style={{ color: workspaceTokens.colors.accent, fontWeight: 600 }}>
            Open full Chatbox →
          </Link>
        </p>
      </section>

      <section style={{ marginBottom: 8 }}>
        <h2
          style={{
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: workspaceTokens.colors.textMuted,
            margin: '0 0 12px',
          }}
        >
          Quick start
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: 10,
          }}
        >
          {START_TILES.map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                padding: '14px 14px 16px',
                borderRadius: 12,
                border: `1px solid ${workspaceTokens.colors.border}`,
                background: workspaceTokens.colors.bgElevated,
                textDecoration: 'none',
                color: 'inherit',
                transition: 'border-color 0.15s, background 0.15s',
              }}
            >
              <span style={{ fontSize: 20 }} aria-hidden>
                {tile.icon}
              </span>
              <strong style={{ fontSize: 14, color: workspaceTokens.colors.text }}>{tile.title}</strong>
              <span style={{ fontSize: 12, color: workspaceTokens.colors.textMuted, lineHeight: 1.4 }}>
                {tile.copy}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 8 }}>
        <h2
          style={{
            fontSize: 12,
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            color: workspaceTokens.colors.textMuted,
            margin: '16px 0 12px',
          }}
        >
          Shortcuts
        </h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {dash.quickActions.map((a) => (
            <Link
              key={a.id}
              href={a.route}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${workspaceTokens.colors.border}`,
                background: workspaceTokens.colors.bgElevated,
                color: workspaceTokens.colors.text,
                fontSize: 13,
                textDecoration: 'none',
              }}
            >
              <span>{a.icon}</span>
              {a.label}
            </Link>
          ))}
        </div>
      </section>

      <div className={styles.mainGrid}>
        <div className={styles.mainCol}>
          <Card padding="md" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Recent Tasks</h3>
            {dash.recentTasks.length === 0 ? (
              <EmptySection title="No tasks yet" message="Run a workflow or agent to see activity here." />
            ) : (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {dash.recentTasks.map((t) => (
                  <li
                    key={t.id}
                    style={{ padding: '8px 0', borderBottom: `1px solid ${workspaceTokens.colors.border}` }}
                  >
                    <Link href={t.route ?? '#'} style={{ color: workspaceTokens.colors.text, textDecoration: 'none' }}>
                      <strong>{t.title}</strong>
                      <span style={{ color: workspaceTokens.colors.textMuted, marginLeft: 8, fontSize: 12 }}>
                        {t.module} · {t.status} · {t.updatedAt}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card padding="md" style={{ marginBottom: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Running Workflows</h3>
            {dash.runningWorkflows.length === 0 ? (
              <EmptySection title="No workflows running" message="Create a workflow to automate multi-step tasks." />
            ) : (
              dash.runningWorkflows.map((w) => (
                <div key={w.id} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <Link href={w.route} style={{ color: workspaceTokens.colors.text, textDecoration: 'none' }}>
                      {w.name}
                    </Link>
                    <span style={{ color: workspaceTokens.colors.textMuted }}>
                      {w.stepsCompleted}/{w.stepsTotal} steps
                    </span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      borderRadius: 2,
                      background: workspaceTokens.colors.border,
                      marginTop: 6,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${(w.stepsCompleted / w.stepsTotal) * 100}%`,
                        height: '100%',
                        background: workspaceTokens.colors.accent,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </Card>

          <Card padding="md">
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Activity</h3>
            {dash.activity.length === 0 ? (
              <EmptySection title="Getting started" message="Your recent actions will appear here." />
            ) : (
              dash.activity.map((a) => (
                <div key={a.id} style={{ padding: '6px 0', fontSize: 13, color: workspaceTokens.colors.textMuted }}>
                  <strong style={{ color: workspaceTokens.colors.text }}>{a.actor}</strong> {a.action}
                  <span style={{ marginLeft: 8 }}>{a.timestamp}</span>
                </div>
              ))
            )}
          </Card>
        </div>

        <aside className={styles.sideCol}>
          <WalletCredits
            spent={dash.credits.spendUsd}
            budget={dash.credits.budgetUsd}
            daysLeft={dash.credits.daysLeft}
            breakdown={[]}
          />

          <Card padding="md" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Notifications</h3>
            {dash.notifications.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '8px 0',
                  borderBottom: `1px solid ${workspaceTokens.colors.border}`,
                  opacity: n.read ? 0.7 : 1,
                }}
              >
                <Link
                  href={n.route ?? '#'}
                  style={{ color: workspaceTokens.colors.text, textDecoration: 'none', fontSize: 13 }}
                >
                  <strong>{n.title}</strong>
                  <p style={{ margin: '2px 0 0', color: workspaceTokens.colors.textMuted, fontSize: 12 }}>
                    {n.body} · {n.time}
                  </p>
                </Link>
              </div>
            ))}
          </Card>

          <PendingApprovals
            approvals={dash.approvals.map((a) => ({
              id: a.id,
              title: a.title,
              agent: a.module,
              policy: `Risk: ${a.risk}`,
              timeAgo: a.createdAt,
            }))}
            subtitle={dash.approvals.length === 0 ? 'No pending approvals' : undefined}
            onApprove={() => {}}
            onReject={() => {}}
          />

          <Card padding="md" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Insights</h3>
            {dash.insights.map((i) => (
              <div key={i.id} style={{ padding: '8px 0', fontSize: 13 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong style={{ color: workspaceTokens.colors.text }}>{i.title}</strong>
                  {i.metric && <span style={{ color: workspaceTokens.colors.textMuted }}>{i.metric}</span>}
                </div>
                <p style={{ margin: '2px 0 0', color: workspaceTokens.colors.textMuted, fontSize: 12 }}>
                  {i.description}
                </p>
              </div>
            ))}
          </Card>

          <Card padding="md" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Recommendations</h3>
            {dash.recommendations.map((r) => (
              <Link
                key={r.id}
                href={r.route}
                style={{
                  display: 'flex',
                  gap: 10,
                  padding: '8px 0',
                  color: workspaceTokens.colors.text,
                  textDecoration: 'none',
                  fontSize: 13,
                }}
              >
                <span>{r.icon}</span>
                <div>
                  <strong>{r.title}</strong>
                  <p style={{ margin: 0, color: workspaceTokens.colors.textMuted, fontSize: 12 }}>
                    {r.description}
                  </p>
                </div>
              </Link>
            ))}
          </Card>

          <Card padding="md" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 12px' }}>Recent Agents</h3>
            {dash.recentAgents.length === 0 ? (
              <EmptySection title="No agents yet" message="Create your first agent in Agent Studio." />
            ) : (
              dash.recentAgents.map((a) => (
                <Link
                  key={a.id}
                  href={a.route}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '6px 0',
                    color: workspaceTokens.colors.text,
                    textDecoration: 'none',
                    fontSize: 13,
                  }}
                >
                  <span>{a.name}</span>
                  <span
                    style={{
                      color:
                        a.status === 'running'
                          ? workspaceTokens.colors.success
                          : workspaceTokens.colors.textMuted,
                    }}
                  >
                    {a.status}
                  </span>
                </Link>
              ))
            )}
          </Card>

          <Card padding="md" style={{ marginTop: 16 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: '0 0 8px' }}>Store</h3>
            <p style={{ fontSize: 12, color: workspaceTokens.colors.textMuted, margin: '0 0 12px' }}>
              Install Invoice AI, Supply Chain AI, and more
            </p>
            <Link
              href="/workspace/store/"
              style={{ color: workspaceTokens.colors.accent, fontSize: 13, textDecoration: 'none' }}
            >
              Browse Store →
            </Link>
          </Card>
        </aside>
      </div>
    </div>
  );
}
