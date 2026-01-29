# Web Designer Patterns

## Anti-Slop Component Library

This document contains production-ready patterns that embody the Web Designer's design philosophy.

---

## 1. Hero Sections

### Editorial Hero (Asymmetric Split)

```html
<section class="editorial-hero">
  <div class="editorial-hero__content">
    <span class="editorial-hero__label">Featured Work</span>
    <h1 class="editorial-hero__title">
      Crafting Digital<br>
      Experiences That&nbsp;Resonate
    </h1>
    <p class="editorial-hero__subtitle">
      We partner with ambitious brands to create
      unforgettable digital moments.
    </p>
    <a href="#work" class="editorial-hero__cta">
      <span>View Our Work</span>
      <svg aria-hidden="true" width="24" height="24">
        <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" stroke-width="2" fill="none"/>
      </svg>
    </a>
  </div>
  <figure class="editorial-hero__media">
    <div class="editorial-hero__image-wrapper">
      <img
        src="https://source.unsplash.com/1200x1600/?architecture,minimal"
        alt="Featured project showcase"
        loading="eager"
      >
    </div>
    <figcaption class="editorial-hero__caption">
      Flagship Store — Tokyo, 2024
    </figcaption>
  </figure>
</section>

<style>
.editorial-hero {
  --gap: clamp(2rem, 8vw, 8rem);

  display: grid;
  grid-template-columns: 1fr 1.3fr;
  gap: var(--gap);
  min-height: 100vh;
  padding: clamp(2rem, 5vw, 4rem);
  background: var(--white-bone);
  position: relative;
}

/* Noise texture */
.editorial-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise' x='0' y='0'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E");
  opacity: 0.02;
  pointer-events: none;
}

.editorial-hero__content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-right: var(--gap);
}

.editorial-hero__label {
  font-family: var(--font-mono);
  font-size: clamp(0.625rem, 0.8vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.2em;
  color: var(--black-graphite);
  opacity: 0.5;
}

.editorial-hero__title {
  font-family: var(--font-serif);
  font-size: clamp(2.5rem, 5.5vw, 5rem);
  font-weight: 300;
  line-height: 0.92;
  letter-spacing: -0.035em;
  color: var(--black-ink);
  margin-top: clamp(1rem, 2vw, 1.5rem);
}

.editorial-hero__subtitle {
  font-size: clamp(1rem, 1.3vw, 1.25rem);
  line-height: 1.65;
  color: var(--black-graphite);
  max-width: 38ch;
  margin-top: clamp(1.5rem, 3vw, 2.5rem);
}

.editorial-hero__cta {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: clamp(2rem, 4vw, 3rem);
  font-size: clamp(0.875rem, 1vw, 1rem);
  font-weight: 500;
  color: var(--black-ink);
  text-decoration: none;
  transition: gap 300ms var(--ease-out-expo);
}

.editorial-hero__cta:hover {
  gap: 1.25rem;
}

.editorial-hero__cta svg {
  transition: transform 300ms var(--ease-out-expo);
}

.editorial-hero__cta:hover svg {
  transform: translateX(4px);
}

.editorial-hero__media {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.editorial-hero__image-wrapper {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
}

.editorial-hero__image-wrapper img {
  width: 100%;
  height: auto;
  display: block;
  transition: transform 800ms var(--ease-out-expo);
}

.editorial-hero:hover .editorial-hero__image-wrapper img {
  transform: scale(1.02);
}

.editorial-hero__caption {
  font-family: var(--font-mono);
  font-size: clamp(0.625rem, 0.7vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--black-graphite);
  opacity: 0.4;
  margin-top: 1rem;
  text-align: right;
}

/* Responsive */
@media (max-width: 1024px) {
  .editorial-hero {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    min-height: auto;
    padding-top: clamp(6rem, 15vh, 10rem);
  }

  .editorial-hero__content {
    padding-right: 0;
  }

  .editorial-hero__media {
    order: -1;
    margin-bottom: 2rem;
  }
}
</style>
```

### Immersive Hero (Full Bleed)

```html
<section class="immersive-hero">
  <div class="immersive-hero__background">
    <video autoplay muted loop playsinline>
      <source src="hero-video.mp4" type="video/mp4">
    </video>
    <div class="immersive-hero__overlay"></div>
  </div>

  <div class="immersive-hero__content">
    <h1 class="immersive-hero__title">
      <span class="immersive-hero__title-line">We Build</span>
      <span class="immersive-hero__title-line">Tomorrow's</span>
      <span class="immersive-hero__title-line">Interfaces</span>
    </h1>
    <div class="immersive-hero__meta">
      <span>Digital Studio — Est. 2015</span>
      <span class="immersive-hero__scroll-hint">
        <span>Scroll</span>
        <span class="immersive-hero__scroll-line"></span>
      </span>
    </div>
  </div>
</section>

<style>
.immersive-hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.immersive-hero__background {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.immersive-hero__background video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.immersive-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    var(--black-void) 0%,
    rgba(10, 10, 10, 0.4) 50%,
    transparent 100%
  );
}

.immersive-hero__content {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: clamp(2rem, 5vw, 4rem);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.immersive-hero__title {
  display: flex;
  flex-direction: column;
}

.immersive-hero__title-line {
  font-family: var(--font-sans);
  font-size: clamp(3rem, 10vw, 10rem);
  font-weight: 600;
  line-height: 0.85;
  letter-spacing: -0.04em;
  color: var(--white-bone);
  display: block;
}

.immersive-hero__title-line:nth-child(2) {
  margin-left: 5vw;
}

.immersive-hero__title-line:nth-child(3) {
  margin-left: 10vw;
}

.immersive-hero__meta {
  font-family: var(--font-mono);
  font-size: clamp(0.625rem, 0.8vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--white-bone);
  opacity: 0.6;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2rem;
}

.immersive-hero__scroll-hint {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.immersive-hero__scroll-line {
  width: 60px;
  height: 1px;
  background: currentColor;
  position: relative;
  overflow: hidden;
}

.immersive-hero__scroll-line::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: var(--white-bone);
  animation: scroll-line 2s ease-in-out infinite;
}

@keyframes scroll-line {
  0% { transform: translateX(-100%); }
  50% { transform: translateX(0); }
  100% { transform: translateX(100%); }
}
</style>
```

---

## 2. Navigation Patterns

### Minimal Nav (Floating)

```html
<header class="nav-floating">
  <a href="/" class="nav-floating__logo">
    <span>Studio</span>
  </a>

  <nav class="nav-floating__menu" aria-label="Main navigation">
    <a href="/work" class="nav-floating__link">Work</a>
    <a href="/about" class="nav-floating__link">About</a>
    <a href="/journal" class="nav-floating__link">Journal</a>
    <a href="/contact" class="nav-floating__link nav-floating__link--cta">
      Let's Talk
    </a>
  </nav>

  <button class="nav-floating__toggle" aria-label="Toggle menu" aria-expanded="false">
    <span></span>
    <span></span>
  </button>
</header>

<style>
.nav-floating {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: clamp(1rem, 2vw, 1.5rem) clamp(1.5rem, 4vw, 3rem);
  mix-blend-mode: difference;
}

.nav-floating__logo {
  font-size: clamp(1rem, 1.2vw, 1.125rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--white-bone);
  text-decoration: none;
}

.nav-floating__menu {
  display: flex;
  align-items: center;
  gap: clamp(1.5rem, 3vw, 3rem);
}

.nav-floating__link {
  font-size: clamp(0.75rem, 0.9vw, 0.875rem);
  font-weight: 500;
  color: var(--white-bone);
  text-decoration: none;
  position: relative;
}

.nav-floating__link::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 1px;
  background: currentColor;
  transition: width 300ms var(--ease-out-expo);
}

.nav-floating__link:hover::after {
  width: 100%;
}

.nav-floating__link--cta {
  padding: 0.625rem 1.25rem;
  border: 1px solid currentColor;
  border-radius: 2px;
  transition:
    background 200ms var(--ease-out-expo),
    color 200ms var(--ease-out-expo);
}

.nav-floating__link--cta::after {
  display: none;
}

.nav-floating__link--cta:hover {
  background: var(--white-bone);
  color: var(--black-ink);
}

.nav-floating__toggle {
  display: none;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: none;
  border: none;
  cursor: pointer;
}

.nav-floating__toggle span {
  width: 24px;
  height: 2px;
  background: var(--white-bone);
  transition: transform 300ms var(--ease-out-expo);
}

@media (max-width: 768px) {
  .nav-floating__menu {
    display: none;
  }

  .nav-floating__toggle {
    display: flex;
  }
}
</style>
```

---

## 3. Grid Systems

### Masonry-Style Project Grid

```html
<section class="project-grid">
  <article class="project-grid__item project-grid__item--large">
    <a href="/project-1" class="project-grid__link">
      <figure class="project-grid__media">
        <img src="https://source.unsplash.com/1200x1600/?architecture" alt="">
      </figure>
      <div class="project-grid__info">
        <h3 class="project-grid__title">Brand Identity</h3>
        <span class="project-grid__category">Visual Design</span>
      </div>
    </a>
  </article>

  <article class="project-grid__item">
    <a href="/project-2" class="project-grid__link">
      <figure class="project-grid__media">
        <img src="https://source.unsplash.com/800x800/?minimal,abstract" alt="">
      </figure>
      <div class="project-grid__info">
        <h3 class="project-grid__title">Digital Platform</h3>
        <span class="project-grid__category">Web Design</span>
      </div>
    </a>
  </article>

  <article class="project-grid__item">
    <a href="/project-3" class="project-grid__link">
      <figure class="project-grid__media">
        <img src="https://source.unsplash.com/800x1000/?design,interior" alt="">
      </figure>
      <div class="project-grid__info">
        <h3 class="project-grid__title">Mobile App</h3>
        <span class="project-grid__category">Product Design</span>
      </div>
    </a>
  </article>

  <article class="project-grid__item project-grid__item--wide">
    <a href="/project-4" class="project-grid__link">
      <figure class="project-grid__media">
        <img src="https://source.unsplash.com/1600x900/?technology" alt="">
      </figure>
      <div class="project-grid__info">
        <h3 class="project-grid__title">E-Commerce Platform</h3>
        <span class="project-grid__category">Full Service</span>
      </div>
    </a>
  </article>
</section>

<style>
.project-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: clamp(1rem, 2vw, 2rem);
  padding: clamp(2rem, 5vw, 6rem);
}

.project-grid__item {
  grid-column: span 6;
}

.project-grid__item--large {
  grid-column: span 6;
  grid-row: span 2;
}

.project-grid__item--wide {
  grid-column: span 8;
}

/* Stagger offset */
.project-grid__item:nth-child(2) {
  margin-top: clamp(2rem, 8vw, 6rem);
}

.project-grid__link {
  display: block;
  text-decoration: none;
  position: relative;
}

.project-grid__media {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
}

.project-grid__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 800ms var(--ease-out-expo);
}

.project-grid__link:hover .project-grid__media img {
  transform: scale(1.05);
}

.project-grid__info {
  margin-top: clamp(0.75rem, 1.5vw, 1.25rem);
}

.project-grid__title {
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 500;
  color: var(--black-ink);
  line-height: 1.2;
}

.project-grid__category {
  display: block;
  font-size: clamp(0.75rem, 0.9vw, 0.875rem);
  color: var(--black-graphite);
  opacity: 0.6;
  margin-top: 0.25rem;
}

@media (max-width: 768px) {
  .project-grid__item,
  .project-grid__item--large,
  .project-grid__item--wide {
    grid-column: span 12;
  }

  .project-grid__item:nth-child(2) {
    margin-top: 0;
  }
}
</style>
```

---

## 4. Typography Blocks

### Pull Quote

```html
<blockquote class="pull-quote">
  <p class="pull-quote__text">
    "Design is not just what it looks like and feels like.
    Design is how it&nbsp;works."
  </p>
  <cite class="pull-quote__attribution">
    <span class="pull-quote__author">Steve Jobs</span>
    <span class="pull-quote__role">Co-founder, Apple</span>
  </cite>
</blockquote>

<style>
.pull-quote {
  position: relative;
  padding: clamp(3rem, 8vw, 6rem) 0;
  border-top: 1px solid rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.pull-quote__text {
  font-family: var(--font-serif);
  font-size: clamp(1.75rem, 4vw, 3.5rem);
  font-weight: 300;
  font-style: italic;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: var(--black-ink);
  max-width: 20ch;
}

.pull-quote__attribution {
  display: flex;
  flex-direction: column;
  margin-top: clamp(1.5rem, 3vw, 2rem);
}

.pull-quote__author {
  font-family: var(--font-sans);
  font-size: clamp(0.875rem, 1vw, 1rem);
  font-weight: 600;
  color: var(--black-ink);
  font-style: normal;
}

.pull-quote__role {
  font-family: var(--font-mono);
  font-size: clamp(0.625rem, 0.8vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--black-graphite);
  opacity: 0.6;
  margin-top: 0.25rem;
  font-style: normal;
}
</style>
```

### Stats Block

```html
<div class="stats-block">
  <div class="stats-block__item">
    <span class="stats-block__number" data-value="150">0</span>
    <span class="stats-block__unit">+</span>
    <span class="stats-block__label">Projects Delivered</span>
  </div>
  <div class="stats-block__item">
    <span class="stats-block__number" data-value="12">0</span>
    <span class="stats-block__label">Years Experience</span>
  </div>
  <div class="stats-block__item">
    <span class="stats-block__number" data-value="98">0</span>
    <span class="stats-block__unit">%</span>
    <span class="stats-block__label">Client Retention</span>
  </div>
</div>

<style>
.stats-block {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: clamp(2rem, 4vw, 4rem);
  padding: clamp(3rem, 8vw, 6rem) 0;
}

.stats-block__item {
  text-align: center;
}

.stats-block__number {
  font-family: var(--font-sans);
  font-size: clamp(3rem, 8vw, 6rem);
  font-weight: 200;
  line-height: 1;
  letter-spacing: -0.04em;
  color: var(--black-ink);
}

.stats-block__unit {
  font-family: var(--font-sans);
  font-size: clamp(1.5rem, 3vw, 2.5rem);
  font-weight: 300;
  color: var(--black-graphite);
  opacity: 0.5;
  vertical-align: super;
}

.stats-block__label {
  display: block;
  font-family: var(--font-mono);
  font-size: clamp(0.625rem, 0.8vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.15em;
  color: var(--black-graphite);
  opacity: 0.6;
  margin-top: clamp(0.5rem, 1vw, 1rem);
}

@media (max-width: 768px) {
  .stats-block {
    grid-template-columns: 1fr;
    gap: clamp(2rem, 6vw, 3rem);
  }
}
</style>
```

---

## 5. Form Elements

### Premium Input

```html
<div class="input-group">
  <input
    type="email"
    id="email"
    class="input-group__field"
    placeholder=" "
    required
  >
  <label for="email" class="input-group__label">Email Address</label>
  <div class="input-group__line"></div>
</div>

<style>
.input-group {
  position: relative;
  margin-bottom: 2rem;
}

.input-group__field {
  width: 100%;
  padding: 1.5rem 0 0.75rem;
  font-family: var(--font-sans);
  font-size: clamp(1rem, 1.2vw, 1.125rem);
  color: var(--black-ink);
  background: transparent;
  border: none;
  border-radius: 0;
  outline: none;
}

.input-group__label {
  position: absolute;
  top: 1.25rem;
  left: 0;
  font-size: clamp(1rem, 1.2vw, 1.125rem);
  color: var(--black-graphite);
  opacity: 0.5;
  pointer-events: none;
  transition:
    top 200ms var(--ease-out-expo),
    font-size 200ms var(--ease-out-expo),
    opacity 200ms var(--ease-out-expo);
}

.input-group__field:focus + .input-group__label,
.input-group__field:not(:placeholder-shown) + .input-group__label {
  top: 0;
  font-size: clamp(0.625rem, 0.8vw, 0.75rem);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  opacity: 0.4;
}

.input-group__line {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--black-graphite);
  opacity: 0.2;
}

.input-group__line::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--black-ink);
  transition: width 400ms var(--ease-out-expo);
}

.input-group__field:focus ~ .input-group__line::after {
  width: 100%;
}
</style>
```

---

## 6. Loading States

### Skeleton Loader

```html
<div class="skeleton-card">
  <div class="skeleton skeleton--image"></div>
  <div class="skeleton skeleton--title"></div>
  <div class="skeleton skeleton--text"></div>
  <div class="skeleton skeleton--text skeleton--short"></div>
</div>

<style>
.skeleton {
  background: linear-gradient(
    90deg,
    var(--black-graphite) 0%,
    rgba(38, 38, 38, 0.5) 50%,
    var(--black-graphite) 100%
  );
  background-size: 200% 100%;
  animation: skeleton-shimmer 1.5s ease-in-out infinite;
  border-radius: 4px;
}

.skeleton--image {
  aspect-ratio: 16/10;
  margin-bottom: 1rem;
}

.skeleton--title {
  height: 1.5rem;
  width: 60%;
  margin-bottom: 0.75rem;
}

.skeleton--text {
  height: 0.875rem;
  width: 100%;
  margin-bottom: 0.5rem;
}

.skeleton--short {
  width: 40%;
}

@keyframes skeleton-shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
```

---

## Animation Utilities

### Reveal on Scroll

```css
/* Base state */
[data-reveal] {
  opacity: 0;
  transform: translateY(30px);
  transition:
    opacity 600ms var(--ease-out-expo),
    transform 600ms var(--ease-out-expo);
}

/* Revealed state */
[data-reveal].is-visible {
  opacity: 1;
  transform: translateY(0);
}

/* Stagger delays */
[data-reveal-delay="1"] { transition-delay: 100ms; }
[data-reveal-delay="2"] { transition-delay: 200ms; }
[data-reveal-delay="3"] { transition-delay: 300ms; }
[data-reveal-delay="4"] { transition-delay: 400ms; }
```

```javascript
// Intersection Observer for reveals
const revealElements = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  }
);

revealElements.forEach((el) => revealObserver.observe(el));
```

---

## CSS Custom Properties (Full System)

```css
:root {
  /* === COLORS === */

  /* Rich Blacks */
  --black-void: #0a0a0a;
  --black-ink: #0f0f0f;
  --black-charcoal: #1a1a1a;
  --black-graphite: #262626;
  --black-slate: #3d3d3d;

  /* Warm Whites */
  --white-bone: #f5f5f0;
  --white-cream: #fafaf5;
  --white-paper: #f8f8f6;
  --white-cloud: #f0f0ec;

  /* Cool Whites */
  --white-frost: #f5f7fa;
  --white-mist: #f0f4f8;

  /* === TYPOGRAPHY === */

  /* Font Families */
  --font-sans: 'Söhne', 'Helvetica Neue', system-ui, sans-serif;
  --font-serif: 'Tiempos Text', Georgia, serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', monospace;

  /* Fluid Font Sizes */
  --text-display: clamp(3rem, 8vw, 8rem);
  --text-headline: clamp(2rem, 5vw, 4rem);
  --text-title: clamp(1.5rem, 3vw, 2.5rem);
  --text-large: clamp(1.125rem, 1.5vw, 1.375rem);
  --text-body: clamp(1rem, 1.2vw, 1.125rem);
  --text-small: clamp(0.875rem, 1vw, 0.9375rem);
  --text-caption: clamp(0.75rem, 0.9vw, 0.8125rem);
  --text-micro: clamp(0.625rem, 0.75vw, 0.6875rem);

  /* === SPACING === */
  --space-xs: clamp(0.25rem, 0.5vw, 0.5rem);
  --space-sm: clamp(0.5rem, 1vw, 0.75rem);
  --space-md: clamp(1rem, 2vw, 1.5rem);
  --space-lg: clamp(2rem, 4vw, 3rem);
  --space-xl: clamp(4rem, 8vw, 6rem);
  --space-2xl: clamp(6rem, 12vw, 10rem);

  /* === MOTION === */

  /* Easing Functions */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-quint: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out-circ: cubic-bezier(0.85, 0, 0.15, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Durations */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 400ms;
  --duration-slow: 600ms;
  --duration-dramatic: 1000ms;

  /* === SHADOWS === */
  --shadow-sm:
    0 1px 2px rgba(0, 0, 0, 0.03),
    0 1px 3px rgba(0, 0, 0, 0.05);

  --shadow-md:
    0 2px 4px rgba(0, 0, 0, 0.02),
    0 4px 8px rgba(0, 0, 0, 0.03),
    0 8px 16px rgba(0, 0, 0, 0.04);

  --shadow-lg:
    0 4px 6px rgba(0, 0, 0, 0.01),
    0 8px 15px rgba(0, 0, 0, 0.03),
    0 16px 30px rgba(0, 0, 0, 0.05),
    0 32px 60px rgba(0, 0, 0, 0.07);

  --shadow-xl:
    0 8px 12px rgba(0, 0, 0, 0.01),
    0 16px 30px rgba(0, 0, 0, 0.03),
    0 32px 60px rgba(0, 0, 0, 0.05),
    0 64px 120px rgba(0, 0, 0, 0.08);

  /* === BORDERS === */
  --radius-sm: 2px;
  --radius-md: 4px;
  --radius-lg: 8px;
  --radius-xl: 16px;
  --radius-full: 9999px;
}
```
