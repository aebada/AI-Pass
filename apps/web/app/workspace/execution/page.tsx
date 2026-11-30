'use client';

import { useCallback, useState } from 'react';
import {
  getExecutionEngine,
  type Execution,
  type Plan,
} from '@ai-pass/runtime-core';
import { WorkspaceLayoutClient } from '../../components/workspace/WorkspaceLayoutClient';
import styles from './execution.module.css';

const EXAMPLES = [
  'Parse invoice PDF and recommend approval',
  'Search knowledge base and draft an executive summary',
  'Trigger onboarding workflow and notify the team on Slack',
] as const;

async function planGoal(goal: string): Promise<{ plan: Plan; mode: 'api' | 'local' }> {
  const input = {
    goal,
    membershipTier: 'professional' as const,
    userId: 'demo-user',
  };

  try {
    const res = await fetch('/api/v1/runtime/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input }),
    });
    if (res.ok) {
      const data = (await res.json()) as { plan?: Plan };
      if (data.plan) return { plan: data.plan, mode: 'api' };
    }
  } catch {
    // Static Hostinger has no Node API.
  }

  return { plan: getExecutionEngine().plan({ input }).plan, mode: 'local' };
}

async function executePlan(plan: Plan): Promise<Execution> {
  try {
    const res = await fetch('/api/v1/runtime/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan, mode: 'sequential', outputFormat: 'executive_summary' }),
    });
    if (res.ok) {
      const data = (await res.json()) as { execution?: Execution };
      if (data.execution) return data.execution;
    }
  } catch {
    // Local engine fallback
  }

  const { execution } = await getExecutionEngine().execute({
    plan,
    mode: 'sequential',
    outputFormat: 'executive_summary',
  });
  return execution;
}

export default function ExecutionPage() {
  const [goal, setGoal] = useState(EXAMPLES[0]);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [execution, setExecution] = useState<Execution | null>(null);
  const [busy, setBusy] = useState<'plan' | 'execute' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'api' | 'local' | null>(null);

  const runPlan = useCallback(async () => {
    const trimmed = goal.trim();
    if (!trimmed) {
      setError('Enter a goal before generating a plan.');
      return;
    }
    setBusy('plan');
    setError(null);
    setExecution(null);
    try {
      const result = await planGoal(trimmed);
      setPlan(result.plan);
      setMode(result.mode);
    } catch (err) {
      setPlan(null);
      setError(err instanceof Error ? err.message : 'Failed to generate plan.');
    } finally {
      setBusy(null);
    }
  }, [goal]);

  const runExecute = useCallback(async () => {
    if (!plan) {
      setError('Generate a plan first, then execute it.');
      return;
    }
    setBusy('execute');
    setError(null);
    try {
      const next = await executePlan(plan);
      setExecution(next);
    } catch (err) {
      setExecution(null);
      setError(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setBusy(null);
    }
  }, [plan]);

  const confidence = ((execution?.output?.confidence ?? 0) * 100).toFixed(0);

  return (
    <WorkspaceLayoutClient
      title="Execution Console"
      subtitle="Plan → route → execute → evaluate"
    >
      <section className={styles.panel}>
        <div className={styles.intro}>
          <h2 className={styles.heading}>What should the runtime do?</h2>
          <p className={styles.lede}>
            Describe a goal. AI-Pass builds a task plan, routes skills, executes, then evaluates the
            result.
          </p>
        </div>

        <label className={styles.label} htmlFor="execution-goal">
          Goal
        </label>
        <textarea
          id="execution-goal"
          className={styles.input}
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          rows={3}
          placeholder="Describe what the agent should accomplish…"
          disabled={busy !== null}
        />

        <div className={styles.examples}>
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              className={styles.chip}
              onClick={() => {
                setGoal(example);
                setError(null);
              }}
              disabled={busy !== null}
            >
              {example}
            </button>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.btn}
            onClick={runPlan}
            disabled={busy !== null || !goal.trim()}
          >
            {busy === 'plan' ? 'Generating plan…' : 'Generate Plan'}
          </button>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={runExecute}
            disabled={busy !== null || !plan}
          >
            {busy === 'execute' ? 'Executing…' : 'Execute Plan'}
          </button>
        </div>

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {mode === 'local' && !error && (
          <p className={styles.hint}>Running with the on-page runtime (static hosting).</p>
        )}
      </section>

      {plan && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2>Execution Plan</h2>
            <span className={styles.badge}>{plan.tasks.length} tasks</span>
          </div>
          <p className={styles.meta}>
            {plan.summary} · est. ${Number(plan.estimatedCostUsd).toFixed(2)}
          </p>
          <ol className={styles.taskList}>
            {plan.tasks.map((t) => (
              <li key={t.id}>
                <strong>{t.name}</strong>
                <span>
                  {t.type}
                  {t.skillId ? ` · ${t.skillId}` : ''} · {t.estimatedCredits} credits
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {execution && (
        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h2>Live Execution</h2>
            <span
              className={
                execution.status === 'completed'
                  ? styles.badgeOk
                  : execution.status === 'failed'
                    ? styles.badgeErr
                    : styles.badge
              }
            >
              {execution.status}
            </span>
          </div>
          <p className={styles.meta}>
            Confidence {confidence}% · {execution.metrics.creditsUsed} credits used
          </p>
          {execution.output?.formatted && typeof execution.output.formatted === 'string' && (
            <pre className={styles.output}>{execution.output.formatted}</pre>
          )}
          <h3 className={styles.subhead}>Logs</h3>
          <ul className={styles.logs}>
            {execution.logs.map((l) => (
              <li key={l.id} className={styles[`log_${l.level}`]}>
                {l.message}
              </li>
            ))}
          </ul>
        </section>
      )}
    </WorkspaceLayoutClient>
  );
}
