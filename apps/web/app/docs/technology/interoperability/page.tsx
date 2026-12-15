import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Interoperability"
      lede="Agents and models work across ERP, CRM, PLM, tickets, and peer agents — same identity, protocols, and twin — without rip-and-replace."
    >
      <div className={styles.callout}>
        Product surface:{' '}
        <Link href="/workspace/interop/">Interoperability Hub</Link> · Marketing:{' '}
        <Link href="/solutions/interoperability/">full solution</Link>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What interoperability means here</h2>
        <p className={styles.sectionCopy}>
          AI-Pass does not ask teams to abandon systems of record. It maps identifiers into one twin,
          exposes agents over REST and MCP, routes models through Provider Hub, and keeps audit and
          wallet shared — so a Chatbox goal, an Invoice AI run, and an external copilot see the same
          governed graph.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Planes</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Plane</th>
                <th>Mechanism</th>
                <th>Outcome</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Data</td>
                <td>Connectors + ontology / twin</td>
                <td>ERP, CRM, PLM, tickets agree on entities</td>
              </tr>
              <tr>
                <td>Agents</td>
                <td>MCP tools, REST actions, LiveSync events</td>
                <td>Agents call each other and external tools safely</td>
              </tr>
              <tr>
                <td>Models</td>
                <td>Provider Hub multi-model routing</td>
                <td>Swap or compare models without rewriting apps</td>
              </tr>
              <tr>
                <td>Control</td>
                <td>Identity, wallet, Trust, governance</td>
                <td>One permission and spend story across surfaces</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Protocols</h2>
        <ul className={styles.list}>
          <li>
            <strong>REST</strong> — submissions, runs, twins, and webhooks for automation stacks
          </li>
          <li>
            <strong>MCP</strong> — tool protocols so Claude, ChatGPT, and custom agents use AI-Pass
            capabilities under policy
          </li>
          <li>
            <strong>LiveSync</strong> — event bus for change impact across connected systems
          </li>
          <li>
            <strong>OpenAPI</strong> — machine-readable contracts for partner and internal integrations
          </li>
        </ul>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Continue</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/technology/connectors/">Connectors</Link>
          </li>
          <li>
            <Link href="/docs/technology/api/">API &amp; MCP</Link>
          </li>
          <li>
            <Link href="/docs/solutions/interoperability/">Interoperability solution</Link>
          </li>
          <li>
            <Link href="/docs/technology/explainability/">Explainability</Link>
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/technology/">
          ← Architecture
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/explainability/">
          Explainability →
        </Link>
      </div>
    </DocsShell>
  );
}
