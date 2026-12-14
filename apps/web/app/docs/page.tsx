import Link from 'next/link';
import { DocsShell } from './DocsShell';
import { DOCS_NAV, DOCS_ROLE_ENTRIES } from './docs-nav';
import styles from './docs.module.css';

const SOLUTIONS = [
  {
    href: '/docs/solutions/studio/',
    title: 'Build your own',
    copy: 'Studio and Chatbox turn requirements into governed apps, forms, agents, and workflows.',
  },
  {
    href: '/docs/solutions/requirements/',
    title: 'Requirements Manager',
    copy: 'Parse intent, link actors and entities, flag gaps before design locks in.',
  },
  {
    href: '/docs/solutions/explorer/',
    title: 'Product Explorer',
    copy: 'Ask the twin in plain language — parts, signals, suppliers, and tests in seconds.',
  },
  {
    href: '/docs/solutions/inspector/',
    title: 'Error Inspector',
    copy: 'Trace defects from line, pilot, or field back to requirements and components.',
  },
  {
    href: '/docs/solutions/tickets/',
    title: 'Ticket Analyzer',
    copy: 'Summaries, suggested fixes, translation, and routing inside support workflows.',
  },
] as const;

export default function DocsHomePage() {
  return (
    <DocsShell
      title="Documentation"
      lede="Make product and enterprise AI data accessible, intuitive, and actionable — for R&D, operations, and aftermarket teams under one governed platform."
    >
      <div className={styles.callout}>
        Start in the product <Link href="/workspace/chat/">Chatbox</Link>, then use these docs for
        solutions, technology, roles, and Trust.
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
        <h2 className={styles.sectionTitle}>Solutions</h2>
        <p className={styles.sectionCopy}>
          Lifecycle intelligence apps — use a ready-made pack or build your own in Studio.
        </p>
        <div className={styles.cardGrid}>
          {SOLUTIONS.map((item) => (
            <Link key={item.href} href={item.href} className={styles.card}>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardCopy}>{item.copy}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Browse all sections</h2>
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
