import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Chatbox"
      lede="Chatbox is the main AI-Pass product surface — a full-page chat like ChatGPT for goals, questions, solution builds, and module commands."
    >
      <div className={styles.callout}>
        Open it here: <Link href="/workspace/chat/">/workspace/chat/</Link>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What you can do</h2>
        <ul className={styles.list}>
          <li>
            <strong>Chat</strong> — ask questions; streams when the AI API is available, otherwise
            local guidance.
          </li>
          <li>
            <strong>Build solutions</strong> — say “Build Invoice AI…” or “Create a lead capture form
            with CRM sync” to draft a governed solution into Studio / My Solutions.
          </li>
          <li>
            <strong>Plan &amp; execute</strong> — “Plan: …” builds a runtime plan; “execute plan” runs
            it locally when the API is offline.
          </li>
          <li>
            <strong>Navigate</strong> — “Open agents”, “Open playground”, “Open my solutions”.
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Starter prompts</h2>
        <pre className={styles.codeBlock}>{`Build Invoice AI: parse PDF and recommend approval
Build a lead capture form with CRM sync
Create a healthcare patient intake with e-sign
List complete form capabilities
Open my solutions`}</pre>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Guardrails still apply</h2>
        <p className={styles.sectionCopy}>
          Chatbox is the front door, not a bypass. Permission → rules → autonomy still gate risky
          actions. See{' '}
          <Link href="/docs/trust-and-governance/">Trust and governance</Link>.
        </p>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/platform-overview/">
          ← Platform overview
        </Link>
        <Link className={styles.footerLink} href="/docs/get-started/">
          Get started →
        </Link>
      </div>
    </DocsShell>
  );
}
