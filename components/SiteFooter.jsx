import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <img className="footer-logo" src="/images/logo-united-auto-lease.png" alt="United Auto Lease" />
          <p>Your trusted partner for transparent, hassle-free auto leasing since 2008.</p>
          <div className="social-row">
            <a href="https://www.instagram.com/unitedautolease/" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://www.facebook.com/profile.php?id=61565802159612" target="_blank" rel="noreferrer">Facebook</a>
          </div>
        </div>
        <div>
          <h3>Explore</h3>
          <Link href="/leasing-deals">Browse inventory</Link>
          <Link href="/personal-application">Credit application</Link>
          <Link href="/faq">FAQ</Link>
        </div>
        <div>
          <h3>Get help</h3>
          <Link href="/end-lease">End your current lease</Link>
          <a href="tel:3057245534">(305) 724-5534</a>
          <a href="mailto:sales@unitedautolease.com">sales@unitedautolease.com</a>
        </div>
        <div>
          <h3>Visit us</h3>
          <p>1835 East Hallandale Beach Blvd<br />Hallandale Beach, FL 33009</p>
          <p className="footer-note">Free home delivery available.</p>
        </div>
      </div>
      <div className="shell footer-bottom">© 2026 United Auto Lease. All rights reserved.</div>
    </footer>
  );
}
