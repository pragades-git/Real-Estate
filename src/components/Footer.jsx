import React from 'react';

// Elegant SVG social icons styled for Maison Élégance
const SocialIcons = {
  Instagram: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  Facebook: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  ),
  YouTube: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42C1 8.14 1 11.77 1 11.77s0 3.63.46 5.35a2.78 2.78 0 0 0 1.95 1.95C5.12 19.54 12 19.54 12 19.54s6.88 0 8.59-.47a2.78 2.78 0 0 0 1.95-1.95C23 15.4 23 11.77 23 11.77s0-3.63-.46-5.35z" />
      <polygon fill="#1C1C1C" points="9.75 15.02 15.5 11.77 9.75 8.52 9.75 15.02" />
    </svg>
  ),
  X: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
};

export default function Footer() {
  const socialLinks = [
    { name: 'Instagram', Icon: SocialIcons.Instagram, href: 'https://instagram.com' },
    { name: 'Facebook', Icon: SocialIcons.Facebook, href: 'https://facebook.com' },
    { name: 'YouTube', Icon: SocialIcons.YouTube, href: 'https://youtube.com' },
    { name: 'X (Twitter)', Icon: SocialIcons.X, href: 'https://x.com' },
  ];

  const quickLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About Us', href: '#about' },
    { label: 'Services', href: '#properties' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
    { label: 'Book Appointment', href: 'https://wa.me/918122466407', isAction: true },
  ];

  return (
    <footer className="maison-footer" id="contact" role="contentinfo">
      <div className="maison-footer-container">
        {/* Main 4-Column Layout */}
        <div className="maison-footer-grid">
          
          {/* Column 1 — Brand */}
          <div className="maison-footer-col maison-col-brand">
            <a href="#home" className="maison-brand-lockup" aria-label="Maison Élégance Homepage">
              <span className="brand-title-maison">MAISON</span>
              <span className="brand-title-elegance">ÉLÉGANCE</span>
            </a>
            <p className="maison-brand-statement">
              Beauty, thoughtfully curated. Experience exceptional hair, beauty and personalised care at Maison Élégance.
            </p>
            <div className="maison-social-list" aria-label="Maison Élégance social channels">
              {socialLinks.map(({ name, Icon, href }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  className="maison-social-btn"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="maison-footer-col">
            <h3 className="maison-col-heading">Quick Links</h3>
            <ul className="maison-links-list">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    {...(link.isAction ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={`maison-nav-link ${link.isAction ? 'maison-nav-link-cta' : ''}`}
                  >
                    {link.label}
                    {link.isAction && (
                      <span className="maison-link-arrow" aria-hidden="true">&rarr;</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Contact Information */}
          <div className="maison-footer-col">
            <h3 className="maison-col-heading">Contact Information</h3>
            <div className="maison-contact-list">
              <div className="maison-contact-block">
                <span className="maison-contact-label">Phone</span>
                <a href="tel:+918122466407" className="maison-contact-val">
                  +91 8122466407
                </a>
              </div>
              <div className="maison-contact-block">
                <span className="maison-contact-label">WhatsApp</span>
                <a
                  href="https://wa.me/918122466407"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="maison-contact-val maison-val-whatsapp"
                >
                  +91 8122466407
                </a>
              </div>
              <div className="maison-contact-block">
                <span className="maison-contact-label">Email</span>
                <a href="mailto:primestudiodevelopers@gmail.com" className="maison-contact-val maison-val-email">
                  primestudiodevelopers@gmail.com
                </a>
              </div>
              <div className="maison-contact-block">
                <span className="maison-contact-label">Address</span>
                <address className="maison-address-text">
                  Premium Salon District<br />
                  Chennai, Tamil Nadu
                </address>
                <a
                  href="https://maps.google.com/?q=Premium+Salon+District+Chennai+Tamil+Nadu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="maison-directions-link"
                >
                  <span>Google Maps Directions</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Column 4 — Opening Hours */}
          <div className="maison-footer-col">
            <h3 className="maison-col-heading">Opening Hours</h3>
            <div className="maison-hours-card">
              <div className="maison-hours-item">
                <span className="maison-hours-day">Monday – Saturday</span>
                <span className="maison-hours-time">9:00 AM – 8:00 PM</span>
              </div>
              <div className="maison-hours-item">
                <span className="maison-hours-day">Sunday</span>
                <span className="maison-hours-time">10:00 AM – 6:00 PM</span>
              </div>
            </div>
            <div className="maison-hours-badge">
              <span className="maison-badge-indicator" aria-hidden="true" />
              <span className="maison-badge-text">Appointments Recommended</span>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="maison-footer-bottom">
          <p className="maison-copyright">
            &copy; 2026 Maison Élégance. All rights reserved.
          </p>
          <div className="maison-legal-links">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="maison-legal-link">
              Privacy Policy
            </a>
            <span className="maison-legal-separator" aria-hidden="true">|</span>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="maison-legal-link">
              Terms &amp; Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
