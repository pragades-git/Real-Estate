import React, { useState, useEffect } from 'react';

/**
 * ESTATÉ Brand Reveal Entrance Animation
 * 
 * 5-Stage Cinematic Opening Sequence:
 * Stage 1 (0.0s - 0.3s): Deep Espresso dark opening
 * Stage 2 (0.3s - 0.8s): ESTATÉ wordmark fades in with subtle upward translation in Muted Bronze
 * Stage 3 (0.6s - 1.1s): Thin horizontal Muted Bronze line expands from centre
 * Stage 4 (0.9s - 1.4s): Tagline 'THE ART OF EXCEPTIONAL LIVING' reveals in Soft Stone
 * Stage 5 (1.5s - 2.0s): Smooth fade-out of overlay, seamlessly revealing homepage underneath
 */
export default function BrandReveal({ onComplete }) {
  const [phase, setPhase] = useState('initial'); // 'initial' | 'active' | 'exiting' | 'complete'

  useEffect(() => {
    // Respect reduced motion preferences or automated scroll test requests
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const hasScrollParam =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).has('scroll');

    if (prefersReducedMotion || hasScrollParam) {
      setPhase('complete');
      if (onComplete) onComplete();
      return;
    }

    // Lock body scroll during the 1.5s brand intro sequence to prevent accidental scroll shifts
    document.body.style.overflow = 'hidden';

    // Activate the reveal animation
    setPhase('active');

    // Stage 5: Begin smooth fade-out of the intro screen at 1.5s (duration ~0.5s)
    const exitTimer = setTimeout(() => {
      setPhase('exiting');
      // Restore normal page scroll slightly before complete for seamless responsiveness
      document.body.style.overflow = '';
    }, 1500);

    // Complete sequence at 2.0s, cleanly unmounting the overlay
    const completeTimer = setTimeout(() => {
      setPhase('complete');
      document.body.style.overflow = '';
      if (onComplete) onComplete();
    }, 2000);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
      document.body.style.overflow = '';
    };
  }, [onComplete]);

  if (phase === 'complete') {
    return null;
  }

  return (
    <aside
      className={`brand-reveal-overlay ${phase === 'exiting' ? 'fade-out' : ''}`}
      aria-label="ESTATÉ Brand Reveal"
      aria-hidden={phase === 'exiting'}
    >
      <div className="brand-reveal-content">
        {/* Stage 2: Wordmark reveal */}
        <span className="brand-reveal-wordmark">ESTATÉ</span>

        {/* Stage 3: Bronze line expansion */}
        <div className="brand-reveal-line" aria-hidden="true" />

        {/* Stage 4: Tagline reveal */}
        <p className="brand-reveal-tagline">THE ART OF EXCEPTIONAL LIVING</p>
      </div>
    </aside>
  );
}
