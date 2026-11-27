import React, { useState, useEffect } from 'react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Lock body scroll and listen for Escape key when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          setIsMenuOpen(false);
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = '';
        document.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const scrollToSection = (e, targetId) => {
    e.preventDefault();
    closeMenu();
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`estate-header ${isScrolled ? 'scrolled' : ''}`} id="header" role="banner">
      <nav className="nav-container" aria-label="Main Navigation">
        {/* Left: ESTATÉ Wordmark */}
        <a href="#home" onClick={(e) => scrollToSection(e, '#home')} className="brand-logo" aria-label="ESTATÉ Home">
          <span className="logo-text">ESTATÉ</span>
        </a>

        {/* Mobile Horizontal Decorative Divider */}
        <div className="nav-mobile-divider mobile-only" aria-hidden="true">
          <span className="divider-line divider-line-left"></span>
          <span className="divider-cut" aria-hidden="true"></span>
          <span className="divider-line divider-line-right"></span>
        </div>

        {/* Center: Desktop Navigation Links */}
        <ul className="nav-links desktop-only" role="menubar">
          <li role="none">
            <a href="#home" onClick={(e) => scrollToSection(e, '#home')} className="nav-link active" role="menuitem">
              Home
            </a>
          </li>
          <li role="none">
            <a href="#properties" onClick={(e) => scrollToSection(e, '#properties')} className="nav-link" role="menuitem">
              Properties
            </a>
          </li>
          <li role="none">
            <a href="#about" onClick={(e) => scrollToSection(e, '#about')} className="nav-link" role="menuitem">
              About
            </a>
          </li>
          <li role="none">
            <a href="#contact" onClick={(e) => scrollToSection(e, '#about')} className="nav-link" role="menuitem">
              Contact
            </a>
          </li>
        </ul>

        {/* Right: Desktop CTA */}
        <div className="nav-actions desktop-only">
          <a href="#properties" onClick={(e) => scrollToSection(e, '#properties')} className="nav-btn-explore">
            <span>Explore Properties</span>
          </a>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          className="mobile-menu-toggle mobile-only"
          id="menuToggle"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobileMenu"
          aria-label="Toggle navigation menu"
        >
          <span className="menu-line"></span>
          <span className="menu-line"></span>
        </button>
      </nav>

      {/* Mobile Drawer Navigation */}
      <div
        className={`mobile-drawer ${isMenuOpen ? 'open' : ''}`}
        id="mobileMenu"
        aria-hidden={!isMenuOpen}
      >
        <div className="mobile-drawer-content">
          <div className="drawer-header">
            <span className="logo-text">ESTATÉ</span>
            <button className="drawer-close" id="drawerClose" onClick={closeMenu} aria-label="Close menu">
              &times;
            </button>
          </div>
          <ul className="mobile-nav-links">
            <li>
              <a href="#home" onClick={(e) => scrollToSection(e, '#home')} className="mobile-nav-link active">
                Home
              </a>
            </li>
            <li>
              <a href="#properties" onClick={(e) => scrollToSection(e, '#properties')} className="mobile-nav-link">
                Properties
              </a>
            </li>
            <li>
              <a href="#about" onClick={(e) => scrollToSection(e, '#about')} className="mobile-nav-link">
                About
              </a>
            </li>
            <li>
              <a href="#contact" onClick={(e) => scrollToSection(e, '#about')} className="mobile-nav-link">
                Contact
              </a>
            </li>
          </ul>
          <div className="mobile-drawer-footer">
            <a href="#properties" onClick={(e) => scrollToSection(e, '#properties')} className="btn-primary-mobile">
              <span>Explore Properties</span>
              <span className="btn-arrow" aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
