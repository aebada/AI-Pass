'use client';

import Link from 'next/link';
import { FormEvent, KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseRequirements } from '@ai-pass/requirements';
import { createBuilderPlatform } from '@ai-pass/builder';
import { getExecutionEngine, type Execution, type Plan } from '@ai-pass/runtime-core';
import {
  matchSolution,
  SOLUTION_CATALOG,
  SOLUTION_CHAT_SUGGESTIONS,
  type SolutionCatalogItem,
} from '../../lib/solution-catalog';
import { useApp } from '../premium/AppProviders';
import styles from './ProductChatbox.module.css';

type ChatRole = 'user' | 'assistant' | 'system';

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  kind?: 'text' | 'plan' | 'execution' | 'error' | 'solution';
  plan?: Plan;
  execution?: Execution;
  hrefs?: Array<{ label: string; href: string }>;
};

type Intent = 'chat' | 'plan' | 'execute' | 'navigate' | 'build' | 'list-solutions';

const NAV_HINTS: Array<{ match: RegExp; href: string; label: string }> = [
  { match: /playground|model compare/i, href: '/workspace/playground/', label: 'AI Playground' },
  { match: /execution|runtime|execute plan/i, href: '/workspace/execution/', label: 'Execution Console' },
  { match: /agent studio|agents?\b/i, href: '/workspace/agents/', label: 'Agents' },
  { match: /workflow/i, href: '/workspace/workflows/', label: 'Workflows' },
  { match: /invoice/i, href: '/workspace/apps/invoice-ai/', label: 'Invoice AI' },
  { match: /trust|certif/i, href: '/workspace/trust/', label: 'Trust Center' },
  { match: /store|marketplace/i, href: '/workspace/store/', label: 'Store' },
  { match: /wallet|credits/i, href: '/workspace/wallet/', label: 'Wallet' },
  { match: /my solutions|solutions dashboard/i, href: '/workspace/solutions/', label: 'My Solutions' },
  { match: /studio|builder studio/i, href: '/studio/', label: 'Solution Studio' },
  { match: /data product/i, href: '/workspace/data-products/', label: 'Data Products' },
  { match: /lifecycle/i, href: '/workspace/lifecycle/', label: 'Lifecycle' },
];

const STARTERS: Array<{ label: string; hint: string; prompt: string }> = [
  {
    label: 'Build Invoice AI',
    hint: 'Parse PDFs and recommend approval',
    prompt: 'Build Invoice AI: parse PDF invoices and recommend approval with ERP sync',
  },
  {
    label: 'Lead capture form',
    hint: 'CRM routing and notifications',
    prompt: 'Build a lead capture form with CRM sync, email notifications, and analytics',
  },
  {
    label: 'Patient intake',
    hint: 'Consent, e-sign, residency',
    prompt: 'Create a healthcare patient intake with consent, e-sign, and privacy controls',
  },
  {
    label: 'Support reply draft',
    hint: 'Ticket tone and next steps',
    prompt: 'Draft a customer support reply for a delayed shipment and open Support AI',
  },
];

const builder = createBuilderPlatform();

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function detectIntent(text: string): Intent {
  const t = text.trim();
  if (/^(list|show)\b.*\b(solutions?|capabilities|forms?)\b/i.test(t) || /^what can you (build|do)\b/i.test(t)) {
    return 'list-solutions';
  }
  if (
    /^(build|create|generate|make)\b/i.test(t) ||
    /\b(build|create|generate)\b.+\b(solution|form|app|kit|intake|quiz|survey)\b/i.test(t)
  ) {
    return 'build';
  }
  if (/^(open|go to|navigate|show me)\b/i.test(t)) return 'navigate';
  if (/\b(execute|run)\b.+\bplan\b/i.test(t) || /^execute\b/i.test(t)) return 'execute';
  if (/\b(plan|orchestrate)\b/i.test(t) || /\brecommend approval\b/i.test(t)) return 'plan';
  if (matchSolution(t) && /\b(build|create|generate|launch|start)\b/i.test(t)) return 'build';
  return 'chat';
}

function titleFromPrompt(prompt: string, catalog?: SolutionCatalogItem): string {
  if (catalog) return catalog.title;
  const cleaned = prompt.replace(/^(build|create|generate|make)[:\s-]*/i, '').trim();
  return cleaned.slice(0, 72) || 'New solution';
}

function persistSolution(solution: unknown, requirement: unknown) {
  try {
    localStorage.setItem('ai-pass:last-requirement', JSON.stringify(requirement));
    localStorage.setItem('ai-pass:studio-spec', JSON.stringify(requirement));
    localStorage.setItem('ai-pass:last-solution', JSON.stringify(solution));
    const existing = JSON.parse(localStorage.getItem('ai-pass:solutions') ?? '[]') as unknown[];
    const id = (solution as { id?: string }).id;
    const next = id
      ? [...existing.filter((s) => (s as { id?: string }).id !== id), solution]
      : [...existing, solution];
    localStorage.setItem('ai-pass:solutions', JSON.stringify(next));
  } catch {
    /* ignore quota / private mode */
  }
}

async function streamChat(prompt: string, onChunk: (text: string) => void): Promise<string> {
  const res = await fetch('/api/v1/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, modelId: 'gpt-4o-mini' }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error ?? `Chat failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data: ')) continue;
      const data = trimmed.slice(6);
      if (data === '[DONE]') return full;
      try {
        const parsed = JSON.parse(data) as { type: string; content?: string; error?: string };
        if (parsed.type === 'text' && parsed.content) {
          full += parsed.content;
          onChunk(full);
        }
        if (parsed.type === 'error') throw new Error(parsed.error ?? 'Stream error');
      } catch (e) {
        if (e instanceof SyntaxError) continue;
        throw e;
      }
    }
  }
  return full;
}

function localAssistantReply(prompt: string): string {
  const catalog = matchSolution(prompt);
  if (catalog) {
    return [
      `I can help with **${catalog.title}**.`,
      '',
      catalog.summary,
      '',
      `Say “Build ${catalog.title}” to generate a governed solution, or open the module below.`,
    ].join('\n');
  }
  const nav = NAV_HINTS.find((n) => n.match.test(prompt));
  if (nav) {
    return `I can take you to **${nav.label}**. Use the shortcut below, or ask me to build a solution instead.`;
  }
  return [
    'I am the AI-Pass Chatbox — your main product surface.',
    '',
    'You can:',
    '• Chat about goals and business requirements',
    '• Build complete solutions (forms, Invoice AI, support, intake…)',
    '• Plan and run workflows with runtime-core',
    '• Open modules (agents, playground, trust, store)',
    '',
    'Try: “Build a lead capture form with CRM sync” or “List complete form capabilities”.',
  ].join('\n');
}

function listSolutionsReply(): { content: string; hrefs: Array<{ label: string; href: string }> } {
  const caps = SOLUTION_CATALOG.filter((s) => s.kind === 'capability');
  const platform = SOLUTION_CATALOG.filter((s) => s.kind === 'platform');
  const verticals = SOLUTION_CATALOG.filter((s) => s.kind === 'vertical' || s.kind === 'industry');
  const lines = [
    'Complete solutions available from Chatbox:',
    '',
    'Platform — agents & models',
    ...platform.map((c) => `• ${c.title} — ${c.summary}`),
    '',
    'Form & intake capabilities',
    ...caps.map((c) => `• ${c.title} — ${c.summary}`),
    '',
    'Vertical & industry packs',
    ...verticals.map((c) => `• ${c.title} — ${c.summary}`),
    '',
    'Say “Build …” with any of these names to generate a solution in Studio.',
  ];
  return {
    content: lines.join('\n'),
    hrefs: [
      { label: 'Interoperability Hub', href: '/workspace/interop/' },
      { label: 'Explainability Console', href: '/workspace/explainability/' },
      { label: 'Solutions overview', href: '/solutions/' },
      { label: 'My Solutions', href: '/workspace/solutions/' },
      { label: 'Solution Studio', href: '/studio/' },
    ],
  };
}

export type ProductChatboxProps = {
  /** Compact embed for workspace home */
  compact?: boolean;
  /** Prefill from URL or parent */
  initialPrompt?: string;
  title?: string;
  subtitle?: string;
};

export function ProductChatbox({
  compact = false,
  initialPrompt = '',
  title = 'AI-Pass',
  subtitle = 'Ask anything — build solutions, plan work, or open modules.',
}: ProductChatboxProps) {
  const { user } = useApp();
  const [input, setInput] = useState(initialPrompt);
  const [busy, setBusy] = useState(false);
  const [lastPlan, setLastPlan] = useState<Plan | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const displayName = useMemo(() => {
    const raw = user?.name?.trim();
    if (!raw) return null;
    return raw.replace(/^(?:prof\.?\s*dr\.?|prof\.?|dr\.?)\.?\s+/i, '').split(/\s+/)[0] ?? null;
  }, [user?.name]);

  const hasConversation = messages.some((m) => m.role === 'user' || m.role === 'assistant');

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

  const pushMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'createdAt'> & { id?: string }) => {
    const next: ChatMessage = {
      id: msg.id ?? uid(msg.role),
      createdAt: new Date().toISOString(),
      ...msg,
    };
    setMessages((prev) => [...prev, next]);
    return next.id;
  }, []);

  const updateMessage = useCallback((id: string, patch: Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const runPlan = useCallback(
    async (goal: string) => {
      const { plan } = getExecutionEngine().plan({
        input: {
          goal,
          membershipTier: 'professional',
          userId: user?.id ?? 'demo-user',
        },
      });
      setLastPlan(plan);
      const lines = [
        `Plan ready · ${plan.tasks.length} tasks · est. $${Number(plan.estimatedCostUsd).toFixed(2)}`,
        plan.summary,
        '',
        ...plan.tasks.map((t, i) => `${i + 1}. ${t.name} (${t.type}, ${t.estimatedCredits} credits)`),
        '',
        'Reply with “execute plan” to run it, or refine the goal.',
      ];
      pushMessage({
        role: 'assistant',
        content: lines.join('\n'),
        kind: 'plan',
        plan,
      });
    },
    [pushMessage, user?.id],
  );

  const runExecute = useCallback(async () => {
    if (!lastPlan) {
      pushMessage({
        role: 'assistant',
        content: 'No plan yet. Ask me to plan a goal first (for example: “Plan: parse invoice and recommend approval”).',
        kind: 'error',
      });
      return;
    }
    const { execution } = await getExecutionEngine().execute({
      plan: lastPlan,
      mode: 'sequential',
      outputFormat: 'executive_summary',
    });
    const formatted =
      typeof execution.output?.formatted === 'string'
        ? execution.output.formatted
        : JSON.stringify(execution.output ?? {}, null, 2);
    pushMessage({
      role: 'assistant',
      content: [
        `Execution ${execution.status} · confidence ${((execution.output?.confidence ?? 0) * 100).toFixed(0)}% · ${execution.metrics.creditsUsed} credits`,
        '',
        formatted,
      ].join('\n'),
      kind: 'execution',
      execution,
    });
  }, [lastPlan, pushMessage]);

  const runBuild = useCallback(
    (prompt: string) => {
      const catalog = matchSolution(prompt);
      const seed = catalog?.buildPrompt ?? prompt;
      const titleText = titleFromPrompt(prompt, catalog);
      const requirement = parseRequirements({
        title: titleText,
        description: seed,
        naturalLanguage: seed,
        industry: catalog?.kind === 'industry' ? catalog.id : undefined,
      });
      const { solution, preview } = builder.compiler.compile(requirement);
      builder.store.save(solution);
      persistSolution(solution, requirement);

      const screenCount = preview.webLayout.length + preview.mobileLayout.length;
      const stepCount = preview.workflowGraph.length;
      const lines = [
        `Solution drafted: **${solution.name || titleText}**`,
        '',
        solution.description || catalog?.summary || 'Generated from your Chatbox request.',
        '',
        `Status: ${solution.status} · Platforms: ${solution.platforms?.join(', ') ?? 'web'}`,
        `Risk: ${solution.governance?.riskLevel ?? 'n/a'} · Approval: ${
          solution.governance?.requiresApproval ? 'required' : 'not required'
        }`,
        `Preview: ${screenCount} screens · ${stepCount} workflow steps · ${solution.modules.length} modules`,
        '',
        'Saved to My Solutions. Open Studio to refine and deploy.',
      ].join('\n');

      pushMessage({
        role: 'assistant',
        content: lines,
        kind: 'solution',
        hrefs: [
          { label: 'Open Solution Studio', href: '/studio/' },
          { label: 'My Solutions', href: '/workspace/solutions/' },
          ...(catalog ? [{ label: catalog.title, href: catalog.href }] : []),
          { label: 'All capabilities', href: '/solutions/' },
        ],
      });
    },
    [pushMessage],
  );

  const handleSubmit = useCallback(
    async (raw?: string) => {
      const text = (raw ?? input).trim();
      if (!text || busy) return;
      setInput('');
      setBusy(true);
      pushMessage({ role: 'user', content: text, kind: 'text' });

      const intent = detectIntent(text);
      try {
        if (intent === 'list-solutions') {
          const listed = listSolutionsReply();
          pushMessage({
            role: 'assistant',
            content: listed.content,
            kind: 'solution',
            hrefs: listed.hrefs,
          });
          return;
        }

        if (intent === 'build') {
          runBuild(text);
          return;
        }

        if (intent === 'navigate') {
          const nav = NAV_HINTS.find((n) => n.match.test(text));
          pushMessage({
            role: 'assistant',
            content: nav
              ? `Opening path: **${nav.label}** → ${nav.href}`
              : 'Tell me which module to open (agents, playground, trust, store, wallet, solutions…).',
            kind: 'text',
            hrefs: nav ? [{ label: nav.label, href: nav.href }] : undefined,
          });
          return;
        }

        if (intent === 'execute') {
          await runExecute();
          return;
        }

        if (intent === 'plan') {
          await runPlan(text.replace(/^(plan[:\s-]*)/i, '').trim() || text);
          return;
        }

        const assistantId = pushMessage({
          role: 'assistant',
          content: '…',
          kind: 'text',
        });
        try {
          const full = await streamChat(text, (chunk) => updateMessage(assistantId, { content: chunk }));
          if (!full.trim()) {
            updateMessage(assistantId, { content: localAssistantReply(text) });
          }
        } catch {
          updateMessage(assistantId, {
            content: localAssistantReply(text),
            kind: 'text',
          });
        }
      } catch (err) {
        pushMessage({
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Something went wrong.',
          kind: 'error',
        });
      } finally {
        setBusy(false);
        textareaRef.current?.focus();
      }
    },
    [busy, input, pushMessage, runBuild, runExecute, runPlan, updateMessage],
  );

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  }

  function onFormSubmit(e: FormEvent) {
    e.preventDefault();
    void handleSubmit();
  }

  const greeting = displayName ? `Hi ${displayName}` : `Hi, I'm ${title}`;

  return (
    <section
      className={`${styles.root} ${compact ? styles.compact : ''}`}
      aria-label="AI-Pass Chatbox"
    >
      <div className={styles.shell}>
        <div className={styles.scroll} ref={scrollRef}>
          <div className={styles.scrollInner}>
            {!hasConversation && !compact && (
              <div className={styles.empty}>
                <div className={styles.brandMark} aria-hidden>
                  AI
                </div>
                <h1 className={styles.emptyTitle}>{greeting}</h1>
                <p className={styles.emptySub}>{subtitle}</p>
                <div className={styles.starterGrid}>
                  {STARTERS.map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      className={styles.starterCard}
                      disabled={busy}
                      onClick={() => void handleSubmit(s.prompt)}
                    >
                      <span className={styles.starterLabel}>{s.label}</span>
                      <span className={styles.starterHint}>{s.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!hasConversation && compact && (
              <div className={styles.empty} style={{ minHeight: 120, padding: '16px 8px' }}>
                <h2 className={styles.emptyTitle} style={{ fontSize: '1.15rem' }}>
                  {greeting}
                </h2>
                <p className={styles.emptySub}>{subtitle}</p>
              </div>
            )}

            {hasConversation && (
              <div className={styles.thread} role="log" aria-live="polite">
                {messages.map((m) => {
                  const isUser = m.role === 'user';
                  const isSystem = m.role === 'system';
                  return (
                    <article
                      key={m.id}
                      className={`${styles.row} ${isUser ? styles.rowUser : ''}`}
                    >
                      <div
                        className={`${styles.avatar} ${
                          isUser
                            ? styles.avatarUser
                            : isSystem
                              ? styles.avatarSystem
                              : styles.avatarAssistant
                        }`}
                        aria-hidden
                      >
                        {isUser ? 'You' : isSystem ? '·' : 'AI'}
                      </div>
                      <div className={styles.messageCol}>
                        <div className={styles.bubbleMeta}>
                          {isUser ? 'You' : isSystem ? 'AI-Pass' : 'Assistant'}
                          {m.kind && m.kind !== 'text' ? ` · ${m.kind}` : ''}
                        </div>
                        <div
                          className={
                            isUser
                              ? styles.userBubble
                              : m.kind === 'error'
                                ? styles.errorBubble
                                : isSystem
                                  ? styles.systemBubble
                                  : styles.assistantBubble
                          }
                        >
                          <pre className={styles.bubbleBody}>{m.content}</pre>
                        </div>
                        {m.kind === 'plan' && m.plan && (
                          <div className={styles.inlineActions}>
                            <button
                              type="button"
                              className={styles.secondaryBtn}
                              onClick={() => void runExecute()}
                              disabled={busy}
                            >
                              Execute this plan
                            </button>
                            <Link className={styles.textLink} href="/workspace/execution/">
                              Open Execution Console
                            </Link>
                          </div>
                        )}
                        {(m.hrefs?.length ||
                          (m.role === 'assistant' && /\/workspace\/|\/studio\/|\/solutions/.test(m.content))) && (
                          <div className={styles.inlineActions}>
                            {(m.hrefs ??
                              NAV_HINTS.filter((n) => m.content.includes(n.href)).map((n) => ({
                                label: n.label,
                                href: n.href,
                              }))).map((link) => (
                              <Link key={link.href + link.label} className={styles.textLink} href={link.href}>
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
                {busy && <p className={styles.typing}>Working…</p>}
                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </div>

        <div className={styles.dock}>
          <div className={styles.dockInner}>
            {(hasConversation || compact) && (
              <div className={styles.suggestions}>
                {(compact ? SOLUTION_CHAT_SUGGESTIONS.slice(0, 3) : SOLUTION_CHAT_SUGGESTIONS).map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={styles.chip}
                    disabled={busy}
                    onClick={() => void handleSubmit(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form className={styles.composer} onSubmit={onFormSubmit}>
              <label className={styles.srOnly} htmlFor="ai-pass-main-chatbox">
                Message
              </label>
              <textarea
                id="ai-pass-main-chatbox"
                ref={textareaRef}
                className={styles.input}
                rows={1}
                value={input}
                disabled={busy}
                placeholder="Message AI-Pass…"
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
              />
              <div className={styles.composerBar}>
                <p className={styles.hint}>
                  {user
                    ? 'Enter to send · Shift+Enter for newline'
                    : 'Guest mode · Enter to send'}
                </p>
                <button
                  type="submit"
                  className={styles.sendBtn}
                  disabled={busy || !input.trim()}
                  aria-label="Send message"
                >
                  ↑
                </button>
              </div>
            </form>
            {!compact && (
              <p className={styles.footerNote}>
                AI-Pass Chatbox can make mistakes. Review plans and solutions before you deploy.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
