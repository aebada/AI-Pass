import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Requirements Manager"
      lede="Turn customer and engineering intent into structured, connected knowledge — linked to twins, variants, and prior projects before design freezes."
    >
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>What it does</h2>
        <ul className={styles.list}>
          <li>Parse natural-language requirements into actors, entities, workflows, and screens</li>
          <li>Flag conflicts and gaps against existing product and process knowledge</li>
          <li>Feed Studio and Chatbox so generated solutions stay aligned to intent</li>
          <li>Keep an audit trail of requirement changes for regulated teams</li>
        </ul>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Where to open it</h2>
        <p className={styles.sectionCopy}>
          <Link href="/requirements/">Requirements wizard</Link> ·{' '}
          <Link href="/workspace/chat/">Chatbox</Link> (“Build …” prompts) ·{' '}
          <Link href="/studio/">Studio</Link>
        </p>
      </section>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/studio/">
          ← Studio
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/explorer/">
          Product Explorer →
        </Link>
      </div>
    </DocsShell>
  );
}
