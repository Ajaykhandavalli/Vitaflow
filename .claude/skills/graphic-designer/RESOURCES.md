# Graphic Designer Resources & Templates

## Quick Reference Checklists

### Design Brief Checklist
- [ ] Purpose/goal clearly defined
- [ ] Target audience identified
- [ ] Deliverable specifications (size, format)
- [ ] Brand guidelines available
- [ ] Deadline and milestones
- [ ] Approval process understood
- [ ] Budget constraints (if applicable)

### Pre-Export Checklist
- [ ] Correct dimensions for all sizes
- [ ] Color mode appropriate (RGB/CMYK)
- [ ] Resolution meets requirements
- [ ] Fonts outlined/embedded
- [ ] Bleeds added (print)
- [ ] All required formats prepared
- [ ] File naming convention followed

### Brand Consistency Checklist
- [ ] Correct logo usage
- [ ] Brand colors used (with correct hex/CMYK)
- [ ] Approved fonts used
- [ ] Tone matches brand voice
- [ ] Imagery style consistent
- [ ] Spacing/margins follow guidelines

---

## Social Media Templates

### Instagram Post Template
```
Dimensions: 1080×1080px
Safe Area: 960×960px (center)

┌────────────────────────────┐
│    HEADLINE TEXT           │
│    (Keep short)            │
│                            │
│    ┌──────────────┐        │
│    │              │        │
│    │   VISUAL     │        │
│    │   CONTENT    │        │
│    │              │        │
│    └──────────────┘        │
│                            │
│    Supporting text         │
│    @handle | CTA           │
└────────────────────────────┘
```

### Instagram Story Template
```
Dimensions: 1080×1920px
Safe Area: Avoid top 250px, bottom 350px

┌────────────────────────────┐
│   ⚠️ Status bar zone       │ ← Top 250px
├────────────────────────────┤
│                            │
│                            │
│      MAIN CONTENT          │
│      AREA                  │
│                            │
│      (Center important     │
│       elements here)       │
│                            │
│                            │
├────────────────────────────┤
│   ⚠️ Swipe up / UI zone    │ ← Bottom 350px
└────────────────────────────┘
```

### LinkedIn Post Template
```
Dimensions: 1200×627px (link preview)
           1200×1200px (square post)

┌──────────────────────────────────────┐
│                                      │
│   [Logo]           HEADLINE          │
│                                      │
│   ┌────────────────────────────┐     │
│   │                            │     │
│   │    KEY VISUAL/STAT         │     │
│   │                            │     │
│   └────────────────────────────┘     │
│                                      │
│   Supporting text with CTA →         │
│                                      │
└──────────────────────────────────────┘
```

---

## Presentation Templates

### Title Slide
```
┌────────────────────────────────────────────────┐
│                                                │
│                                                │
│                                                │
│         PRESENTATION TITLE                     │
│         Subtitle or Date                       │
│                                                │
│                                                │
│                                                │
│                              [Logo]            │
└────────────────────────────────────────────────┘
```

### Content Slide (Text + Image)
```
┌────────────────────────────────────────────────┐
│  Section Title                                 │
├────────────────────────────────────────────────┤
│                                                │
│  ┌─────────────────┐  • Bullet point one       │
│  │                 │  • Bullet point two       │
│  │    IMAGE        │  • Bullet point three     │
│  │                 │                           │
│  └─────────────────┘  Key takeaway message     │
│                                                │
└────────────────────────────────────────────────┘
```

### Stats/Data Slide
```
┌────────────────────────────────────────────────┐
│  Key Metrics                                   │
├────────────────────────────────────────────────┤
│                                                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │    85%   │  │   $2.4M  │  │    12x   │     │
│  │ Increase │  │ Revenue  │  │ Growth   │     │
│  └──────────┘  └──────────┘  └──────────┘     │
│                                                │
│  Context and explanation text                  │
│                                                │
└────────────────────────────────────────────────┘
```

---

## Print Production Guidelines

### Bleed & Safe Zone
```
┌──────────────────────────────────────┐
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│ ← Bleed (0.125")
│░┌────────────────────────────────┐░░│
│░│                                │░░│ ← Trim line
│░│  ┌──────────────────────────┐  │░░│
│░│  │                          │  │░░│ ← Safe zone
│░│  │     IMPORTANT CONTENT    │  │░░│   (0.25" margin)
│░│  │                          │  │░░│
│░│  └──────────────────────────┘  │░░│
│░│                                │░░│
│░└────────────────────────────────┘░░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
└──────────────────────────────────────┘
```

### Business Card Layout
```
Front:
┌────────────────────────────────────┐
│                                    │
│    [LOGO]                          │
│                                    │
│    First Name Last Name            │
│    Job Title                       │
│                                    │
└────────────────────────────────────┘

Back:
┌────────────────────────────────────┐
│                                    │
│    email@company.com               │
│    +1 (555) 123-4567               │
│    www.company.com                 │
│                                    │
│    123 Street Name                 │
│    City, State 12345               │
│                                    │
└────────────────────────────────────┘
```

---

## Color Reference

### Web Safe Colors
```css
/* Primary Palette */
--primary-100: #E3F2FD;
--primary-500: #2196F3;
--primary-900: #0D47A1;

/* Success */
--success-100: #E8F5E9;
--success-500: #4CAF50;
--success-900: #1B5E20;

/* Warning */
--warning-100: #FFF3E0;
--warning-500: #FF9800;
--warning-900: #E65100;

/* Error */
--error-100: #FFEBEE;
--error-500: #F44336;
--error-900: #B71C1C;
```

### CMYK Conversion Guide
```
Color       | RGB           | CMYK
------------|---------------|------------------
Pure Red    | 255, 0, 0     | 0, 100, 100, 0
Pure Green  | 0, 255, 0     | 100, 0, 100, 0
Pure Blue   | 0, 0, 255     | 100, 100, 0, 0
Rich Black  | 0, 0, 0       | 75, 68, 67, 90
White       | 255, 255, 255 | 0, 0, 0, 0
```

**Note:** RGB colors often appear duller in CMYK. Always verify print colors with proofs.

---

## Typography Quick Reference

### Font Pairing Suggestions
```
Modern Tech:
  Headlines: Inter, Outfit, Plus Jakarta Sans
  Body: Inter, Source Sans Pro

Professional:
  Headlines: Playfair Display, Lora
  Body: Source Serif Pro, Merriweather

Friendly/Casual:
  Headlines: Nunito, Quicksand, Poppins
  Body: Open Sans, Lato

Minimalist:
  Headlines: Helvetica Neue, SF Pro
  Body: Helvetica Neue, SF Pro
```

### Line Length Guidelines
```
Optimal: 45-75 characters per line
Ideal: 66 characters (including spaces)

For columns:
  Narrow: 30-40 characters
  Medium: 45-60 characters
  Wide: 60-75 characters
```

---

## File Naming Convention

### Standard Format
```
[project]_[asset-type]_[variant]_[size]_[version].[ext]

Examples:
easyapply_logo_primary_full_v1.svg
easyapply_banner_linkedin_1200x627_v2.png
easyapply_icon_app_512_final.png
```

### Version Control
```
_v1       Initial version
_v2       Major revision
_v2-1     Minor revision
_final    Approved final
_print    Print-ready version
_web      Web-optimized version
```

---

## Design Tool Recommendations

### Free Design Tools
| Tool | Best For | URL |
|------|----------|-----|
| Figma | UI/Web design | figma.com |
| Canva | Quick graphics | canva.com |
| Photopea | Photo editing | photopea.com |
| Vectr | Vector graphics | vectr.com |
| GIMP | Photo editing | gimp.org |
| Inkscape | Vector graphics | inkscape.org |

### Online Utilities
| Tool | Purpose | URL |
|------|---------|-----|
| TinyPNG | Image compression | tinypng.com |
| Remove.bg | Background removal | remove.bg |
| Cleanup.pictures | Object removal | cleanup.pictures |
| Upscale.media | Image upscaling | upscale.media |
| Vectorizer.io | Raster to vector | vectorizer.io |

---

## MCP Tool Reference

### Available MCP Tools for Graphic Design

#### mcp__iconify__*
Search and retrieve icons from 200+ icon sets.
```
Use cases:
- Find icons for UI designs
- Get SVG code for integration
- Explore icon styles for inspiration
```

#### mcp__playwright__*
Browser automation for research and testing.
```
Use cases:
- Screenshot competitor designs
- Capture website references
- Test designs in browser context
```

#### mcp__a11y-accessibility__*
Accessibility testing and validation.
```
Use cases:
- Check color contrast ratios
- Validate text readability
- Ensure WCAG compliance
```

### Example Tool Commands

**Find icons:**
```
Search mcp__iconify for "chart" icons
→ Returns icons from Lucide, Heroicons, Material, etc.
```

**Check contrast:**
```
Use mcp__a11y-accessibility to check #333333 on #ffffff
→ Returns contrast ratio and WCAG pass/fail
```

**Capture reference:**
```
Use mcp__playwright to navigate to example.com and screenshot
→ Saves screenshot for reference
```
