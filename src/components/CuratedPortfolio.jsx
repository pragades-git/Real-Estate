import React, { useEffect, useRef, useState } from 'react';

/**
 * ESTATÉ Curated Portfolio — Oversized Editorial Image Design (Option C)
 * 
 * Luxury Architecture Magazine Editorial Composition:
 * 1. Horizontal Half-Cut Background: Upper Deep Espresso (#191916) / Lower Muted Bronze (#B5A58D)
 * 2. Opening Typography: Large editorial typography, Muted Bronze headline, refined letter spacing
 * 3. Signature Property Image: Dominant vertical architectural photograph
 * 4. Overlapping Editorial Typography: 'EXCEPTIONAL BY DESIGN.' crossing the image boundary
 * 5. Unconventional Property Information: Minimalist editorial layout on bronze ground
 */
export default function CuratedPortfolio() {
  const sectionRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    // Check user motion preference
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsRevealed(true);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      className={`portfolio-editorial ${isRevealed ? 'is-revealed' : ''}`}
      id="properties"
      ref={sectionRef}
      aria-label="Curated Portfolio — The Estaté Collection"
    >
      {/* 1. Horizontal Half-Cut Background Treatment (Deep Espresso / Muted Bronze) */}
      <div className="portfolio-halfcut-bg" aria-hidden="true">
        <div className="halfcut-upper" />
        <div className="halfcut-lower" />
      </div>

      <div className="portfolio-editorial-container">
        {/* 2. OPENING TYPOGRAPHY */}
        <header className="portfolio-editorial-header">
          <div className="editorial-eyebrow-wrap">
            <span className="editorial-eyebrow">03 — THE ESTATÉ COLLECTION</span>
          </div>

          <h2 className="editorial-headline">
            <span className="headline-row">NOT EVERY ADDRESS</span>
            <span className="headline-row">BECOMES A LEGACY.</span>
          </h2>

          <p className="editorial-subtext">
            Exceptional residences. Selected beyond the ordinary.
          </p>
        </header>

        {/* 3. SIGNATURE PROPERTY IMAGE COMPOSITION — OPTION C */}
        <div className="signature-showcase">
          {/* Main Visual Composition Area */}
          <div className="signature-media-wrap">
            {/* The Oversized Architectural Photograph Frame */}
            <div className="signature-image-frame">
              <img
                src="/assets/images/portfolio-signature.jpg"
                alt="The Modern Sanctuary — Contemporary architectural luxury residence"
                className="signature-image"
                loading="lazy"
              />
              <div className="signature-image-scrim" aria-hidden="true" />
            </div>
          </div>

          {/* 4. UNCONVENTIONAL PROPERTY INFORMATION */}
          <aside className="signature-info-panel" aria-label="Featured Residence Details">
            <div className="info-meta-bar">
              <span className="info-category">01 / PRIVATE RESIDENCE</span>
              <span className="info-divider" aria-hidden="true">•</span>
              <span className="info-location">CÔTE D’AZUR, FRANCE</span>
            </div>

            <h3 className="info-property-name">THE MODERN SANCTUARY</h3>

            <p className="info-property-desc">
              Contemporary architecture. Timeless surroundings.
            </p>

            <a
              href="#contact"
              className="info-discovery-link"
              aria-label="Discover The Modern Sanctuary residence"
            >
              <span className="link-text">DISCOVER RESIDENCE</span>
              <span className="link-arrow" aria-hidden="true">↗</span>
            </a>
          </aside>
        </div>
      </div>
    </section>
  );
}
