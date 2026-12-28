'use client';

import Link from 'next/link';
import { useState } from 'react';

const applicationLinks = [
  ['Personal application', '/personal-application'],
  ['Business application', '/business-application'],
  ['Joint application', '/joint-application']
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="brand" href="/" onClick={close} aria-label="United Auto Lease home">
          <img src="/images/logo-united-auto-lease.png" alt="United Auto Lease" />
        </Link>
        <button className="menu-toggle" type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="site-navigation">
          <span>{open ? 'Close' : 'Menu'}</span>
          <i aria-hidden="true">{open ? '×' : '☰'}</i>
        </button>
        <nav id="site-navigation" className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
          <Link href="/leasing-deals" onClick={close}>Browse inventory</Link>
          <details className="nav-details">
            <summary>Credit application <span aria-hidden="true">⌄</span></summary>
            <div className="nav-dropdown">
              {applicationLinks.map(([label, href]) => <Link key={href} href={href} onClick={close}>{label}</Link>)}
            </div>
          </details>
          <Link href="/end-lease" onClick={close}>End my current lease</Link>
          <Link className="nav-call" href="tel:3057245534" onClick={close}>Call (305) 724-5534</Link>
        </nav>
      </div>
    </header>
  );
}
