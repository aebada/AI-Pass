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
          <p className={styles.railTitle}>Docs</p>
          {DOCS_NAV.map((item) => {
            const href = item.href.replace(/\/$/, '') || '/docs';
            const active = pathname === href || (href !== '/docs' && pathname.startsWith(href));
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
