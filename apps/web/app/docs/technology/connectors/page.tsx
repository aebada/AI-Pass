import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Connectors"
      lede="Sit on top of the tools you already run. AI-Pass maps data in place — PLM, ERP, CRM, tickets, CAD — without a rip-and-replace migration."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Ready classes</h2>
        <ul className={styles.list}>
          <li>
            <strong>ERP</strong> — SAP-class and invoice sync via Invoice AI ERP settings
          </li>
          <li>
            <strong>CRM</strong> — Salesforce-class and Sales AI routing
          </li>
          <li>
            <strong>Tickets</strong> — helpdesk into Customer Support AI / Ticket Analyzer
          </li>
          <li>
            <strong>Knowledge</strong> — docs, wikis, and files into Knowledge Pipeline
          </li>
          <li>
            <strong>Events</strong> — LiveSync webhooks and queues
          </li>
          <li>
            <strong>Agents</strong> — MCP and REST for copilots
          </li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Principle</h2>
        <p className={styles.sectionCopy}>
          Connecting tools is easy; making them agree is hard. The twin / ontology layer reconciles
          identifiers and relationships so Chatbox, Explorer, and Inspector answer from one truth.
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/technology/">
          ← Architecture
        </Link>
        <Link className={styles.footerLink} href="/docs/technology/api/">
          API &amp; MCP →
        </Link>
      </div>
    </DocsShell>
  );
}
