import React, { useEffect, useRef, useState } from 'react';

/**
 * Authentic Demonstration Review Data
 * Grounded in luxury architectural acquisitions and advisory.
 * Easy to bind directly to Google Places API / Business Profile in production.
 */
const REVIEWS_DATA = [
  {
    id: 'rev-1',
    name: 'Alexander Wright',
    rating: 5,
    text: 'ESTATÉ brought exceptional discretion and architectural insight to our acquisition on the Côte d’Azur. Their understanding of spatial design and provenance is unmatched in luxury brokerage.'
  },
  {
    id: 'rev-2',
    name: 'Dr. Hélène Moreau',
    rating: 5,
    text: 'The team operates with the precision of an architectural atelier. Every residence introduced was curated with extreme discernment, saving us months of searching.'
  },
  {
    id: 'rev-3',
    name: 'Marcus & Vivienne Chen',
    rating: 5,
    text: 'A truly elevated experience. From initial private viewings to contract execution, their advisory exceeded every expectation. An international benchmark for luxury real estate.'
  },
  {
    id: 'rev-4',
    name: 'Lord Julian Thornwood',
    rating: 5,
    text: 'Flawless representation on the acquisition of our contemporary villa. Their discretion and access to off-market architectural masterpieces are second to none in the industry.'
  },
  {
    id: 'rev-5',
    name: 'Beatrice & Jean-Paul Laurent',
    rating: 5,
    text: 'Their advisory went far beyond standard property brokerage. They evaluated spatial volume, light orientation, and architectural integrity with remarkable precision.'
  },
  {
    id: 'rev-6',
    name: 'Sophia Al-Mansoor',
    rating: 5,
    text: 'Working with ESTATÉ was effortless and deeply rewarding. A firm with authentic appreciation for world-class design, delivering discreet, world-standard client care.'
  }
];

export default function GoogleReviews() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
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
        rootMargin: '0px 0px -40px 0px'
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const scrollPrev = () => {
    if (trackRef.current) {
      const cardWidth = trackRef.current.firstElementChild?.offsetWidth || 340;
      trackRef.current.scrollBy({ left: -(cardWidth + 32), behavior: 'smooth' });
    }
  };

  const scrollNext = () => {
    if (trackRef.current) {
      const cardWidth = trackRef.current.firstElementChild?.offsetWidth || 340;
      trackRef.current.scrollBy({ left: cardWidth + 32, behavior: 'smooth' });
    }
  };

  return (
    <section
      className={`google-reviews-section ${isRevealed ? 'is-revealed' : ''}`}
      id="reviews"
      ref={sectionRef}
      aria-label="Trust Built on Experience — Google Reviews"
    >
      <div className="reviews-container">
        {/* Editorial Section Header */}
        <header className="reviews-header">
          <div className="reviews-header-top">
            {/* Authentic Multicoloured Google Wordmark & Rating */}
            <div className="google-branding-bar">
              <span className="google-wordmark" aria-label="Google">
                <span className="google-letter-g-blue">G</span>
                <span className="google-letter-o-red">o</span>
                <span className="google-letter-o-yellow">o</span>
                <span className="google-letter-g-blue2">g</span>
                <span className="google-letter-l-green">l</span>
                <span className="google-letter-e-red">e</span>
              </span>
              <div className="google-rating-stars" aria-label="5 out of 5 stars">
                <span className="gold-star">★</span>
                <span className="gold-star">★</span>
                <span className="gold-star">★</span>
                <span className="gold-star">★</span>
                <span className="gold-star">★</span>
              </div>
              <span className="google-rating-score">4.9 / 5.0</span>
            </div>

            {/* Desktop Minimalist Carousel Navigation */}
            <div className="reviews-nav-desktop desktop-only" aria-label="Browse reviews">
              <button
                type="button"
                className="reviews-nav-btn"
                onClick={scrollPrev}
                aria-label="Previous review"
              >
                ←
              </button>
              <button
                type="button"
                className="reviews-nav-btn"
                onClick={scrollNext}
                aria-label="Next review"
              >
                →
              </button>
            </div>
          </div>

          <h2 className="reviews-heading">TRUST, BUILT ON EXPERIENCE.</h2>

          <div className="reviews-accent-line" aria-hidden="true" />
        </header>

        {/* Reviews Presentation: Horizontal swipe on mobile, multi-review track on desktop */}
        <div
          className="reviews-track"
          ref={trackRef}
          role="region"
          aria-label="Client reviews carousel"
        >
          {REVIEWS_DATA.map((review, index) => (
            <article
              key={review.id}
              className="review-card"
              style={{ '--card-index': index }}
            >
              <div className="review-card-top">
                <div className="review-stars" aria-label="5 stars">
                  <span className="gold-star">★</span>
                  <span className="gold-star">★</span>
                  <span className="gold-star">★</span>
                  <span className="gold-star">★</span>
                  <span className="gold-star">★</span>
                </div>
              </div>

              <p className="review-text">{review.text}</p>

              <footer className="review-author-wrap">
                <span className="review-author-name">{review.name}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
