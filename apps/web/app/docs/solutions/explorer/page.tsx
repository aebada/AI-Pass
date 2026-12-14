import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Product Explorer"
      lede="Understand the product inside out. Ask in plain language; AI traces answers across parts, requirements, tests, and suppliers."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Capabilities</h2>
        <ul className={styles.list}>
          <li>Interactive architecture views with live metadata</li>
          <li>End-to-end traceability: function → component → software → signal</li>
          <li>Chatbox and Knowledge Pipeline queries over the twin</li>
          <li>Lifecycle packs for manufacturing, automotive, and industrial equipment</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>In the product</h2>
        <p className={styles.sectionCopy}>
          <Link href="/workspace/knowledge/">Knowledge</Link> ·{' '}
          <Link href="/workspace/lifecycle/">Lifecycle</Link> ·{' '}
          <Link href="/workspace/chat/">Chatbox</Link> ·{' '}
          <Link href="/workspace/data-products/">Data Products</Link>
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/requirements/">
          ← Requirements
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/inspector/">
          Error Inspector →
        </Link>
      </div>
    </DocsShell>
  );
}
