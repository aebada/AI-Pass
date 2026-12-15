import Link from 'next/link';
import { PremiumNav } from '../../components/premium/PremiumNav';
import styles from '../solutions.module.css';

const PILLARS = [
  {
    id: 'evidence',
    title: 'Evidence for every claim',
    copy: 'Citations to twin nodes, document spans, and prior runs — so Explorer answers and agent summaries are inspectable, not vibes.',
  },
  {
    id: 'policy',
    title: 'Policy rationale',
    copy: 'See which rule version, reason code, and autonomy level approved, blocked, or escalated a decision — hash-chained for auditors.',
  },
  {
    id: 'agents',
    title: 'Agent decision timelines',
    copy: 'Plan steps, tool calls, intermediate rationale, and final outcome in one timeline for Execution and Agent Studio runs.',
  },
  {
    id: 'models',
    title: 'Model transparency',
    copy: 'Provider, model id, parameters, token path, and cost — compare Playground outputs and prove what ran in production.',
  },
  {
    id: 'trust',
    title: 'Trust scorecard dimension',
    copy: 'Explainability is scored alongside functional, reliability, compliance, and safety. Certification and monitoring track citation coverage.',
  },
  {
    id: 'export',
    title: 'Auditor export packs',
    copy: 'Pull evidence from Trust reports for ISO, SOC, and internal review — without screenshot archaeology.',
  },
] as const;

export default function ExplainabilitySolutionPage() {
  return (
    <div className={styles.page}>
      <PremiumNav variant="landing" />

      <section className={styles.hero} aria-labelledby="xai-hero">
        <div className={styles.heroGlow} aria-hidden />
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Solution · Explainability</p>
          <h1 id="xai-hero" className={styles.heroTitle}>
            Know why the agent acted. Know why the model answered.
          </h1>
          <p className={styles.heroSub}>
            AI-Pass Explainability Console turns black-box runs into evidence packs: citations, policy
            rationale, agent timelines, and model cards — scored in Trust and ready for operators and
            auditors.
          </p>
          <div className={styles.heroCtas}>
            <Link href="/workspace/explainability/" className={styles.btnPrimary}>
              Open Explainability Console
            </Link>
            <Link href="/workspace/chat/" className={styles.btnSecondary}>
              Ask Chatbox to explain
            </Link>
            <Link href="/docs/solutions/explainability/" className={styles.btnGhost}>
              Read docs
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="xai-caps">
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>Full solution</p>
          <h2 id="xai-caps" className={styles.sectionTitle}>
            Explainability for agents and models — end to end
          </h2>
          <p className={styles.sectionDesc}>
            Built into Trust validation scenarios, marketplace skill gates, Chatbox traces, and
            Execution timelines — not a bolted-on PDF.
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

      <section className={styles.section} aria-labelledby="xai-next">
        <div className={styles.sectionHeader}>
          <p className={styles.sectionLabel}>Next</p>
          <h2 id="xai-next" className={styles.sectionTitle}>
            Pair with Interoperability
          </h2>
          <p className={styles.sectionDesc}>
            Explanations span systems when Interoperability Hub maps the twin and agent mesh first.
          </p>
        </div>
        <div className={styles.heroCtas}>
          <Link href="/solutions/interoperability/" className={styles.btnPrimary}>
            Interoperability solution
          </Link>
          <Link href="/workspace/trust/" className={styles.btnSecondary}>
            Open Trust Center
          </Link>
        </div>
      </section>
    </div>
  );
}
