import React, { useEffect, useRef } from 'react';

export default function Hero() {
  const heroRef = useRef(null);
  const mediaImageRef = useRef(null);
  const heroContentRef = useRef(null);
  const exitScrimRef = useRef(null);
  const scrollCueRef = useRef(null);

  const handleCtaClick = (e) => {
    e.preventDefault();
    const targetElement = document.querySelector('#properties');
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    // Respect user's motion preferences
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      return;
    }

    let ticking = false;

    const updateScrollProgress = () => {
      const hero = heroRef.current;
      if (!hero) {
        ticking = false;
        return;
      }

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const heroH = hero.offsetHeight || window.innerHeight;

      // When scrolled well past the hero, lock exit state to avoid redundant GPU computations
      if (scrollY > heroH * 1.5) {
        if (heroContentRef.current) {
          heroContentRef.current.style.opacity = '0';
          heroContentRef.current.style.pointerEvents = 'none';
        }
        if (scrollCueRef.current) {
          scrollCueRef.current.style.opacity = '0';
        }
        ticking = false;
        return;
      }

      // Normalized scroll progress [0.0 - 1.0] through the hero section height
      const progress = Math.min(1, Math.max(0, scrollY / heroH));

      // 1. Hero background: subtle upward movement and gradual scale adjustment
      // Moving upward subtly (-50px) while gradually scaling (1.00 -> 1.055) for cinematic depth
      const bgY = (progress * -50).toFixed(2);
      const bgScale = (1.0 + progress * 0.055).toFixed(4);
      if (mediaImageRef.current) {
        mediaImageRef.current.style.transform = `translate3d(0, ${bgY}px, 0) scale3d(${bgScale}, ${bgScale}, 1)`;
      }

      // 2. Hero content: translate upward and fade out progressively
      // Starts fading smoothly as user scrolls, reaches 0 opacity by ~60% scroll
      const contentY = (progress * -75).toFixed(2);
      const fadeCutoff = 0.62;
      const contentOpacity = progress >= fadeCutoff ? 0 : Math.max(0, 1 - Math.pow(progress / fadeCutoff, 1.35));
      if (heroContentRef.current) {
        heroContentRef.current.style.transform = `translate3d(0, ${contentY}px, 0)`;
        heroContentRef.current.style.opacity = contentOpacity.toFixed(3);
        heroContentRef.current.style.pointerEvents = contentOpacity < 0.05 ? 'none' : 'auto';
      }

      // 3. Hero section: gracefully closes/dims before leaving viewport
      const exitOpacity = Math.min(0.48, Math.max(0, (progress - 0.08) * 0.75));
      if (exitScrimRef.current) {
        exitScrimRef.current.style.opacity = exitOpacity.toFixed(3);
      }

      // Scroll invitation cue fades out swiftly upon initial scroll
      const cueOpacity = Math.max(0, (1 - progress * 4.2) * 0.7);
      if (scrollCueRef.current) {
        scrollCueRef.current.style.opacity = cueOpacity.toFixed(3);
      }

      // Expose progress as CSS variable for synchronized CSS transitions
      hero.style.setProperty('--hero-exit-progress', progress.toFixed(4));

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScrollProgress);
      }
    };

    // Run on mount to initialize correct state
    updateScrollProgress();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section className="hero-section" id="home" ref={heroRef} aria-label="Hero Showcase">
      {/* Background Responsive Picture Layer */}
      <div className="hero-media-wrapper" aria-hidden="true">
        <picture className="hero-picture">
          {/* Mobile layout image (max-width: 768px) */}
          <source media="(max-width: 768px)" srcSet="/assets/images/hero-mobile.jpg" />
          {/* Desktop & large-screen layout image */}
          <source media="(min-width: 769px)" srcSet="/assets/images/hero-desktop.jpg" />
          {/* Fallback image element */}
          <img
            ref={mediaImageRef}
            src="/assets/images/hero-desktop.jpg"
            alt="Cinematic Sunset View of Modern Luxury Travertine Villa with Infinity Pool"
            className="hero-media-image"
            fetchPriority="high"
            decoding="async"
            width="1024"
            height="576"
          />
        </picture>
        {/* Subtle Localized Scrim / Vignette Gradient */}
        <div className="hero-scrim-overlay"></div>
        {/* Progressive Exit Scrim (Graceful Dimming / Closing) */}
        <div className="hero-exit-scrim" ref={exitScrimRef} aria-hidden="true"></div>
      </div>

      {/* Hero Content - Left Aligned */}
      <div className="hero-container">
        <div className="hero-content" ref={heroContentRef}>
          {/* Eyebrow */}
          <div className="hero-eyebrow-wrap">
            <span className="hero-eyebrow">EXCEPTIONAL PROPERTIES. EXTRAORDINARY LIVING.</span>
          </div>

          {/* Main Headline */}
          <h1 className="hero-title">
            <span className="title-row">
              <span className="title-phrase">NOT JUST A PLACE</span>{' '}
              <span className="title-phrase">TO LIVE.</span>
            </span>
            <span className="title-row">
              <span className="title-phrase">A WORLD TO</span>{' '}
              <span className="title-phrase">BELONG TO.</span>
            </span>
          </h1>

          {/* Supporting Description */}
          <p className="hero-description">
            Discover exceptional residences in the world's most extraordinary destinations.
          </p>

          {/* Direct Google Rating — One Single Horizontal Line */}
          <div className="google-reviews-direct" role="region" aria-label="Google rating">
            <div className="google-brand" aria-label="Google">
              <span className="g-blue">G</span>
              <span className="g-red">o</span>
              <span className="g-yellow">o</span>
              <span className="g-blue">g</span>
              <span className="g-green">l</span>
              <span className="g-red">e</span>
            </div>
            <span className="score-number">5.0</span>
            <div className="stars-group" aria-label="5 out of 5 stars">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="star-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                </svg>
              ))}
            </div>
            <span className="reviews-count">700+ Reviews</span>
          </div>

          {/* Hero CTA Button */}
          <div className="hero-cta-group">
            <a href="#properties" onClick={handleCtaClick} className="hero-cta-btn" id="heroCta">
              <span className="cta-text">DISCOVER YOUR ADDRESS</span>
              <span className="cta-arrow" aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      </div>

      {/* Scroll Invitation Indicator */}
      <div className="hero-scroll-cue" ref={scrollCueRef} aria-hidden="true">
        <span className="scroll-label">EXPLORE</span>
        <span className="scroll-bar"></span>
      </div>
    </section>
  );
}
