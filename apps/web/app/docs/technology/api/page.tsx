import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="API & MCP"
      lede="Programmatic access for apps, agents, and warehouses — REST under /api/v1, streaming chat, and MCP tool surfaces."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Surfaces</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/api/docs">OpenAPI reference</Link> — route catalog when the API host is up
          </li>
          <li>
            <code>/api/v1/ai/chat</code> — streaming assistant used by Chatbox
          </li>
          <li>Invoice, support, and store APIs under versioned paths</li>
          <li>MCP — expose form submissions and twin queries to external agents</li>
        </ul>
      </section>
      <pre className={styles.codeBlock}>{`POST /api/v1/ai/chat
Content-Type: application/json

{ "prompt": "Plan: parse invoice PDF", "modelId": "gpt-4o-mini" }`}</pre>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Static hosting note</h2>
        <p className={styles.sectionCopy}>
          Hostinger static export serves UI without Node route handlers. Chatbox falls back to local
          plans; point DNS or a Node sidecar at the API for live streaming.
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/technology/connectors/">
          ← Connectors
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/security/">
          Security →
        </Link>
      </div>
    </DocsShell>
  );
}
