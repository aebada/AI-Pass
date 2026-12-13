import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Platform overview"
      lede="The AI-Pass workspace is your launcher: switch apps from one sidebar, open Chatbox as the main product surface, and manage the tenant from Settings."
    >
      <div className={styles.callout}>
        Open the live workspace at <Link href="/workspace/">/workspace</Link>. The brand mark and{' '}
        <strong>Workspace</strong> in the sidebar always return you home.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Navigating the launcher</h2>
        <p className={styles.sectionCopy}>
          Inspired by modern engineering platforms (persistent sidebar, apps on top, management at the
          bottom), AI-Pass keeps one shell across every module so you never bounce through a separate
          launcher just to switch context.
        </p>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Area</th>
                <th>What it does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Side control</td>
                <td>Collapse or expand the sidebar to free canvas space.</td>
              </tr>
              <tr>
                <td>Applications (top)</td>
                <td>
                  <Link href="/workspace/">Workspace</Link>,{' '}
                  <Link href="/workspace/chat/">Chatbox</Link>, Execution, Playground, Agents,
                  Workflows, Knowledge, Store, and AI Apps.
                </td>
              </tr>
              <tr>
                <td>Management (bottom)</td>
                <td>
                  Docs / support, <Link href="/workspace/settings/">Settings</Link>, wallet, and your
                  profile.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>How to return home</h2>
        <ol className={styles.steps}>
          <li className={styles.step}>
            <div>
              <p className={styles.stepTitle}>Click the AI-Pass logo</p>
              <p className={styles.stepCopy}>Top of the sidebar — opens Workspace home.</p>
            </div>
          </li>
          <li className={styles.step}>
            <div>
              <p className={styles.stepTitle}>Select Workspace</p>
              <p className={styles.stepCopy}>First item in the sidebar applications list.</p>
            </div>
          </li>
          <li className={styles.step}>
            <div>
              <p className={styles.stepTitle}>Use the marketing site</p>
              <p className={styles.stepCopy}>
                <Link href="/">aipass.space</Link> for the public landing page; sign in to re-enter the
                workspace.
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Administering your tenant</h2>
        <p className={styles.sectionCopy}>As an administrator you can:</p>
        <ul className={styles.list}>
          <li>Create and manage users and groups</li>
          <li>Assign roles (Admin, Creator, Approver, Auditor, Viewer)</li>
          <li>Configure sign-in options (password and OIDC providers)</li>
          <li>Manage your own profile, language, and appearance</li>
        </ul>
        <p className={styles.sectionCopy}>
          See <Link href="/docs/settings-and-users/">Settings and users</Link> for the full map.
        </p>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/">
          ← Docs home
        </Link>
        <Link className={styles.footerLink} href="/docs/chatbox/">
          Chatbox →
        </Link>
      </div>
    </DocsShell>
  );
}
