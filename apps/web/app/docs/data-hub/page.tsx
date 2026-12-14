import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Map and manage data"
      lede="For data engineers: ingest unstructured and system data into the AI-Pass schema, validate, version, and expose it to Studio, Chatbox, and lifecycle apps."
    >
      <ol className={styles.steps}>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Connect sources</p>
            <p className={styles.stepCopy}>
              Use <Link href="/docs/technology/connectors/">connectors</Link> for ERP, CRM, tickets,
              files, and events — map in place, no forced migration.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Map to the twin</p>
            <p className={styles.stepCopy}>
              Align identifiers and relationships so Explorer and Inspector share one truth.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Validate &amp; version</p>
            <p className={styles.stepCopy}>
              Catch schema drift, keep audit history, publish datasets to Knowledge and Data
              Products.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Build on it</p>
            <p className={styles.stepCopy}>
              Open <Link href="/docs/solutions/studio/">Studio</Link> or{' '}
              <Link href="/workspace/chat/">Chatbox</Link> to generate governed apps on the mapped
              graph.
            </p>
          </div>
        </li>
      </ol>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/concepts/">
          ← Concepts
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/">
          Technology →
        </Link>
      </div>
    </DocsShell>
  );
}