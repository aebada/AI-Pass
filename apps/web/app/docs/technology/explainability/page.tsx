import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Explainability"
      lede="Every agent decision and model output can show why — citations, rule versions, feature signals, and confidence — so operators trust and auditors verify."
    >
      <div className={styles.callout}>
        Product surface:{' '}
        <Link href="/workspace/explainability/">Explainability Console</Link> · Marketing:{' '}
        <Link href="/solutions/explainability/">full solution</Link> · Scored in{' '}
        <Link href="/workspace/trust/">Trust Center</Link>
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Why it matters</h2>
        <p className={styles.sectionCopy}>
          Regulated teams cannot ship black-box AI. AI-Pass treats explainability as a first-class
          dimension next to functional quality, reliability, compliance, and safety — measured in Trust
          scorecards and required for marketplace skills that declare{' '}
          <code>explainabilityRequired</code>.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Layers of explanation</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Layer</th>
                <th>What you see</th>
                <th>Used for</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Evidence</td>
                <td>Citations, twin nodes, document spans</td>
                <td>RAG answers, Explorer, Ticket Analyzer</td>
              </tr>
              <tr>
                <td>Policy</td>
                <td>Rule id, version, reason code, autonomy level</td>
                <td>Approvals, blocks, kill-switch events</td>
              </tr>
              <tr>
                <td>Model</td>
                <td>Provider, model id, temperature, token path</td>
                <td>Playground compare, Provider Hub audits</td>
              </tr>
              <tr>
                <td>Agent</td>
                <td>Plan steps, tool calls, intermediate rationale</td>
                <td>Execution runs, Agent Studio debugging</td>
              </tr>
              <tr>
                <td>Score</td>
                <td>Explainability dimension on Trust scorecard</td>
                <td>Certification, monitoring, badges</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Operator loop</h2>
        <ol className={styles.list}>
          <li>Run agent or model through Chatbox / Execution</li>
          <li>Open the explanation pack: citations + rules + tool trace</li>
          <li>Escalate low-confidence or missing-citation outputs to review</li>
          <li>Feed Trust validation scenarios (citation coverage tests)</li>
          <li>Export evidence for auditors from Trust reports</li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Continue</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/trust-and-governance/">Trust and governance</Link>
          </li>
          <li>
            <Link href="/docs/solutions/explainability/">Explainability solution</Link>
          </li>
          <li>
            <Link href="/docs/technology/interoperability/">Interoperability</Link>
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/technology/interoperability/">
          ← Interoperability
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/security/">
          Security →
        </Link>
      </div>
    </DocsShell>
  );
}
