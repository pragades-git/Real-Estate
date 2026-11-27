# ESTATÉ — Luxury Real Estate (React + Vite)

A bespoke, production-ready cinematic hero section for **ESTATÉ**, engineered using **React + Vite + JavaScript** according to international architectural luxury standards, high-end editorial typography, and precision responsive behavior.

---

## 1. Quick Start

To run the development server locally:

```powershell
npm install
npm run dev
```

To build for production:

```powershell
npm run build
npm run preview
```

---

## 2. Project Architecture

```text
Real estate/
├── public/
│   └── assets/
│       └── images/
│           ├── hero-desktop.jpg       # High-res desktop architectural villa hero (16:9)
│           └── hero-mobile.jpg        # High-res mobile portrait villa hero (9:16)
├── src/
│   ├── components/
│   │   ├── Navbar.jsx                 # Floating luxury header, scroll blur & mobile drawer
│   │   ├── Hero.jsx                   # Cinematic responsive hero with localized scrim & Google Reviews
│   │   ├── CuratedPortfolio.jsx       # Architectural sanctuary showcase cards
│   │   └── Footer.jsx                 # Editorial brand footer & disclaimer
│   ├── App.jsx                        # Main application layout
│   ├── main.jsx                       # React entry point
│   └── styles.css                     # ESTATÉ luxury design system & responsive styling
├── index.html                         # Vite HTML template with Google Fonts & preload links
├── package.json                       # Scripts (dev, build, preview) and dependencies
└── vite.config.js                     # Vite React configuration
```

---

## 3. Technology & Component Specifications

- **Framework:** React 18 + Vite 5 (Pure JavaScript, JSX).
- **Styling:** Vanilla CSS (`src/styles.css`) strictly preserving the bespoke luxury design system.
- **State Management & Interactions:**
  - `Navbar.jsx`: Scroll detection (`isScrolled`), mobile drawer toggle (`isMenuOpen`), body scroll lock on drawer activation, and keyboard Escape listener.
  - `Hero.jsx`: Smooth scroll anchoring for `DISCOVER YOUR ADDRESS →`, responsive `<picture>` component, and Google Reviews trust lockup.

---

## 4. Brand Color Palette

| Token | Hex Value | Role |
| :--- | :--- | :--- |
| **Warm Ivory** | `#F3F0E8` | Headings, primary CTA background, logo |
| **Espresso** | `#191916` | Background foundation, CTA text |
| **Muted Bronze** | `#B5A58D` | Eyebrow accents, hover states, sub-labels |
| **Stone** | `#DDD7CC` | Supporting body typography, borders, dividers |
| **White** | `#FFFFFF` | CTA hover state, pristine highlights |

---

## 5. Google Reviews Trust Lockup (Direct Background Overlay)

- **Container-less Architecture:** Direct placement over the background image (zero card, zero pill, zero glassmorphism box, zero borders, zero vertical divider lines).
- **Format:** `Google   5.0   ★★★★★   700+ Reviews` (all on **one single horizontal line** with `flex-wrap: nowrap`).
- **Components:**
  1. **Google** original multicolour lettering (<span style="color:#4285F4">G</span><span style="color:#EA4335">o</span><span style="color:#FBBC05">o</span><span style="color:#4285F4">g</span><span style="color:#34A853">l</span><span style="color:#EA4335">e</span>).
  2. **5.0** rating value in Warm Ivory `#F3F0E8`.
  3. **★★★★★** five golden yellow stars (`#E5A93C`).
  4. **700+ Reviews** count in Stone `#DDD7CC`.

---

## 6. Mobile Hero Refinements & Quality Control

- **Bottom-Anchored Hero CTA (Mobile Only):** The `DISCOVER YOUR ADDRESS →` button is positioned at the bottom of the full-screen hero using a flex-column layout with `margin-top: auto`. It sits comfortably `48–64px` above the bottom edge (`max(clamp(48px, 6vh, 64px), calc(48px + env(safe-area-inset-bottom, 0px)))`), aligned with the left edge of the hero content.
- **Mobile Content Flow:**
  `Navbar → Eyebrow → Headline → Description → Google rating → Flexible empty space → CTA at bottom`.
- **Single Horizontal Line Google Rating:** Positioned directly below the description with `flex-wrap: nowrap !important;` and calibrated font/gap sizes ensuring it never breaks into a second line on 430px, 390px, or 360px viewports.
- **Navbar Architectural Divider:** A 1px `#B5A58D` line extending horizontally from the ESTATÉ logo to the hamburger icon with a subtle half-cut center notch, maintaining alignment on the logo's horizontal axis.
- **Headline Orphan Prevention:** Wrapped into structural phrase spans (`NOT JUST A PLACE` + `TO LIVE.` / `A WORLD TO` + `BELONG TO.`), preventing isolated words such as `LIVE.` or `TO.` on narrow viewports.
- **Eyebrow Readability:** Set to Warm Ivory `#F3F0E8` with a subtle drop shadow and bronze line indicator for clear contrast against the sky.
- **Mobile Image Framing:** Set to `object-position: 68% center;` with a localized left-side scrim, keeping the cantilevered villa, interior illumination, and infinity pool reflections luminous.
- **Desktop Layout Intact:** Desktop retains its centered content lockup with the CTA directly beneath the reviews indicator.
- **Tested Breakpoints:** 1440px (Desktop), 1024px (Laptop), 768px (Tablet), 430px (Large Mobile), 390px (Standard Mobile), and 360px (Small Mobile).

---

## 7. Cinematic Scroll Transition (Hero Exit & Underneath Reveal)

An ultra-luxury, high-performance scroll transition engineered according to international architectural standards:

1. **Parallax Background Shift & Subtle Zoom:**
   - As the visitor initiates scroll, the hero villa image glides upward with subtle multiplane parallax (`translate3d(0, -50px, 0)`) while gracefully expanding by 5.5% (`scale3d(1.055, 1.055, 1)`).
   - Anchored from `center center` to preserve travertine reflections and pool clarity without edge clipping.
2. **Progressive Hero Content Dissolve:**
   - The hero eyebrow, editorial typography, description, Google Reviews lockup, and CTA button float upward (`translate3d(0, -75px, 0)`) while smoothly dissolving via a cubic opacity curve (`opacity: 1 -> 0` by ~60% scroll).
   - Prevents awkward text collision with incoming content and disables pointer events when invisible.
3. **Graceful Hero Exit Veil:**
   - A localized dark espresso overlay (`.hero-exit-scrim`) softly dims the villa background (`opacity: 0 -> 0.48`), creating an editorial theatrical closure.
4. **Curated Portfolio Underneath Reveal:**
   - The next section (`#properties` / `.curated-preview`) reveals smoothly from underneath, elevated with an atmospheric luxury ambient shadow (`box-shadow: 0 -30px 80px rgba(0, 0, 0, 0.75)`).
   - Its header and cards gracefully glide into place with luxury easing (`cubic-bezier(0.16, 1, 0.3, 1)`).
5. **Fluid, Unhijacked Scrolling:**
   - 100% native momentum scrolling preserved; zero wheel hijacking, zero artificial scroll snapping, zero layout jumps.
   - 120 FPS hardware-accelerated transforms (`translate3d`, `scale3d`, `opacity`) running via a passive `requestAnimationFrame` loop.
   - Full support for `prefers-reduced-motion: reduce` and native CSS `@supports (animation-timeline: scroll())`.

---

## 8. Luxury Statistics & Animated Counter Section (`StatisticsSection.jsx`)

An editorial achievement showcase positioned immediately after the hero section:

- **Section Hierarchy:**
  - **Eyebrow:** `THE ESTATÉ DIFFERENCE` in Muted Bronze `#B5A58D` with architectural line accent.
  - **Heading:** `A LEGACY BUILT ON EXCELLENCE.` in editorial Cormorant Garamond serif, Espresso `#191916`.
  - **Supporting Description:** `A measure of our reach, relationships and remarkable achievements.` in Plus Jakarta Sans.
- **Three Core Statistics:**
  1. `$20B+` — `REVENUE` (animating `$0` → `$20B+`)
  2. `2.5K+` — `HAPPY CLIENTS` (animating `0` → `2.5K+`)
  3. `2.7K+` — `PROJECTS COMPLETED` (animating `0` → `2.7K+`)
- **Simultaneous Counter Animation:**
  - Triggered via `IntersectionObserver` when entering viewport (executes once per page visit).
  - Duration: 2.2 seconds with a smooth quartic ease-out deceleration (`easeOutQuart`).
  - Strict compliance with `prefers-reduced-motion: reduce` (renders target values immediately).
- **Architectural Editorial Aesthetic:**
  - Set on Warm Ivory `#F3F0E8` background creating a refined contrast band between the dark cinematic hero and curated portfolio.
  - Large serif numerical typography (`clamp(2.8rem, 5.2vw, 5.25rem)` on desktop) with thin Stone `#DDD7CC` vertical dividers.
  - No card boxes, no shadows, no icons — pure architectural typography.
  - **Mobile Responsive Layout:** Maintains all three statistics in a single row across 430px, 390px, and 360px viewports with calibrated font sizes and zero text overflow.


#   R e a l - E s t a t e  
 