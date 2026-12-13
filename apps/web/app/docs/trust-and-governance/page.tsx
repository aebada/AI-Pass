import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

const RULE_EXAMPLE = `id: inv-pay-approval-01
version: 3
scope: workflow:invoice-ai
when:
  all:
    - field: invoice.amount_eur
      op: gt
      value: 5000
    - field: vendor.status
      op: eq
      value: approved
then:
  outcome: review
  approver_role: approver
  reason_code: AMOUNT_ABOVE_APPROVAL_LIMIT`;

export default function TrustGovernanceDocsPage() {
  return (
    <DocsShell
      title="Trust and governance"
      lede="Every AI action passes permission, then rules, then autonomy. Failures are blocked or sent to review with a reason code — never silently passed."
    >
      <div className={styles.callout}>
        Website claims allowed once built and tested: permission and rule checks before run; approval for payments and sends by default; decisions logged with rule version; kill switch on every agent. Certification badges are not claimed until certificates are in hand.
      </div>

      <section className={styles.section} id="layers">
        <h2 className={styles.sectionTitle}>Three layers</h2>
        <ol className={styles.list}>
          <li>
            <strong>Permission</strong> — may this user and agent use this resource and action? (resource key + action key)
          </li>
          <li>
            <strong>Rules</strong> — budgets, allowlists, data classes, prohibited content, citation and confidence gates
          </li>
          <li>
            <strong>Autonomy</strong> — L1 suggest → L4 act within limits; confirmation gate for payments, sends, and deletes
          </li>
        </ol>
      </section>

      <section className={styles.section} id="permissions">
        <h2 className={styles.sectionTitle}>Two-key permissions</h2>
        <p className={styles.sectionCopy}>
          Resource permission (agent, workflow, dataset, twin) and action permission (publish, run, approve, export, change policy) are both required. Action permissions are granted only through roles or groups.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Role</th>
                <th>Scope</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Super Admin</td>
                <td>Everything; break-glass use logged</td>
              </tr>
              <tr>
                <td>System Admin</td>
                <td>Creates admins, creators, viewers; Workplace settings</td>
              </tr>
              <tr>
                <td>Admin</td>
                <td>Creates viewers and creators</td>
              </tr>
              <tr>
                <td>Creator</td>
                <td>Builds agents and workflows</td>
              </tr>
              <tr>
                <td>Approver</td>
                <td>Approves review items and payments within the matrix</td>
              </tr>
              <tr>
                <td>Viewer</td>
                <td>Views and shares what it was given</td>
              </tr>
              <tr>
                <td>Auditor</td>
                <td>Read-only audit logs, reports, evidence packs</td>
              </tr>
              <tr>
                <td>Employee (twin owner)</td>
                <td>Controls own twin only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section} id="rules">
        <h2 className={styles.sectionTitle}>Rule example</h2>
        <p className={styles.sectionCopy}>
          Rules are versioned data with owner, effective date, condition, outcome, and reason code. Policy-owner approval creates a new version; old decisions keep the version they ran under.
        </p>
        <pre className={styles.codeBlock}>{RULE_EXAMPLE}</pre>
      </section>

      <section className={styles.section} id="autonomy">
        <h2 className={styles.sectionTitle}>Autonomy ladder</h2>
        <ul className={styles.list}>
          <li>
            <strong>L1 Suggest</strong> — agent proposes; human does everything
          </li>
          <li>
            <strong>L2 Draft</strong> — agent prepares; human sends or submits
          </li>
          <li>
            <strong>L3 Act after approval</strong> — default for payments and sends on behalf of a user
          </li>
          <li>
            <strong>L4 Act within limits</strong> — Enterprise only; off by default; emergency stop required
          </li>
        </ul>
      </section>

      <section className={styles.section} id="audit">
        <h2 className={styles.sectionTitle}>Audit and evidence</h2>
        <p className={styles.sectionCopy}>
          Every allow, review, block, approval, override, and kill-switch event writes a hash-chained log with actor, rule id and version, inputs hash, outcome, and reason code. Export as PDF, CSV, JSON, or API.
        </p>
        <p className={styles.sectionCopy}>
          Related: <Link href="/workspace/trust/">Trust Center</Link> ·{' '}
          <Link href="/workspace/governance/">Governance</Link> ·{' '}
          <Link href="/workspace/chat/">Chatbox</Link>
        </p>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/studio/">
          ← Studio
        </Link>
        <Link className={styles.footerLink} href="/docs/release-notes/">
          Release notes →
        </Link>
      </div>
    </DocsShell>
  );
}
