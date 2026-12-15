import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Solutions overview"
      lede="Product and business lifecycle intelligence for R&D, production, and aftermarket — ready-made apps or build your own under AI-Pass governance."
    >
      <div className={styles.callout}>
        Open apps from the <Link href="/workspace/">Workspace launcher</Link> or start in{' '}
        <Link href="/workspace/chat/">Chatbox</Link>.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Build your own</h2>
        <p className={styles.sectionCopy}>
          <Link href="/docs/solutions/studio/">Studio</Link> and Chatbox compile requirements into
          forms, agents, workflows, and screens. Connect data, pick widgets, deploy with Trust checks.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>By lifecycle stage</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Stage</th>
                <th>Solution</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>R&amp;D</td>
                <td>
                  <Link href="/docs/solutions/requirements/">Requirements Manager</Link>
                </td>
                <td>Structure intent, link twins, catch conflicts early</td>
              </tr>
              <tr>
                <td>R&amp;D</td>
                <td>
                  <Link href="/docs/solutions/explorer/">Product Explorer</Link>
                </td>
                <td>Navigate functions, components, signals with traceability</td>
              </tr>
              <tr>
                <td>R&amp;D / Aftermarket</td>
                <td>
                  <Link href="/docs/solutions/inspector/">Error Inspector</Link>
                </td>
                <td>Consolidate defects; link to dependencies and evidence</td>
              </tr>
              <tr>
                <td>Production / Aftermarket</td>
                <td>
                  <Link href="/docs/solutions/tickets/">Ticket Analyzer</Link>
                </td>
                <td>AI summaries, fixes, translation inside support stacks</td>
              </tr>
              <tr>
                <td>All stages</td>
                <td>
                  <Link href="/docs/solutions/studio/">Studio</Link>
                </td>
                <td>Custom apps on your mapped data and ontology</td>
              </tr>
              <tr>
                <td>Platform</td>
                <td>
                  <Link href="/docs/solutions/interoperability/">Interoperability Hub</Link>
                </td>
                <td>Agents, models, and systems of record on one plane</td>
              </tr>
              <tr>
                <td>Platform</td>
                <td>
                  <Link href="/docs/solutions/explainability/">Explainability Console</Link>
                </td>
                <td>Citations, policy rationale, and Trust scores for AI decisions</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Business vertical packs</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/workspace/apps/invoice-ai/">Invoice AI</Link> — AP parsing, fraud, ERP sync
          </li>
          <li>
            <Link href="/workspace/apps/supply-chain-ai/">Supply Chain AI</Link> — sourcing and offers
          </li>
          <li>
            <Link href="/workspace/apps/customer-support-ai/">Customer Support AI</Link> — tickets and
            agents
          </li>
          <li>
            <Link href="/workspace/apps/sales-ai/">Sales AI</Link> — CRM, outreach, campaigns
          </li>
          <li>
            <Link href="/workspace/apps/compliance-ai/">Compliance AI</Link> — controls and evidence
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/">
          ← Docs home
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/studio/">
          Build your own →
        </Link>
      </div>
    </DocsShell>
  );
}
