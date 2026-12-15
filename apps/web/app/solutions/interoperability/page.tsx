import Link from 'next/link';
import { PremiumNav } from '../../components/premium/PremiumNav';
import styles from '../solutions.module.css';

const PILLARS = [
  {
    id: 'systems',
    title: 'Systems of record stay put',
    copy: 'Map ERP, CRM, PLM, CAD, tickets, and knowledge into one twin. Teams keep working where they already are — AI-Pass reconciles identifiers and relationships.',
  },
  {
    id: 'agents',
    title: 'Agent-to-agent mesh',
    copy: 'Declare which agents may call which peers and tools. MCP and REST expose capabilities under the same permission → rules → autonomy ladder.',
  },
  {
    id: 'models',
    title: 'Model ports, not lock-in',
    copy: 'Provider Hub routes workloads across vendors with BYOK, failover, and cost attribution — swap models without rewriting Invoice AI, Support, or Studio apps.',
  },
  {
    id: 'protocols',
    title: 'Open protocols',
    copy: 'REST, MCP, webhooks, LiveSync events, and OpenAPI contracts so partners and internal platforms integrate without custom one-offs.',
  },
  {
    id: 'identity',
    title: 'One control plane',
    copy: 'Shared identity, wallet, Trust, and audit across Chatbox, vertical apps, and external copilots — interoperability without a second governance stack.',
  },
  {
    id: 'verify',
    title: 'Verify before scale',
    copy: 'Pair with Explainability and Trust scorecards so every cross-system hop is citation-backed and policy-versioned.',
  },
] as const;

export default function InteroperabilitySolutionPage() {
  return (
    <div className={styles.page}>
      <PremiumNav variant="landing" />

      <section className={styles.hero} aria-labelledby="interop-hero">
        <div className={styles.heroGlow} aria-hidden />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Solution · Interoperability</p>
          <h1 id="interop-hero" className={styles.heroTitle}>
            Agents and models that work across your stack — without rip-and-replace.
          </h1>
          <p className={styles.heroSub}>
            AI-Pass Interoperability Hub connects systems of record, agent peers, and multi-model
            routing under one twin and one governance plane. Build once; reach ERP, CRM, PLM,
            tickets, MCP tools, and partner APIs safely.
          </p>
          <div className={styles.heroCtas}>
            <Link href="/workspace/interop/" className={styles.btnPrimary}>
              Open Interoperability Hub
            </Link>
            <Link href="/workspace/chat/" className={styles.btnSecondary}>
              Build in Chatbox
            </Link>
            <Link href="/docs/solutions/interoperability/" className={styles.btnGhost}>
              Read docs
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="interop-caps">
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>Full solution</p>
          <h2 id="interop-caps" className={styles.sectionTitle}>
            Data, agents, models, and control — interoperable by design
          </h2>
          <p className={styles.sectionDesc}>
            Not a connector catalog alone. A product surface for mapping, protocol packs, agent mesh,
            and Provider Hub ports — verified with Trust and Explainability.
          </p>
        </div>
        <div className={styles.capGrid}>
          {PILLARS.map((item) => (
            <article key={item.id} id={item.id} className={styles.capItem}>
              <h3 className={styles.capTitle}>{item.title}</h3>
              <p className={styles.capCopy}>{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="interop-next">
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>Next</p>
          <h2 id="interop-next" className={styles.sectionTitle}>
            Pair with Explainability
          </h2>
          <p className={styles.sectionDesc}>
            Cross-system hops need evidence. Explainability Console shows citations, rule versions,
            and model paths for every interoperable run.
          </p>
        </div>
        <div className={styles.heroCtas}>
          <Link href="/solutions/explainability/" className={styles.btnPrimary}>
            Explainability solution
          </Link>
          <Link href="/docs/technology/interoperability/" className={styles.btnSecondary}>
            Technology deep-dive
          </Link>
        </div>
      </section>
    </div>
  );
}
