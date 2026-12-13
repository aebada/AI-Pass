import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell title="Roles and permissions" lede="Two-key access — resource permission and action permission via roles and groups.">
      <div className={styles.callout}>
        Use the product <Link href="/workspace/chat/">Chatbox</Link> as the main entry point while you read this section.
      </div>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>In this section</h2>
        <p className={styles.sectionCopy}>
          Detailed leaf guides (widgets, validators, step-by-step tutorials) will expand here. Structure follows the AI-Pass docs map: role-based entry, shared concepts, Studio, and Trust.
        </p>
        <ul className={styles.list}>
          <li><strong>Chatbox</strong> — enter anything and route to plans, modules, or model chat</li>
          <li><strong>Trust and governance</strong> — permission → rules → autonomy</li>
          <li><strong>Studio</strong> — build under guardrails</li>
        </ul>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/">← Docs home</Link>
        <Link className={styles.footerLink} href="/docs/trust-and-governance/">Trust and governance →</Link>
      </div>
    </DocsShell>
  );
}
