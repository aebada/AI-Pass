import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Architecture"
      lede="AI-Pass is an enterprise AI operating system: provider hub, runtime, knowledge, trust, and vertical apps on one identity and wallet."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Layers</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Layer</th>
                <th>Packages / surfaces</th>
                <th>Responsibility</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Experience</td>
                <td>Web workspace, Chatbox, Studio, docs</td>
                <td>Human entry — goals, builds, ops</td>
              </tr>
              <tr>
                <td>Solutions</td>
                <td>Requirements, builder, vertical apps</td>
                <td>Domain apps and generated solutions</td>
              </tr>
              <tr>
                <td>Runtime</td>
                <td>runtime-core, agents, LiveSync</td>
                <td>Plan, execute, orchestrate</td>
              </tr>
              <tr>
                <td>Intelligence</td>
                <td>provider-hub, knowledge-pipeline</td>
                <td>Models, RAG, twins</td>
              </tr>
              <tr>
                <td>Control</td>
                <td>trust, governance, wallet, membership</td>
                <td>Policy, spend, evidence</td>
              </tr>
              <tr>
                <td>Connect</td>
                <td>ERP/CRM connectors, MCP, webhooks</td>
                <td>Systems of record — no forced migration</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Hosting patterns</h2>
        <ul className={styles.list}>
          <li>Static Hostinger export for marketing + workspace UI</li>
          <li>PHP session auth for shared hosting</li>
          <li>Optional Node / private-cloud API for streaming and connectors</li>
          <li>Air-gapped and on-prem packs for Defence and Government</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Continue</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/technology/connectors/">Connectors</Link>
          </li>
          <li>
            <Link href="/docs/technology/interoperability/">Interoperability</Link>
          </li>
          <li>
            <Link href="/docs/technology/explainability/">Explainability</Link>
          </li>
          <li>
            <Link href="/docs/technology/api/">API &amp; MCP</Link>
          </li>
          <li>
            <Link href="/docs/technology/security/">Security &amp; residency</Link>
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/">
          ← Solutions
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/connectors/">
          Connectors →
        </Link>
      </div>
    </DocsShell>
  );
}
