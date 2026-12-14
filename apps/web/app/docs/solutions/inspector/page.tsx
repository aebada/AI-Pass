import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Error Inspector"
      lede="Surface issues and their cause — from pilot, series production, or field — in minutes, not war rooms."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Capabilities</h2>
        <ul className={styles.list}>
          <li>Consolidate error-related data from engineering and ops systems</li>
          <li>Link defects to requirements, BOM, harness, and service docs</li>
          <li>Impact graphs and risk scoring before change approval</li>
          <li>Suggested next steps for agents and human approvers</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>In the product</h2>
        <p className={styles.sectionCopy}>
          <Link href="/workspace/monitoring/">Monitoring</Link> ·{' '}
          <Link href="/workspace/trust/">Trust Engine</Link> ·{' '}
          <Link href="/workspace/analysis/">Analysis</Link> ·{' '}
          <Link href="/workspace/execution/">Execution</Link>
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/explorer/">
          ← Explorer
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/tickets/">
          Ticket Analyzer →
        </Link>
      </div>
    </DocsShell>
  );
}
