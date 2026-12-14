import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Security & residency"
      lede="Encryption, SSO, audit, and deployment modes for regulated operators — cloud, private cloud, hybrid, or air-gapped."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Controls</h2>
        <ul className={styles.list}>
          <li>TLS in transit; encryption at rest on managed stores</li>
          <li>OIDC / Google sign-in; password login toggleable per tenant</li>
          <li>Role-based access with resource + action permissions</li>
          <li>Hash-chained audit events and Trust Engine evidence packs</li>
          <li>Wallet and membership gates on spend-heavy actions</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Compliance posture</h2>
        <p className={styles.sectionCopy}>
          AI-Pass targets ISO 27001, ISO 42001, GDPR, and SOC 2 paths. Public wording stays honest:
          “ready / in progress,” not unverified certification claims. See{' '}
          <Link href="/docs/trust-and-governance/">Trust and governance</Link>.
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/technology/api/">
          ← API &amp; MCP
        </Link>
        <Link className={styles.footerLink} href="/docs/trust-and-governance/">
          Trust →
        </Link>
      </div>
    </DocsShell>
  );
}
