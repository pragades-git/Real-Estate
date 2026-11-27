import React, { useEffect, useRef, useState } from 'react';

/**
 * Helper component that splits text into natural words and renders each word
 * with an individual staggered transition delay for an editorial left-to-right reveal.
 */
function RevealText({ text, startDelay = 0, staggerMs = 35, className = '' }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, index) => {
        const delay = startDelay + index * staggerMs;
        return (
          <React.Fragment key={index}>
            <span
              className={`editorial-reveal-word ${className}`}
              style={{ transitionDelay: `${delay}ms` }}
            >
              {word}
            </span>
            {index < words.length - 1 ? ' ' : ''}
          </React.Fragment>
        );
      })}
    </>
  );
}

/**
 * ESTATÉ — About Us Section (Section 02)
 * 
 * Luxury Editorial Monograph Style:
 * - Asymmetric two-column layout on desktop
 * - Stacked responsive editorial layout on mobile
 * - Deep Espresso background (#191916) with Muted Bronze (#B5A58D) and Soft Stone (#DDD7CC) typography
 * - Progressive left-to-right editorial word reveal animation
 * - High-quality architectural interior photograph
 * - Thin muted-bronze decorative line
 */
export default function AboutSection() {
  const sectionRef = useRef(null);
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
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
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`about-editorial-section ${isRevealed ? 'is-revealed' : ''}`}
      id="about"
      ref={sectionRef}
      aria-label="About Us — The Estaté Story"
    >
      <div className="about-container">
        <div className="about-grid">
          {/* Left Column: Editorial Narrative with Left-to-Right Word Reveal */}
          <div className="about-content-column">
            <div className="about-eyebrow-wrap">
              <span className="about-eyebrow">
                <RevealText
                  text="02 — THE ESTATÉ STORY"
                  startDelay={0}
                  staggerMs={35}
                />
              </span>
            </div>

            <h2 className="about-heading">
              <RevealText
                text="A DIFFERENT PERSPECTIVE ON EXCEPTIONAL LIVING."
                startDelay={180}
                staggerMs={40}
              />
            </h2>

            <div className="about-accent-line" aria-hidden="true" />

            <p className="about-description">
              <RevealText
                text="At ESTATÉ, we believe a residence is more than an address. It is an expression of individuality, architecture and the life you choose to create. We bring a considered perspective to discovering exceptional places to call home."
                startDelay={460}
                staggerMs={20}
              />
            </p>

            <div className="about-cta-wrap">
              <a
                href="#contact"
                className="about-cta-link"
                aria-label="Discover our approach to exceptional real estate"
              >
                <span className="cta-link-text">
                  <RevealText
                    text="DISCOVER OUR APPROACH"
                    startDelay={1220}
                    staggerMs={45}
                  />
                </span>
                <span
                  className="cta-link-arrow editorial-reveal-word"
                  style={{ transitionDelay: '1360ms' }}
                  aria-hidden="true"
                >
                  ↗
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Architectural Photography */}
          <div className="about-media-column">
            <div className="about-image-wrapper">
              <div className="about-image-frame">
                <img
                  src="/assets/images/about-editorial.jpg"
                  alt="ESTATÉ architectural interior — Contemporary travertine pavilion with tranquil water reflecting pool"
                  className="about-image"
                  loading="lazy"
                />
                <div className="about-image-overlay" aria-hidden="true" />
              </div>
              <div className="about-image-accent-border" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
