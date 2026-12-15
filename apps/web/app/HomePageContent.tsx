'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PremiumNav } from './components/premium/PremiumNav';
import { BrandLogoLink } from './components/BrandLogoLink';
import { FOOTER_COLUMNS } from './lib/site-nav';
import styles from './page.module.css';

const DEMO_MAILTO =
  'mailto:hello@ai-pass.com?subject=Enterprise%20AI%20Infrastructure%20Demo';

const TRUST = [
  'Manufacturing',
  'Automotive',
  'Aerospace',
  'Banking',
  'Healthcare',
  'Government',
  'Defence',
  'Energy',
];

const STEPS = [
  {
    n: '01',
    eyebrow: 'Requirements Manager',
    title: 'Run AI at domain-expert level',
    copy: 'Every solution starts with intent. AI-Pass reads requirements, checks them against your twins and prior projects, and flags conflicts before they reach design or deploy.',
    href: '/docs/solutions/requirements/',
    cta: 'See Requirements',
  },
  {
    n: '02',
    eyebrow: 'Product Explorer',
    title: 'Understand the product. Decide faster',
    copy: 'Ask Explorer in plain language. AI traces answers across parts, requirements, tests, and suppliers — the twin nobody can hold in their head alone.',
    href: '/docs/solutions/explorer/',
    cta: 'See Explorer',
  },
  {
    n: '03',
    eyebrow: 'Error Inspector',
    title: 'Know what breaks. Fix it fast',
    copy: 'Pilot failures, line defects, field tickets — Inspector links issues to dependencies and evidence so teams resolve in minutes, not war rooms.',
    href: '/docs/solutions/inspector/',
    cta: 'See Inspector',
  },
] as const;

const FOUNDATION = [
  { value: '1', label: 'Chatbox entry' },
  { value: 'Interop', label: 'Agents · models · systems' },
  { value: 'Explain', label: 'Citations · policy · Trust' },
  { value: '0', label: 'Forced migrations' },
] as const;

const FAQ = [
  {
    q: 'What systems does AI-Pass integrate with?',
    a: 'ERP, CRM, PLM/CAD-class systems, tickets, knowledge bases, and agent protocols (REST/MCP). The Interoperability Hub maps data in place — teams keep working in tools they know.',
  },
  {
    q: 'Can we explain agent and model decisions?',
    a: 'Yes. The Explainability Console shows decision timelines, citations, policy reason codes, and model cards — scored as a Trust dimension and exportable for auditors.',
  },
  {
    q: 'Does AI-Pass replace our existing tools?',
    a: 'No. AI-Pass is the intelligence and governance layer on top: Chatbox, Studio, Trust, Interoperability, and vertical apps connect systems instead of rip-and-replace.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most teams start in the Chatbox the same day. Connector and twin onboarding for enterprise usually lands in one to two weeks with our team.',
  },
  {
    q: 'Is my data secure?',
    a: 'Encryption in transit and at rest, SSO/OIDC, role-based access, and hash-chained audit. Cloud, private cloud, hybrid, and air-gapped patterns for regulated operators.',
  },
  {
    q: 'Where is the documentation?',
    a: 'Full product, solutions, and technology docs live at /docs — Spread-class IA for get started, solutions, architecture, connectors, API, and security.',
  },
] as const;

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    who: 'Evaluate the infrastructure layer',
    features: ['Core workspace access', 'Limited daily requests', 'Discovery browsing', 'Community support'],
    cta: 'Start free',
    href: '/login',
    popular: false,
  },
  {
    name: 'Professional',
    price: '$49',
    period: '/mo',
    who: 'Teams running governed AI daily',
    features: ['Multi-model routing', 'Agent Studio basics', 'AI Wallet credits', 'Email support'],
    cta: 'Choose Professional',
    href: '/workspace/membership',
    popular: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    who: 'Government, Defence, and on-prem',
    features: ['Air-gapped / private cloud', 'SSO · SCIM · SAML', 'Trust & compliance packs', 'Dedicated success'],
    cta: 'Talk to sales',
    href: DEMO_MAILTO,
    popular: false,
  },
];

const COMPLIANCE = ['ISO 42001', 'ISO 27001', 'GDPR', 'NIS2', 'SOC 2'];

export default function HomePageContent() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const root = document.documentElement;
    const prevTheme = root.dataset.theme;
    const prevScheme = root.style.colorScheme;
    root.dataset.theme = 'light';
    root.style.colorScheme = 'light';
    return () => {
      if (prevTheme) root.dataset.theme = prevTheme;
      else delete root.dataset.theme;
      root.style.colorScheme = prevScheme;
    };
  }, []);

  return (
    <div className={styles.page} data-theme="light">
      <PremiumNav variant="landing" />

      <main>
        <section className={`${styles.hero} hero-presence`} aria-labelledby="hero-heading">
          <div className={styles.heroGlow} aria-hidden />
          <div className={styles.heroInner}>
            <p className={styles.brandMark}>AI-Pass</p>
            <h1 id="hero-heading" className={styles.heroTitle}>
              Know what changed.{' '}
              <span className={styles.heroTitleAccent}>Know what breaks. Fix it fast.</span>
            </h1>
            <p className={styles.heroSub}>
              AI-Pass turns scattered enterprise data into governed twins and copilots — so people
              and AI see how systems interact, where change creates risk, and how to ship safely.
            </p>
            <div className={styles.heroCtas}>
              <Link href="/workspace/chat/" className={styles.btnPrimary}>
                Open Chatbox
              </Link>
              <a href={DEMO_MAILTO} className={styles.btnSecondary}>
                Book enterprise demo
              </a>
            </div>
            <p className={styles.heroNote}>
              Manufacturing · Automotive · Defence · Healthcare · Government
            </p>
          </div>

          <div className={styles.heroVisual} aria-hidden>
            <div className={styles.productStage}>
              <div className={styles.productChrome}>
                <span>AI-Pass Chatbox · Twin</span>
                <span className={styles.productMeta}>Impact · Risk · Agent</span>
              </div>
              <div className={styles.productBody}>
                <div className={styles.productRail}>
                  {['Requirements', 'Explorer', 'Inspector', 'Tickets', 'Studio'].map((item) => (
                    <span key={item} className={styles.productPill}>
                      {item}
                    </span>
                  ))}
                </div>
                <div className={styles.productPanels}>
                  <div>
                    <strong>Change impact</strong>
                    <p>2-hop traversal across requirements, BOM, and service docs.</p>
                  </div>
                  <div>
                    <strong>Open risks</strong>
                    <p>Trust-scored findings with suggested agent next steps.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.logoStrip} aria-label="Industries we support">
          {TRUST.map((name) => (
            <span key={name} className={styles.logoItem}>
              {name}
            </span>
          ))}
        </section>

        <section className={styles.section} aria-labelledby="species-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>Platform</p>
            <h2 id="species-heading">The intelligence layer for enterprise AI</h2>
            <p className={styles.sectionSub}>
              Tools scatter truth across silos. AI-Pass aligns teams on one twin — Chatbox as the
              front door, Studio to build, Trust to prove — with AI reconciling data in the
              background.
            </p>
          </div>
        </section>

        {STEPS.map((step, index) => (
          <section
            key={step.eyebrow}
            className={`${styles.featureBand} ${index % 2 === 1 ? styles.featureBandAlt : ''}`}
            aria-labelledby={`step-${step.n}`}
          >
            <div className={styles.featureCopy}>
              <p className={styles.eyebrow}>
                STEP {step.n} — {step.eyebrow}
              </p>
              <h2 id={`step-${step.n}`}>{step.title}</h2>
              <p className={styles.sectionSub}>{step.copy}</p>
              <Link href={step.href} className={styles.linkAccent}>
                {step.cta} →
              </Link>
            </div>
            <div className={styles.featureVisual} aria-hidden>
              <div className={styles.featurePanel}>
                <span className={styles.featureBadge}>{step.eyebrow}</span>
                <p className={styles.featurePanelTitle}>{step.title}</p>
                <div className={styles.featureBars}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </section>
        ))}

        <section className={styles.section} aria-labelledby="foundation-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>Foundation</p>
            <h2 id="foundation-heading">One twin. Your connectors. No migration tax.</h2>
            <p className={styles.sectionSub}>
              Connecting tools is easy. Making them agree is hard. Interoperability Hub maps ERP,
              CRM, PLM, tickets, and knowledge in place — Explainability proves why agents and
              models acted — then Chatbox, Explorer, and Inspector answer from the same governed
              graph.
            </p>
          </div>
          <div className={styles.pillarGrid}>
            {FOUNDATION.map((item) => (
              <article key={item.label} className={styles.pillar}>
                <h3>{item.value}</h3>
                <p>{item.label}</p>
              </article>
            ))}
          </div>
          <p style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link href="/solutions/interoperability/" className={styles.linkAccent}>
              Interoperability →
            </Link>
            {' · '}
            <Link href="/solutions/explainability/" className={styles.linkAccent}>
              Explainability →
            </Link>
            {' · '}
            <Link href="/docs/technology/" className={styles.linkAccent}>
              Technology docs →
            </Link>
          </p>
        </section>

        <section className={styles.section} id="pricing" aria-labelledby="pricing-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>Pricing</p>
            <h2 id="pricing-heading">Plans that match how you operate</h2>
            <p className={styles.sectionSub}>
              Start free, scale with Professional, or deploy Enterprise with private-cloud and
              air-gapped options.
            </p>
          </div>
          <div className={styles.pricingGrid}>
            {PLANS.map((plan) => (
              <article
                key={plan.name}
                className={`${styles.priceCard} ${plan.popular ? styles.priceCardPopular : ''}`}
              >
                {plan.popular ? <span className={styles.popularBadge}>Most popular</span> : null}
                <h3>{plan.name}</h3>
                <p className={styles.priceWho}>{plan.who}</p>
                <p className={styles.priceAmount}>
                  {plan.price}
                  {plan.period ? <span>{plan.period}</span> : null}
                </p>
                <ul>
                  {plan.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                {plan.href.startsWith('mailto:') ? (
                  <a
                    href={plan.href}
                    className={plan.popular ? styles.btnPrimary : styles.btnSecondary}
                  >
                    {plan.cta}
                  </a>
                ) : (
                  <Link
                    href={plan.href}
                    className={plan.popular ? styles.btnPrimary : styles.btnSecondary}
                  >
                    {plan.cta}
                  </Link>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="faq-heading">
          <div className={styles.sectionHead}>
            <p className={styles.eyebrow}>FAQ</p>
            <h2 id="faq-heading">Common questions</h2>
            <p className={styles.sectionSub}>Integrations, setup, security, and docs.</p>
          </div>
          <div className={styles.faqList}>
            {FAQ.map((item, i) => {
              const open = openFaq === i;
              return (
                <div key={item.q} className={styles.faqItem}>
                  <button
                    type="button"
                    className={styles.faqBtn}
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                  >
                    {item.q}
                    <span aria-hidden>{open ? '−' : '+'}</span>
                  </button>
                  {open ? <p className={styles.faqAnswer}>{item.a}</p> : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className={styles.compliance} aria-label="Compliance posture">
          {COMPLIANCE.map((item) => (
            <span key={item}>{item}</span>
          ))}
        </section>

        <section className={styles.finalCta} aria-labelledby="final-cta">
          <h2 id="final-cta">Launch faster. See how.</h2>
          <p>Open Chatbox now, or book a working session with our enterprise team.</p>
          <div className={styles.heroCtas}>
            <Link href="/workspace/chat/" className={styles.btnOnPurple}>
              Open Chatbox
            </Link>
            <a href={DEMO_MAILTO} className={styles.btnGhostOnPurple}>
              Book enterprise demo
            </a>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <BrandLogoLink />
          <p className={styles.footerTag}>Enterprise AI Operating System</p>
        </div>
        <div className={styles.footerGrid}>
          {FOOTER_COLUMNS.slice(0, 5).map((column) => (
            <div key={column.title} className={styles.footerCol}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.slice(0, 6).map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href}>{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} AI-Pass</span>
          <Link href="/docs/">Documentation</Link>
        </div>
      </footer>
    </div>
  );
}
