'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { PremiumNav } from '../components/premium/PremiumNav';
import { DOCS_NAV } from './docs-nav';
import styles from './docs.module.css';

export function DocsShell({
  title,
  lede,
  children,
}: {
  title: string;
  lede: string;
  children: ReactNode;
}) {
  const pathname = usePathname()?.replace(/\/$/, '') || '/docs';

  return (
    <div className={styles.page}>
      <PremiumNav variant="landing" />
      <div className={styles.shell}>
        <aside className={styles.rail} aria-label="Documentation">
          {(() => {
            const groups: Array<{ name: string; items: typeof DOCS_NAV }> = [];
            for (const item of DOCS_NAV) {
              const name = item.group ?? 'Docs';
              const last = groups[groups.length - 1];
              if (!last || last.name !== name) groups.push({ name, items: [item] });
              else last.items.push(item);
            }
            return groups.map((group) => (
              <div key={group.name} className={styles.railGroup}>
                <p className={styles.railTitle}>{group.name}</p>
                {group.items.map((item) => {
                  const href = item.href.replace(/\/$/, '') || '/docs';
                  const active =
                    pathname === href || (href !== '/docs' && pathname.startsWith(href));
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`${styles.railLink} ${active ? styles.railLinkActive : ''}`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ));
          })()}
        </aside>
        <main className={styles.main}>
          <p className={styles.eyebrow}>AI-Pass documentation</p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.lede}>{lede}</p>
          {children}
        </main>
      </div>
    </div>
  );
}
