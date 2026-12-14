import Link from 'next/link';
import { DocsShell } from '../../DocsShell';
import styles from '../../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Build your own (Studio)"
      lede="Low-code solution builder: connect data, compose interfaces and agents, deploy under permission → rules → autonomy."
    >
      <ol className={styles.steps}>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Capture requirements</p>
            <p className={styles.stepCopy}>
              In <Link href="/workspace/chat/">Chatbox</Link> say “Build …” or use{' '}
              <Link href="/requirements/">/requirements</Link>.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Generate in Studio</p>
            <p className={styles.stepCopy}>
              Open <Link href="/studio/">Solution Builder Studio</Link> — workflow canvas, web and
              mobile previews, governance panel.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Wire data &amp; widgets</p>
            <p className={styles.stepCopy}>
              Map entities via <Link href="/docs/data-hub/">Data Hub</Link>. Add form, agent,
              integration, and table blocks.
            </p>
          </div>
        </li>
        <li className={styles.step}>
          <div>
            <p className={styles.stepTitle}>Deploy with Trust</p>
            <p className={styles.stepCopy}>
              One-click deploy respects plan tier and audit. Track apps in{' '}
              <Link href="/workspace/solutions/">My Solutions</Link>.
            </p>
          </div>
        </li>
      </ol>
      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/solutions/">
          ← Solutions
        </Link>
        <Link className={styles.footerLink} href="/docs/solutions/requirements/">
          Requirements Manager →
        </Link>
      </div>
    </DocsShell>
  );
}
