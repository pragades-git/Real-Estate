import React, { useEffect, useRef, useState } from 'react';

const DURATION_MS = 2200;

// Quartic ease-out for smooth decelerating momentum
function easeOutQuart(t) {
  return 1 - Math.pow(1 - t, 4);
}

export default function StatisticsSection() {
  const sectionRef = useRef(null);
  const hasAnimatedRef = useRef(false);

  const [counters, setCounters] = useState(() => {
    // If user prefers reduced motion, initialize directly to final values
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return {
        revenue: '$20B+',
        clients: '2.5K+',
        projects: '2.7K+'
      };
    }
    return {
      revenue: '$0',
      clients: '0',
      projects: '0'
    };
  });

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setCounters({
        revenue: '$20B+',
        clients: '2.5K+',
        projects: '2.7K+'
      });
      setIsVisible(true);
      return;
    }

    let animationFrameId = null;

    const startCounterAnimation = () => {
      if (hasAnimatedRef.current) return;
      hasAnimatedRef.current = true;
      setIsVisible(true);

      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, Math.max(0, elapsed / DURATION_MS));
        const eased = easeOutQuart(progress);

        // 1. Revenue: $0 -> $20B+
        const revenueVal = Math.round(eased * 20);
        const revenueDisplay = progress === 0 ? '$0' : (progress >= 1 ? '$20B+' : `$${revenueVal}B+`);

        // 2. Happy Clients: 0 -> 2.5K+
        const clientsVal = eased * 2.5;
        const clientsDisplay = progress === 0 ? '0' : (progress >= 1 ? '2.5K+' : `${clientsVal.toFixed(1)}K+`);

        // 3. Projects Completed: 0 -> 2.7K+
        const projectsVal = eased * 2.7;
        const projectsDisplay = progress === 0 ? '0' : (progress >= 1 ? '2.7K+' : `${projectsVal.toFixed(1)}K+`);

        setCounters({
          revenue: revenueDisplay,
          clients: clientsDisplay,
          projects: projectsDisplay
        });

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(tick);
        }
      };

      animationFrameId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimatedRef.current) {
            startCounterAnimation();
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      observer.disconnect();
    };
  }, []);

  return (
    <section
      className={`stats-section ${isVisible ? 'stats-visible' : ''}`}
      id="difference"
      ref={sectionRef}
      aria-label="The Estaté Difference — Performance Statistics"
    >
      <div className="stats-container">
        {/* Editorial Section Header */}
        <div className="stats-header">
          <div className="stats-eyebrow-wrap">
            <span className="stats-eyebrow">THE ESTATÉ DIFFERENCE</span>
          </div>
          <h2 className="stats-heading">A LEGACY BUILT ON EXCELLENCE.</h2>
          <p className="stats-description">
            A measure of our reach, relationships and remarkable achievements.
          </p>
        </div>

        {/* Three Statistics in Horizontal Layout */}
        <div className="stats-grid" role="region" aria-label="Key Achievements">
          {/* Statistic 1: Revenue */}
          <div className="stat-column">
            <div className="stat-number-wrapper">
              <span className="stat-number" aria-label="20 Billion Dollars Plus Revenue">
                {counters.revenue}
              </span>
            </div>
            <span className="stat-label">REVENUE</span>
          </div>

          {/* Architectural Thin Divider 1 */}
          <div className="stat-divider" aria-hidden="true"></div>

          {/* Statistic 2: Happy Clients */}
          <div className="stat-column">
            <div className="stat-number-wrapper">
              <span className="stat-number" aria-label="2.5 Thousand Plus Happy Clients">
                {counters.clients}
              </span>
            </div>
            <span className="stat-label">HAPPY CLIENTS</span>
          </div>

          {/* Architectural Thin Divider 2 */}
          <div className="stat-divider" aria-hidden="true"></div>

          {/* Statistic 3: Projects Completed */}
          <div className="stat-column">
            <div className="stat-number-wrapper">
              <span className="stat-number" aria-label="2.7 Thousand Plus Projects Completed">
                {counters.projects}
              </span>
            </div>
            <span className="stat-label">PROJECTS COMPLETED</span>
          </div>
        </div>
      </div>
    </section>
  );
}
