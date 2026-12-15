import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Interoperability Hub"
      lede="Connect agents, models, and systems of record so every solution speaks the same language — twin-backed, protocol-open, governed."
    >
      <div className={styles.callout}>
        Open the app in <Link href="/workspace/interop/">Workspace → Interoperability</Link> or ask
        Chatbox to <em>build interoperability for our agents and models</em>.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Who it is for</h2>
        <ul className={styles.list}>
          <li>Platform teams wiring ERP/CRM/PLM into AI without migration projects</li>
          <li>Agent builders who need MCP/REST peers and shared identity</li>
          <li>Enterprises standardising multi-model routing under one wallet</li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What you get</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Capability</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>System map</td>
                <td>Live view of connectors, twin coverage, and sync health</td>
              </tr>
              <tr>
                <td>Agent mesh</td>
                <td>Declare which agents can call which tools and peers</td>
              </tr>
              <tr>
                <td>Model ports</td>
                <td>Provider Hub routes with BYOK and failover</td>
              </tr>
              <tr>
                <td>Protocol packs</td>
                <td>REST, MCP, webhooks, LiveSync event contracts</td>
              </tr>
              <tr>
                <td>Governance overlay</td>
                <td>Same permission → rules → autonomy ladder as Trust</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Typical flow</h2>
        <ol className={styles.list}>
          <li>Register connectors (ERP, CRM, tickets, knowledge)</li>
          <li>Map entities into the twin / ontology</li>
          <li>Expose agent tools via MCP or REST</li>
          <li>Attach Provider Hub models for each workload</li>
          <li>Verify with Trust + explainability packs before go-live</li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Related</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/technology/interoperability/">Technology: Interoperability</Link>
          </li>
          <li>
            <Link href="/docs/technology/connectors/">Connectors</Link>
          </li>
          <li>
            <Link href="/docs/solutions/explainability/">Explainability Console</Link>
          </li>
          <li>
            <Link href="/solutions/interoperability/">Marketing solution page</Link>
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/">
          ← Solutions overview
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/explainability/">
          Explainability →
        </Link>
      </div>
    </DocsShell>
  );
}
