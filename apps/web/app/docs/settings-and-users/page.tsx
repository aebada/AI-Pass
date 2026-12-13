import Link from 'next/link';
import { DocsShell } from '../DocsShell';
import styles from '../docs.module.css';

export default function Page() {
  return (
    <DocsShell
      title="Settings and users"
      lede="Profile, API tokens, users, roles, groups, and tenant sign-in live in one Settings place — sections you cannot use are hidden, not shown disabled."
    >
      <div className={styles.callout}>
        In the product: <Link href="/workspace/settings/">Workspace → Settings</Link>. Docs home is
        always one click from the logo or <Link href="/workspace/">Workspace</Link>.
      </div>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Settings map</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Group</th>
                <th>Section</th>
                <th>What you can do</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Account</td>
                <td>Profile</td>
                <td>Name, password, language, appearance</td>
              </tr>
              <tr>
                <td>Account</td>
                <td>API tokens</td>
                <td>Create and revoke tokens for AI-Pass APIs</td>
              </tr>
              <tr>
                <td>Workspace</td>
                <td>Users</td>
                <td>Invite, deactivate, and assign roles</td>
              </tr>
              <tr>
                <td>Workspace</td>
                <td>Roles</td>
                <td>Create and edit roles (resource + action)</td>
              </tr>
              <tr>
                <td>Workspace</td>
                <td>Groups</td>
                <td>Group members for shared access</td>
              </tr>
              <tr>
                <td>Tenant</td>
                <td>Access</td>
                <td>Password login, require 2FA, deactivate tenant</td>
              </tr>
              <tr>
                <td>Tenant</td>
                <td>Sign-in providers</td>
                <td>Add and test OIDC providers (e.g. Google)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Command palette</h2>
        <p className={styles.sectionCopy}>
          Press <strong>⌘K</strong> / <strong>Ctrl+K</strong> in the workspace top bar to jump to
          Profile, Users, Roles, Wallet, Chatbox, and other modules without hunting the sidebar.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Related</h2>
        <ul className={styles.list}>
          <li>
            <Link href="/docs/roles-and-permissions/">Roles and permissions</Link> — two-key model
          </li>
          <li>
            <Link href="/docs/trust-and-governance/">Trust and governance</Link> — autonomy ladder
          </li>
        </ul>
      </section>

      <div className={styles.footerNav}>
        <Link className={styles.footerLink} href="/docs/roles-and-permissions/">
          ← Roles and permissions
        </Link>
        <Link className={styles.footerLink} href="/docs/trust-and-governance/">
          Trust and governance →
        </Link>
      </div>
    </DocsShell>
  );
}
