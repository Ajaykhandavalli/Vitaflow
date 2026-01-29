# Illustrator Resources & Templates

## Quick Reference Checklists

### Illustration Brief Checklist
- [ ] Concept/message to communicate
- [ ] Style reference or match requirement
- [ ] Required sizes and formats
- [ ] Color palette constraints
- [ ] Brand guidelines reviewed
- [ ] Context of use (web, print, app)
- [ ] Dark mode requirement?
- [ ] Animation potential?

### Pre-Delivery Checklist
- [ ] Concept matches brief
- [ ] Style consistent throughout
- [ ] Colors match brand palette
- [ ] Works at all required sizes
- [ ] SVG optimized (if applicable)
- [ ] PNG exports have transparency
- [ ] Source files organized
- [ ] Usage guidelines documented

### Accessibility Checklist
- [ ] Not relying solely on color to convey meaning
- [ ] Sufficient contrast for key elements
- [ ] Alt text description provided
- [ ] Works in high contrast mode
- [ ] Reduced motion version (if animated)
- [ ] Inclusive representation

---

## SVG Code Templates

### Basic SVG Structure
```svg
<svg
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  width="24"
  height="24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <!-- Paths go here -->
</svg>
```

### Responsive SVG Container
```html
<div class="illustration-wrapper">
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet">
    <!-- Illustration content -->
  </svg>
</div>

<style>
.illustration-wrapper {
  width: 100%;
  max-width: 400px;
  aspect-ratio: 4 / 3;
}
.illustration-wrapper svg {
  width: 100%;
  height: 100%;
}
</style>
```

### CSS-Customizable SVG
```svg
<svg viewBox="0 0 200 200" class="custom-illustration">
  <circle class="primary-fill" cx="100" cy="100" r="80"/>
  <path class="secondary-stroke" d="M50 100 L150 100"/>
</svg>

<style>
.custom-illustration {
  --primary: #4F46E5;
  --secondary: #10B981;
}
.primary-fill {
  fill: var(--primary);
}
.secondary-stroke {
  stroke: var(--secondary);
  stroke-width: 4;
}
</style>
```

### Dark Mode Compatible SVG
```svg
<svg viewBox="0 0 100 100">
  <style>
    .light-only { fill: #1F2937; }
    .dark-only { fill: #F9FAFB; display: none; }

    @media (prefers-color-scheme: dark) {
      .light-only { display: none; }
      .dark-only { display: block; }
    }
  </style>

  <rect class="light-only" x="10" y="10" width="80" height="80"/>
  <rect class="dark-only" x="10" y="10" width="80" height="80"/>
</svg>
```

---

## Illustration Style Guides

### Flat Style Specifications
```
Line Weight: None (filled shapes only)
Corners: Rounded (4-8px radius)
Shadows: None or single layer
Colors: 4-6 colors maximum
Gradients: None or subtle
Texture: None

Example Color Palette:
Primary:    #4F46E5 (indigo)
Secondary:  #10B981 (emerald)
Accent:     #F59E0B (amber)
Skin tones: #FBBF24, #F97316, #92400E
Background: #F3F4F6
```

### Isometric Style Specifications
```
Angle: 30° from horizontal
Grid: Isometric grid (60°/120° angles)
Line Weight: 1-2px outlines
Perspective: None (parallel projection)
Shadows: Cast at consistent angle

Isometric Transform CSS:
transform: rotateX(60deg) rotateZ(45deg);
```

### Line Art Specifications
```
Stroke Width: 1.5-2px (consistent)
Stroke Cap: Round
Stroke Join: Round
Fill: None or minimal accent color
Color: Single color or 2-3 max

Example:
<path
  d="M10 10 L90 90"
  stroke="#1F2937"
  stroke-width="2"
  stroke-linecap="round"
  fill="none"
/>
```

### Character Style Specifications
```
Head Ratio: 1:3 to 1:5 (head to body)
Limbs: Simplified, no joints
Hands: Mitten style or 3-finger
Eyes: Dots or simple circles
Expressions: Minimal (eyebrows + mouth)

Diversity:
- 5+ skin tone variations
- Multiple body types
- Age range representation
- Ability representation
```

---

## Diagram Templates

### Process Flow (Horizontal)
```svg
<svg viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg">
  <!-- Step 1 -->
  <circle cx="60" cy="60" r="40" fill="#4F46E5"/>
  <text x="60" y="65" text-anchor="middle" fill="white" font-size="16">1</text>
  <text x="60" y="110" text-anchor="middle" fill="#374151" font-size="12">Step 1</text>

  <!-- Arrow 1 -->
  <path d="M110 60 L170 60" stroke="#9CA3AF" stroke-width="2"/>
  <polygon points="175,60 165,55 165,65" fill="#9CA3AF"/>

  <!-- Step 2 -->
  <circle cx="220" cy="60" r="40" fill="#4F46E5"/>
  <text x="220" y="65" text-anchor="middle" fill="white" font-size="16">2</text>
  <text x="220" y="110" text-anchor="middle" fill="#374151" font-size="12">Step 2</text>

  <!-- Arrow 2 -->
  <path d="M270 60 L330 60" stroke="#9CA3AF" stroke-width="2"/>
  <polygon points="335,60 325,55 325,65" fill="#9CA3AF"/>

  <!-- Step 3 -->
  <circle cx="380" cy="60" r="40" fill="#4F46E5"/>
  <text x="380" y="65" text-anchor="middle" fill="white" font-size="16">3</text>
  <text x="380" y="110" text-anchor="middle" fill="#374151" font-size="12">Step 3</text>

  <!-- Arrow 3 -->
  <path d="M430 60 L490 60" stroke="#9CA3AF" stroke-width="2"/>
  <polygon points="495,60 485,55 485,65" fill="#9CA3AF"/>

  <!-- Step 4 -->
  <circle cx="540" cy="60" r="40" fill="#10B981"/>
  <text x="540" y="65" text-anchor="middle" fill="white" font-size="16">✓</text>
  <text x="540" y="110" text-anchor="middle" fill="#374151" font-size="12">Done</text>
</svg>
```

### Comparison Diagram
```svg
<svg viewBox="0 0 500 200" xmlns="http://www.w3.org/2000/svg">
  <!-- Left Option -->
  <rect x="20" y="20" width="200" height="160" rx="8" fill="#FEF2F2" stroke="#EF4444" stroke-width="2"/>
  <text x="120" y="50" text-anchor="middle" font-weight="bold" fill="#EF4444">Option A</text>
  <line x1="40" y1="70" x2="200" y2="70" stroke="#FCA5A5"/>
  <text x="40" y="95" fill="#374151" font-size="12">• Feature 1</text>
  <text x="40" y="115" fill="#374151" font-size="12">• Feature 2</text>
  <text x="40" y="135" fill="#374151" font-size="12">• Feature 3</text>

  <!-- VS Circle -->
  <circle cx="250" cy="100" r="25" fill="#F3F4F6"/>
  <text x="250" y="105" text-anchor="middle" fill="#6B7280" font-weight="bold">VS</text>

  <!-- Right Option -->
  <rect x="280" y="20" width="200" height="160" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="2"/>
  <text x="380" y="50" text-anchor="middle" font-weight="bold" fill="#10B981">Option B</text>
  <line x1="300" y1="70" x2="460" y2="70" stroke="#6EE7B7"/>
  <text x="300" y="95" fill="#374151" font-size="12">• Feature 1</text>
  <text x="300" y="115" fill="#374151" font-size="12">• Feature 2</text>
  <text x="300" y="135" fill="#374151" font-size="12">• Feature 3</text>
</svg>
```

---

## Empty State Templates

### No Data Empty State
```
┌────────────────────────────────────────┐
│                                        │
│            ┌──────────────┐            │
│            │   📊         │            │
│            │   (chart     │            │
│            │    icon)     │            │
│            └──────────────┘            │
│                                        │
│         No data to display             │
│                                        │
│    Add your first entry to see        │
│    your analytics appear here.         │
│                                        │
│          [ Add Entry ]                 │
│                                        │
└────────────────────────────────────────┘
```

### Search Empty State
```
┌────────────────────────────────────────┐
│                                        │
│            ┌──────────────┐            │
│            │   🔍         │            │
│            │   (search    │            │
│            │    icon)     │            │
│            └──────────────┘            │
│                                        │
│      No results for "[query]"          │
│                                        │
│    Try adjusting your filters or       │
│    searching for something else.       │
│                                        │
│        [ Clear Filters ]               │
│                                        │
└────────────────────────────────────────┘
```

### Error State
```
┌────────────────────────────────────────┐
│                                        │
│            ┌──────────────┐            │
│            │   ⚠️         │            │
│            │   (warning   │            │
│            │    icon)     │            │
│            └──────────────┘            │
│                                        │
│       Something went wrong             │
│                                        │
│    We couldn't load this content.      │
│    Please try again.                   │
│                                        │
│          [ Try Again ]                 │
│                                        │
└────────────────────────────────────────┘
```

---

## Icon Grid Templates

### 24×24 Icon Grid
```
┌─────────────────────────┐
│ · · · · · · · · · · · · │
│ · ┌─────────────────┐ · │  ← 2px padding all sides
│ · │                 │ · │
│ · │   ICON AREA     │ · │  ← 20×20 live area
│ · │   (20×20)       │ · │
│ · │                 │ · │
│ · └─────────────────┘ · │
│ · · · · · · · · · · · · │
└─────────────────────────┘

Stroke: 1.5px or 2px
Corners: 1px radius
Cap: Round
Join: Round
```

### 32×32 Icon Grid
```
┌────────────────────────────────┐
│ · · · · · · · · · · · · · · · · │
│ · · ┌─────────────────────┐ · · │  ← 3px padding
│ · · │                     │ · · │
│ · · │    ICON AREA        │ · · │  ← 26×26 live area
│ · · │    (26×26)          │ · · │
│ · · │                     │ · · │
│ · · └─────────────────────┘ · · │
│ · · · · · · · · · · · · · · · · │
└────────────────────────────────┘

Stroke: 2px
Corners: 1.5px radius
```

---

## Color Palette Templates

### UI Illustration Palette
```css
/* Primary Colors */
--illustration-primary: #4F46E5;      /* Indigo 600 */
--illustration-primary-light: #818CF8; /* Indigo 400 */
--illustration-primary-dark: #3730A3;  /* Indigo 800 */

/* Secondary Colors */
--illustration-secondary: #10B981;     /* Emerald 500 */
--illustration-accent: #F59E0B;        /* Amber 500 */

/* Skin Tones (inclusive range) */
--skin-1: #FFECD2;  /* Light */
--skin-2: #FCE0A6;
--skin-3: #D4A76A;
--skin-4: #C68642;
--skin-5: #8D5524;
--skin-6: #5C3A21;  /* Dark */

/* Neutrals */
--illustration-gray-100: #F3F4F6;
--illustration-gray-300: #D1D5DB;
--illustration-gray-500: #6B7280;
--illustration-gray-700: #374151;
--illustration-gray-900: #111827;

/* Backgrounds */
--illustration-bg-light: #F9FAFB;
--illustration-bg-dark: #1F2937;
```

### Emotion-Based Palettes
```css
/* Calm / Wellness */
--calm-primary: #059669;    /* Emerald */
--calm-secondary: #0EA5E9;  /* Sky */
--calm-bg: #ECFDF5;

/* Energy / Action */
--energy-primary: #DC2626;  /* Red */
--energy-secondary: #F97316; /* Orange */
--energy-bg: #FEF2F2;

/* Trust / Professional */
--trust-primary: #2563EB;   /* Blue */
--trust-secondary: #1E40AF; /* Blue dark */
--trust-bg: #EFF6FF;

/* Creative / Playful */
--creative-primary: #7C3AED; /* Violet */
--creative-secondary: #EC4899; /* Pink */
--creative-bg: #FAF5FF;
```

---

## Animation Guidelines

### CSS Animation for Illustrations
```css
/* Gentle float animation */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.floating-element {
  animation: float 3s ease-in-out infinite;
}

/* Pulse animation */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.pulsing-element {
  animation: pulse 2s ease-in-out infinite;
}

/* Rotate animation */
@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.rotating-element {
  animation: rotate 10s linear infinite;
}

/* Reduced motion preference */
@media (prefers-reduced-motion: reduce) {
  .floating-element,
  .pulsing-element,
  .rotating-element {
    animation: none;
  }
}
```

### Lottie Animation Export Settings
```
Format: Lottie JSON
Frame Rate: 30fps or 60fps
Size: Match illustration dimensions
Compression: Enabled
Expressions: Bake if complex
```

---

## File Organization

### Folder Structure
```
illustrations/
├── source/
│   ├── hero-illustrations/
│   ├── spot-illustrations/
│   ├── icons/
│   └── diagrams/
├── exports/
│   ├── svg/
│   ├── png/
│   │   ├── 1x/
│   │   ├── 2x/
│   │   └── 3x/
│   └── lottie/
├── components/
│   └── react-components/
└── documentation/
    ├── style-guide.md
    └── usage-guidelines.md
```

### Naming Convention
```
[type]_[name]_[variant]_[size].[ext]

Examples:
hero_onboarding_welcome_1200x800.svg
spot_success_checkmark_200x200.svg
icon_notification_filled_24x24.svg
diagram_process_horizontal_600x120.svg
```

---

## MCP Tool Reference

### mcp__iconify__*
```
Purpose: Access 200,000+ icons for reference and use

Commands:
- Search icons: "Search for 'home' icons"
- Get specific icon: "Get lucide home icon as SVG"
- Browse collections: "Show available icon sets"

Use cases:
- Find icons to use in illustrations
- Get inspiration for icon styles
- Export icon code for integration
```

### mcp__playwright__*
```
Purpose: Browser automation for research and testing

Commands:
- Navigate: "Go to dribbble.com/search?q=illustration"
- Screenshot: "Take a screenshot of the page"
- Element screenshot: "Screenshot the hero section"

Use cases:
- Capture reference illustrations
- Test illustrations in context
- Compare designs side by side
```

---

## Free Illustration Libraries

| Library | Style | License | URL |
|---------|-------|---------|-----|
| unDraw | Flat, customizable | MIT | undraw.co |
| humaaans | People, mix-match | CC0 | humaaans.com |
| Open Doodles | Hand-drawn | CC0 | opendoodles.com |
| Blush | Various styles | Free tier | blush.design |
| Storyset | Animated | Free tier | storyset.com |
| DrawKit | Clean, modern | MIT | drawkit.io |
| Absurd Design | Surreal | CC0 | absurd.design |
| IRA Design | Gradient | MIT | iradesign.io |
| Illustrations.co | Minimal | MIT | illustrations.co |
| Open Peeps | People, B&W | CC0 | openpeeps.com |

---

## SVG Optimization

### SVGOMG Settings
```
Recommended settings for web:
- Precision: 1-2 (balance quality/size)
- Remove viewBox: NO
- Remove dimensions: YES (use CSS)
- Remove fill/stroke defaults: YES
- Clean IDs: YES
- Remove empty containers: YES
- Merge paths: YES (carefully)
- Convert to shorter: YES
```

### Manual Optimization Tips
```
1. Remove unnecessary attributes
   - Remove xmlns on nested SVGs
   - Remove default fill="black"
   - Use currentColor for theming

2. Simplify paths
   - Reduce decimal precision
   - Combine similar paths
   - Use primitives when possible

3. Use symbols for repeated elements
   <defs>
     <symbol id="star">...</symbol>
   </defs>
   <use href="#star" x="10" y="10"/>
   <use href="#star" x="50" y="10"/>
```
