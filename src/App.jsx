import React, { useEffect } from 'react';
import BrandReveal from './components/BrandReveal.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import StatisticsSection from './components/StatisticsSection.jsx';
import AboutSection from './components/AboutSection.jsx';
import CuratedPortfolio from './components/CuratedPortfolio.jsx';
import GoogleReviews from './components/GoogleReviews.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('scroll')) {
      const scrollPos = parseInt(params.get('scroll'), 10);
      if (!isNaN(scrollPos)) {
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, scrollPos);
        window.dispatchEvent(new Event('scroll'));
      }
    }
  }, []);

  return (
    <div className="estate-app">
      <BrandReveal />
      <Navbar />
      <main id="home">
        <Hero />
        <StatisticsSection />
        <AboutSection />
        <CuratedPortfolio />
        <GoogleReviews />
      </main>
      <Footer />
    </div>
  );
}
