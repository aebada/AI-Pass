import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Explainability Console"
      lede="See why an agent acted, why a model answered, and which evidence and rules backed the decision — for operators, auditors, and builders."
    >
      <div className={styles.callout}>
        Open <Link href="/workspace/explainability/">Workspace → Explainability</Link> or ask Chatbox
        to <em>explain the last agent run</em> / <em>build explainability for our models</em>.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Who it is for</h2>
        <ul className={styles.list}>
          <li>Risk and compliance reviewing AI decisions before scale</li>
          <li>Operators debugging agents that blocked or escalated</li>
          <li>Builders tuning RAG and prompts with citation coverage</li>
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
                <td>Decision timeline</td>
                <td>Plan steps, tool calls, model hops, final outcome</td>
              </tr>
              <tr>
                <td>Citation panel</td>
                <td>Twin nodes and document spans tied to each claim</td>
              </tr>
              <tr>
                <td>Policy rationale</td>
                <td>Rule version, reason code, autonomy level applied</td>
              </tr>
              <tr>
                <td>Model card</td>
                <td>Provider, model, parameters, and cost attribution</td>
              </tr>
              <tr>
                <td>Trust score link</td>
                <td>Explainability dimension on system scorecards</td>
              </tr>
              <tr>
                <td>Export pack</td>
                <td>Auditor-ready evidence from Trust reports</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Typical flow</h2>
        <ol className={styles.list}>
          <li>Select an agent run, Chatbox turn, or certified system</li>
          <li>Inspect evidence, policy, and model layers</li>
          <li>Flag gaps (missing citations, low confidence)</li>
          <li>Re-test with Trust explainability scenarios</li>
          <li>Ship with monitoring alerts on citation drift</li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Related</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/technology/explainability/">Technology: Explainability</Link>
          </li>
          <li>
            <Link href="/docs/trust-and-governance/">Trust and governance</Link>
          </li>
          <li>
            <Link href="/docs/solutions/interoperability/">Interoperability Hub</Link>
          </li>
          <li>
            <Link href="/solutions/explainability/">Marketing solution page</Link>
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/interoperability/">
          ← Interoperability
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/studio/">
          Build your own →
        </Link>
      </div>
    </DocsShell>
  );
}
