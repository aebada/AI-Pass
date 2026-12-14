import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Ticket Analyzer"
      lede="Resolve complex service and engineering tickets with AI — summaries, suggested solutions, translation, and tips grounded in your product twin."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Capabilities</h2>
        <ul className={styles.list}>
          <li>Ingest tickets from CRM / helpdesk connectors</li>
          <li>AI summaries and root-cause hints tied to product knowledge</li>
          <li>Multilingual replies and guided repair tips</li>
          <li>Escalation workflows under Trust and wallet credits</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>In the product</h2>
        <p className={styles.sectionCopy}>
          <Link href="/workspace/apps/customer-support-ai/">Customer Support AI</Link> ·{' '}
          <Link href="/workspace/chat/">Chatbox</Link> ·{' '}
          <Link href="/docs/technology/connectors/">Connectors</Link>
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/inspector/">
          ← Inspector
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/">
          Technology →
        </Link>
      </div>
    </DocsShell>
  );
}
