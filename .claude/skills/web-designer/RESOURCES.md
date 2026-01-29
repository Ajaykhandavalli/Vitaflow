# Web Designer Resources & References

## Inspiration Sources

### Award Sites
| Site | Focus | URL |
|------|-------|-----|
| **Awwwards** | Overall web design excellence | awwwards.com |
| **FWA** | Cutting-edge digital experiences | thefwa.com |
| **CSS Design Awards** | CSS innovation | cssdesignawards.com |
| **Site Inspire** | Curated web design | siteinspire.com |
| **Godly** | Landing pages & marketing | godly.website |
| **Lapa Ninja** | Landing page inspiration | lapa.ninja |
| **One Page Love** | Single-page sites | onepagelove.com |

### Studio References
| Studio | Known For | Portfolio |
|--------|-----------|-----------|
| **Fantasy** | Brand & digital experiences | fantasy.co |
| **Basic/Dept** | E-commerce & luxury | basicagency.com |
| **Locomotive** | Scroll animations | locomotive.ca |
| **Active Theory** | WebGL & immersive | activetheory.net |
| **Resn** | Experimental web | resn.co.nz |
| **AKQA** | Brand transformation | akqa.com |
| **Huge** | Digital products | hugeinc.com |
| **R/GA** | Technology innovation | rga.com |
| **Instrument** | Design systems | instrument.com |
| **Work & Co** | Product design | work.co |

### Individual Designers to Follow
- **Tobias van Schneider** — tovias.com
- **Dann Petty** — dannpetty.com
- **Ash Thorp** — ashthorp.com
- **Claudio Guglieri** — claudioguglieri.com
- **Timothy Goodman** — tgoodman.com

---

## Typography Resources

### Font Foundries (Premium)
| Foundry | Style | Notable Fonts |
|---------|-------|---------------|
| **Grilli Type** | Swiss Grotesque | GT America, GT Walsheim |
| **Klim Type** | Sharp & Distinctive | Söhne, Untitled Sans |
| **Commercial Type** | Editorial | Graphik, Guardian |
| **Colophon** | Contemporary | Value Serif, Aperçu |
| **Swiss Typefaces** | Modern Swiss | Suisse, Euclid |
| **MCKL Type** | Expressive | Area, Cast |
| **Displaay** | Display-focused | Migra, Reckless Neue |

### Font Services
- **Adobe Fonts** — fonts.adobe.com
- **Google Fonts** — fonts.google.com (for free options)
- **Fontshare** — fontshare.com (high-quality free fonts)
- **Pangram Pangram** — pangrampangram.com (quality free fonts)

### Font Pairing Recommendations

**Editorial/Luxury:**
```
Headline: Tiempos / Editorial New / Canela
Body: Graphik / GT America / Söhne
```

**Tech/Startup:**
```
Headline: GT America / Neue Haas Grotesk
Body: Inter / Untitled Sans
Mono: JetBrains Mono / IBM Plex Mono
```

**Creative/Agency:**
```
Headline: Migra / Reckless Neue / Monument Extended
Body: Founders Grotesk / Helvetica Now
```

**Corporate/Professional:**
```
Headline: Canela / Domaine Display
Body: Suisse Int'l / Neue Haas Unica
```

---

## Color Resources

### Color Tools
| Tool | Use Case | URL |
|------|----------|-----|
| **Coolors** | Palette generation | coolors.co |
| **Realtime Colors** | Preview on real layouts | realtimecolors.com |
| **Huemint** | AI color generation | huemint.com |
| **Leonardo** | Accessible palettes | leonardocolor.io |
| **Colorable** | Contrast checking | colorable.jxnblk.com |
| **Reasonable Colors** | Accessible system | reasonable.work/colors |

### Contrast Checkers
- **WebAIM Contrast Checker** — webaim.org/resources/contrastchecker
- **Colour Contrast Analyser** — tpgi.com/color-contrast-checker

### Color Trends Reference
- **Pantone Color Institute** — pantone.com
- **Dribbble Color Search** — dribbble.com/colors

---

## Animation & Motion

### CSS Animation Libraries
| Library | Focus | URL |
|---------|-------|-----|
| **Animate.css** | Utility classes | animate.style |
| **Motion One** | Lightweight | motion.dev |
| **View Transitions** | Page transitions | Native CSS |

### JavaScript Animation
| Library | Use Case | URL |
|---------|----------|-----|
| **GSAP** | Professional animation | gsap.com |
| **Framer Motion** | React animations | framer.com/motion |
| **Lenis** | Smooth scroll | lenis.studiofreight.com |
| **LocomotiveScroll** | Scroll effects | locomotivemtl.github.io/locomotive-scroll |
| **Theatre.js** | Visual animation tool | theatrejs.com |
| **Motion** | Vue/React | motion.dev |

### WebGL / 3D
| Library | Focus | URL |
|---------|-------|-----|
| **Three.js** | 3D rendering | threejs.org |
| **React Three Fiber** | Three.js for React | docs.pmnd.rs/react-three-fiber |
| **Spline** | No-code 3D | spline.design |
| **Rive** | Interactive graphics | rive.app |

### Easing Functions
```css
/* Common Beziers */
--ease-in-out-quad: cubic-bezier(0.45, 0, 0.55, 1);
--ease-in-out-cubic: cubic-bezier(0.65, 0, 0.35, 1);
--ease-in-out-quart: cubic-bezier(0.76, 0, 0.24, 1);
--ease-in-out-quint: cubic-bezier(0.83, 0, 0.17, 1);
--ease-in-out-expo: cubic-bezier(0.87, 0, 0.13, 1);
--ease-in-out-circ: cubic-bezier(0.85, 0, 0.15, 1);

--ease-out-quad: cubic-bezier(0.25, 0.46, 0.45, 0.94);
--ease-out-cubic: cubic-bezier(0.22, 0.61, 0.36, 1);
--ease-out-quart: cubic-bezier(0.17, 0.84, 0.44, 1);
--ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1);
--ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
--ease-out-circ: cubic-bezier(0, 0.55, 0.45, 1);

--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

---

## Layout & Grid

### CSS Grid Tools
- **CSS Grid Generator** — cssgrid-generator.netlify.app
- **Grid Layoutit** — grid.layoutit.com
- **Griddy** — griddy.io

### Responsive Design
| Tool | Use Case |
|------|----------|
| **Responsively** | Multi-device preview |
| **Polypane** | Professional browser |
| **Chrome DevTools** | Device emulation |

### Breakpoint Strategy
```css
/* Mobile-first breakpoints */
--bp-sm: 640px;   /* Small tablets */
--bp-md: 768px;   /* Tablets */
--bp-lg: 1024px;  /* Small laptops */
--bp-xl: 1280px;  /* Desktops */
--bp-2xl: 1536px; /* Large screens */
--bp-3xl: 1920px; /* Full HD */
```

---

## Image & Media

### Stock Photography (Quality)
| Source | Style | URL |
|--------|-------|-----|
| **Unsplash** | General quality | unsplash.com |
| **Pexels** | Diverse subjects | pexels.com |
| **Moose Photos** | Authentic lifestyle | photos.icons8.com |
| **Stocksy** | Premium editorial | stocksy.com |
| **Offset** | Shutterstock premium | offset.com |

### Image Optimization
| Tool | Use Case |
|------|----------|
| **Squoosh** | Manual compression |
| **TinyPNG** | PNG/JPEG compression |
| **SVGOMG** | SVG optimization |
| **Cloudinary** | CDN + transforms |
| **imgix** | Real-time processing |

### Placeholder Services
```html
<!-- Specific content from Unsplash -->
<img src="https://source.unsplash.com/1200x800/?architecture,minimal">
<img src="https://source.unsplash.com/800x1000/?portrait,studio">
<img src="https://source.unsplash.com/1600x900/?technology,abstract">

<!-- Solid color placeholders -->
<img src="https://via.placeholder.com/1200x800/0f0f0f/ffffff">

<!-- Lorem Picsum (random) -->
<img src="https://picsum.photos/1200/800">
<img src="https://picsum.photos/1200/800?grayscale">
<img src="https://picsum.photos/1200/800?blur=2">
```

---

## Development Tools

### CSS Frameworks
| Framework | Approach | URL |
|-----------|----------|-----|
| **Tailwind CSS** | Utility-first | tailwindcss.com |
| **Open Props** | CSS custom properties | open-props.style |
| **UnoCSS** | Atomic CSS engine | unocss.dev |

### Component Libraries (Unstyled)
| Library | Framework | URL |
|---------|-----------|-----|
| **Radix UI** | React | radix-ui.com |
| **Headless UI** | React/Vue | headlessui.com |
| **shadcn/ui** | React + Tailwind | ui.shadcn.com |
| **Ark UI** | Multi-framework | ark-ui.com |

### Code Quality
- **ESLint** — eslint.org
- **Prettier** — prettier.io
- **Stylelint** — stylelint.io
- **axe DevTools** — deque.com/axe

### Performance
- **Lighthouse** — Chrome DevTools
- **PageSpeed Insights** — pagespeed.web.dev
- **WebPageTest** — webpagetest.org
- **Bundle Analyzer** — Webpack/Vite plugins

---

## Learning Resources

### Design Systems
- **Design Systems Repo** — designsystemsrepo.com
- **Adele (UXPin)** — adele.uxpin.com
- **Component Gallery** — component.gallery

### Tutorials & Courses
| Platform | Focus |
|----------|-------|
| **Frontend Masters** | In-depth courses |
| **Shift Nudge** | UI design |
| **Refactoring UI** | Practical design |
| **Josh Comeau** | CSS mastery |
| **Kevin Powell** | CSS YouTube |

### Books
- **Refactoring UI** — Adam Wathan & Steve Schoger
- **The Elements of Typographic Style** — Robert Bringhurst
- **Grid Systems in Graphic Design** — Josef Müller-Brockmann
- **Designing Interfaces** — Jennifer Tidwell
- **Don't Make Me Think** — Steve Krug

---

## Texture & Effect Resources

### Noise Generators
```svg
<!-- Inline SVG noise texture -->
<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <filter id="noise">
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.65"
      numOctaves="3"
      stitchTiles="stitch"
    />
  </filter>
  <rect width="100%" height="100%" filter="url(#noise)" />
</svg>
```

### Gradient Tools
- **Mesh Gradient** — meshgradient.com
- **Grainy Gradients** — grainy-gradients.vercel.app
- **Gradient Generator** — cssgradient.io
- **Easing Gradients** — larsenwork.com/easing-gradients

### Blob & Shape Generators
- **Blobmaker** — blobmaker.app
- **Get Waves** — getwaves.io
- **Haikei** — haikei.app
- **Shape Divider** — shapedivider.app

---

## Accessibility

### Guidelines
- **WCAG 2.1** — w3.org/WAI/WCAG21/quickref
- **A11Y Project** — a11yproject.com
- **Inclusive Components** — inclusive-components.design

### Testing Tools
| Tool | Type |
|------|------|
| **axe DevTools** | Browser extension |
| **WAVE** | Browser extension |
| **Lighthouse** | Automated audits |
| **Screen readers** | VoiceOver, NVDA |
| **Stark** | Figma plugin |

### Focus Visible Best Practices
```css
/* Remove default, add custom focus */
:focus {
  outline: none;
}

:focus-visible {
  outline: 2px solid var(--accent-color);
  outline-offset: 2px;
}

/* For browsers without :focus-visible support */
.js-focus-visible :focus:not(.focus-visible) {
  outline: none;
}
```

---

## Quick Reference: Common Tasks

### Responsive Image Sizes
```html
<picture>
  <source
    media="(min-width: 1024px)"
    srcset="image-lg.jpg 1x, image-lg@2x.jpg 2x"
  >
  <source
    media="(min-width: 640px)"
    srcset="image-md.jpg 1x, image-md@2x.jpg 2x"
  >
  <img
    src="image-sm.jpg"
    srcset="image-sm@2x.jpg 2x"
    alt="Description"
    loading="lazy"
  >
</picture>
```

### Smooth Scroll Setup
```css
html {
  scroll-behavior: smooth;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
}
```

### Dark Mode Toggle
```css
:root {
  --bg: var(--white-bone);
  --text: var(--black-ink);
}

[data-theme="dark"] {
  --bg: var(--black-ink);
  --text: var(--white-bone);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: var(--black-ink);
    --text: var(--white-bone);
  }
}
```

### Container Queries (Modern)
```css
.card-container {
  container-type: inline-size;
}

.card {
  /* Default mobile styles */
}

@container (min-width: 400px) {
  .card {
    /* Larger card styles */
  }
}
```
