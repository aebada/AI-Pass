import Link from 'next/link';
import { DocsShell } from './DocsShell';
import { DOCS_NAV, DOCS_ROLE_ENTRIES } from './docs-nav';
import styles from './docs.module.css';

export default function DocsHomePage() {
  return (
    <DocsShell
      title="Documentation"
      lede="Role-based entry points, shared concepts, Studio, data hub, and Trust & Governance — structured for builders and operators."
    >
      <div className={styles.callout}>
        Start in the product <Link href="/workspace/chat/">Chatbox</Link> to enter goals and commands, then use these docs for roles, rules, and the autonomy ladder.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Enter by role</h2>
        <div className={styles.cardGrid}>
          {DOCS_ROLE_ENTRIES.map((entry) => (
            <Link key={entry.role} href={entry.href} className={styles.card}>
              <h3 className={styles.cardTitle}>{entry.role}</h3>
              <p className={styles.cardCopy}>{entry.copy}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Browse sections</h2>
        <div className={styles.cardGrid}>
          {DOCS_NAV.filter((item) => item.href !== '/docs/').map((item) => (
            <Link key={item.href} href={item.href} className={styles.card}>
              <h3 className={styles.cardTitle}>{item.label}</h3>
              <p className={styles.cardCopy}>{item.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </DocsShell>
  );
}
