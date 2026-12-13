import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Concepts"
      lede="Shared vocabulary across Chatbox, Studio, Trust, and vertical apps — so builders and operators mean the same thing."
    >
      <dl>
        <div className={styles.glossaryTerm}>
          <dt>Chatbox</dt>
          <dd>
            Main product chat surface. Enter goals, build solutions, plan runs, or open modules. See{' '}
            <Link href="/docs/chatbox/">Chatbox</Link>.
          </dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Solution</dt>
          <dd>
            A governed app draft (forms, agents, workflows, screens) compiled from requirements — saved
            to My Solutions and refined in Studio.
          </dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Twin</dt>
          <dd>
            A living product or process model that connects requirements, parts, workflows, and field
            signals so change impact is visible.
          </dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Agent</dt>
          <dd>An autonomous worker with tools, skills, and wallet credits, running under policy.</dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Workflow</dt>
          <dd>Ordered steps (human or agent) with triggers, retries, and LiveSync events.</dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Rule</dt>
          <dd>A policy check that can allow, deny, or require confirmation before an action runs.</dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Autonomy level</dt>
          <dd>
            How far an agent may go without a human (suggest → draft → act with confirm → act). See{' '}
            <Link href="/docs/trust-and-governance/">Trust and governance</Link>.
          </dd>
        </div>
        <div className={styles.glossaryTerm}>
          <dt>Audit event</dt>
          <dd>Hash-chained record of who did what, on which resource, with which outcome.</dd>
        </div>
      </dl>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/chatbox/">
          ← Chatbox
        </Link>
        <Link className={styles.footerLink} href="/docs/studio/">
          Studio →
        </Link>
      </div>
    </DocsShell>
  );
}