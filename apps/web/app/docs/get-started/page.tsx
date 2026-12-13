import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Get started"
      lede="From sign-in to your first governed Chatbox run — then Studio and Trust when you are ready to ship."
    >
      <ol className={styles.steps}>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Sign in</p>
            <p className={styles.stepCopy}>
              Open <Link href="/login/">/login</Link> (password or Google). After auth you land in{' '}
              <Link href="/workspace/">Workspace</Link>.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Open Chatbox</p>
            <p className={styles.stepCopy}>
              Sidebar → <Link href="/workspace/chat/">Chatbox</Link>. This is the main product chat
              (ChatGPT-style). Try a starter card or type a goal.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Build or plan</p>
            <p className={styles.stepCopy}>
              “Build a lead capture form…” drafts a solution. “Plan: parse invoice…” creates an
              execution plan you can run.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Return home anytime</p>
            <p className={styles.stepCopy}>
              Click the <strong>AI-Pass</strong> logo or <strong>Workspace</strong> in the sidebar.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Read Trust next</p>
            <p className={styles.stepCopy}>
              Before production sends or payments, review{' '}
              <Link href="/docs/trust-and-governance/">Trust and governance</Link>.
            </p>
          </div>
        </li>
      </ol>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/">
          ← Docs home
        </Link>
        <Link className={styles.footerLink} href="/docs/platform-overview/">
          Platform overview →
        </Link>
      </div>
    </DocsShell>
  );
}