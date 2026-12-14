import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Studio"
      lede="Build agents and apps under guardrails — the product surface documented in depth under Solutions → Build your own."
    >
      <div className={styles.callout}>
        Full guide: <Link href="/docs/solutions/studio/">Build your own (Studio)</Link>. Open the
        app at <Link href="/studio/">/studio</Link>.
      </div>
      <ul className={styles.list}>
        <li>Requirements → compile → workflow / web / mobile canvas</li>
        <li>Governance panel: risk, approval, audit</li>
        <li>Deploy gated by membership and Trust</li>
      </ul>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/chatbox/">
          ← Chatbox
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/studio/">
          Build your own →
        </Link>
      </div>
    </DocsShell>
  );
}
