# UI/UX Resources & Checklists

## Quick Checklists

### Pre-Design Checklist
- [ ] User problem clearly defined
- [ ] Success metrics identified
- [ ] Technical constraints understood
- [ ] Existing patterns reviewed
- [ ] Competitive analysis done
- [ ] Edge cases identified

### Design Review Checklist
- [ ] Solves the stated user problem
- [ ] Follows existing design system
- [ ] All states designed (default, hover, active, disabled, loading, error, empty, success)
- [ ] Responsive behavior defined
- [ ] Accessibility requirements met
- [ ] Interaction patterns documented
- [ ] Copy is clear and actionable
- [ ] Performance considered (image sizes, animations)

### Accessibility Quick Check
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] Color contrast ≥4.5:1 (text), ≥3:1 (UI)
- [ ] Touch targets ≥44x44px
- [ ] Images have alt text
- [ ] Form inputs have labels
- [ ] Errors are announced to screen readers
- [ ] No auto-playing media
- [ ] Reduced motion respected

### Mobile Design Checklist
- [ ] Touch targets minimum 44x44px
- [ ] Important actions thumb-reachable
- [ ] Forms use appropriate keyboard types
- [ ] No hover-dependent functionality
- [ ] Offline states handled
- [ ] Pull-to-refresh where appropriate
- [ ] Bottom sheet instead of modal
- [ ] Gestures have button alternatives

### Form UX Checklist
- [ ] Labels above inputs (not placeholder only)
- [ ] Required fields marked
- [ ] Appropriate input types (email, tel, etc.)
- [ ] Autocomplete attributes set
- [ ] Validation timing appropriate
- [ ] Error messages specific and helpful
- [ ] Success state confirmation
- [ ] Progress saved/recoverable

---

## Heuristic Evaluation Template

### 1. Visibility of System Status
**Score**: ○○○○○ (1-5)
**Observations**:
-
**Recommendations**:
-

### 2. Match Between System and Real World
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 3. User Control and Freedom
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 4. Consistency and Standards
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 5. Error Prevention
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 6. Recognition Rather Than Recall
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 7. Flexibility and Efficiency of Use
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 8. Aesthetic and Minimalist Design
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 9. Help Users Recognize, Diagnose, and Recover from Errors
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

### 10. Help and Documentation
**Score**: ○○○○○
**Observations**:
-
**Recommendations**:
-

---

## Design Token Template

```css
/* =================================
   DESIGN TOKENS
   ================================= */

:root {
  /* -------- Colors -------- */

  /* Brand */
  --color-primary-50: ;
  --color-primary-100: ;
  --color-primary-200: ;
  --color-primary-300: ;
  --color-primary-400: ;
  --color-primary-500: ;  /* Main brand color */
  --color-primary-600: ;
  --color-primary-700: ;
  --color-primary-800: ;
  --color-primary-900: ;

  /* Neutrals */
  --color-gray-50: ;
  --color-gray-100: ;
  --color-gray-200: ;
  --color-gray-300: ;
  --color-gray-400: ;
  --color-gray-500: ;
  --color-gray-600: ;
  --color-gray-700: ;
  --color-gray-800: ;
  --color-gray-900: ;

  /* Semantic */
  --color-success: #10B981;
  --color-warning: #F59E0B;
  --color-error: #EF4444;
  --color-info: #3B82F6;

  /* -------- Typography -------- */

  /* Font Families */
  --font-sans: system-ui, -apple-system, sans-serif;
  --font-mono: 'SF Mono', Consolas, monospace;

  /* Font Sizes (1.25 scale) */
  --text-xs: 0.64rem;
  --text-sm: 0.8rem;
  --text-base: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.563rem;
  --text-2xl: 1.953rem;
  --text-3xl: 2.441rem;
  --text-4xl: 3.052rem;

  /* Font Weights */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;

  /* Line Heights */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;

  /* -------- Spacing -------- */

  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */

  /* -------- Borders -------- */

  --radius-sm: 0.25rem;
  --radius-md: 0.375rem;
  --radius-lg: 0.5rem;
  --radius-xl: 0.75rem;
  --radius-2xl: 1rem;
  --radius-full: 9999px;

  --border-width: 1px;
  --border-color: var(--color-gray-200);

  /* -------- Shadows -------- */

  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
  --shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1);
  --shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1);

  /* -------- Transitions -------- */

  --duration-fast: 100ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;

  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

  /* -------- Z-Index -------- */

  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
}
```

---

## Recommended Tool Integrations

### High Priority (Significant UX Enhancement)

#### 1. Figma MCP
```json
{
  "name": "figma-mcp",
  "purpose": "Read designs, extract tokens, export assets",
  "value": "Bridge design-to-code gap, ensure design fidelity",
  "example_use": "Extract exact spacing and colors from Figma frames"
}
```

#### 2. Accessibility Auditor (axe-core)
```json
{
  "name": "axe-mcp",
  "purpose": "Automated WCAG compliance checking",
  "value": "Catch 57% of accessibility issues automatically",
  "example_use": "Audit page for WCAG 2.1 AA violations"
}
```

#### 3. Screenshot Comparison
```json
{
  "name": "screenshot-mcp",
  "purpose": "Capture and compare UI states",
  "value": "Visual regression testing, before/after comparison",
  "example_use": "Compare current vs proposed design visually"
}
```

### Medium Priority (Enhanced Capabilities)

#### 4. Color Tools
```json
{
  "name": "color-tools-mcp",
  "purpose": "Contrast checking, palette generation, color blindness simulation",
  "value": "Ensure accessible, harmonious color choices",
  "example_use": "Generate accessible color palette from brand color"
}
```

#### 5. Analytics Integration
```json
{
  "name": "analytics-mcp",
  "purpose": "Query user behavior data",
  "value": "Data-informed design decisions",
  "example_use": "Show me drop-off rates in the signup funnel"
}
```

#### 6. Icon/Asset Library
```json
{
  "name": "iconify-mcp",
  "purpose": "Search and retrieve icons from major icon sets",
  "value": "Quick access to consistent iconography",
  "example_use": "Find appropriate icon for 'notifications'"
}
```

### Nice to Have (Specialized Use Cases)

#### 7. Heatmap Data
```json
{
  "name": "hotjar-mcp",
  "purpose": "Access click heatmaps and session recordings",
  "value": "Understand actual user behavior",
  "example_use": "Show heatmap for homepage to identify attention areas"
}
```

#### 8. A/B Test Results
```json
{
  "name": "ab-testing-mcp",
  "purpose": "Query experiment results from Optimizely/VWO",
  "value": "Evidence-based design iteration",
  "example_use": "Get results of button color test"
}
```

#### 9. Design System Sync
```json
{
  "name": "storybook-mcp",
  "purpose": "Query component library, run visual tests",
  "value": "Ensure consistency with existing components",
  "example_use": "List all button variants in our design system"
}
```

---

## Inspiration Resources

### Design Systems to Study
- **Material Design 3**: https://m3.material.io
- **Apple Human Interface Guidelines**: https://developer.apple.com/design
- **IBM Carbon**: https://carbondesignsystem.com
- **Atlassian Design System**: https://atlassian.design
- **Shopify Polaris**: https://polaris.shopify.com
- **GitHub Primer**: https://primer.style

### Pattern Libraries
- **UI Patterns**: https://ui-patterns.com
- **Mobbin**: https://mobbin.com (mobile patterns)
- **Page Flows**: https://pageflows.com (user flows)
- **Really Good Emails**: https://reallygoodemails.com

### Accessibility Resources
- **WCAG 2.1 Quick Reference**: https://www.w3.org/WAI/WCAG21/quickref
- **A11y Project Checklist**: https://www.a11yproject.com/checklist
- **Inclusive Components**: https://inclusive-components.design
- **WebAIM Contrast Checker**: https://webaim.org/resources/contrastchecker

### Color Tools
- **Coolors**: https://coolors.co
- **Color Hunt**: https://colorhunt.co
- **Contrast Ratio**: https://contrast-ratio.com
- **Who Can Use**: https://www.whocanuse.com

### Typography
- **Type Scale**: https://type-scale.com
- **Fontjoy**: https://fontjoy.com (font pairing)
- **Google Fonts**: https://fonts.google.com

---

## User Research Templates

### User Persona Template
```
NAME: [Persona name]
PHOTO: [Representative image]

DEMOGRAPHICS:
- Age:
- Occupation:
- Location:
- Tech savviness: Low / Medium / High

GOALS:
1.
2.
3.

FRUSTRATIONS:
1.
2.
3.

QUOTE: "[Something they might say]"

SCENARIO:
[Brief story of how they'd use the product]
```

### Empathy Map Template
```
┌─────────────────┬─────────────────┐
│    THINKS       │     FEELS       │
│                 │                 │
│ • ...           │ • ...           │
│ • ...           │ • ...           │
│                 │                 │
├─────────────────┼─────────────────┤
│     SAYS        │     DOES        │
│                 │                 │
│ • ...           │ • ...           │
│ • ...           │ • ...           │
│                 │                 │
└─────────────────┴─────────────────┘

PAINS:                    GAINS:
• ...                     • ...
• ...                     • ...
```

### User Journey Map Template
```
PERSONA: [Name]
SCENARIO: [What they're trying to accomplish]

STAGE:      Awareness → Consideration → Decision → Onboarding → Usage → Advocacy

ACTIONS:    ...         ...            ...        ...          ...     ...

THOUGHTS:   ...         ...            ...        ...          ...     ...

EMOTIONS:   😐          😟             😊         😐           😊      😄

TOUCHPOINTS: ...        ...            ...        ...          ...     ...

PAIN POINTS: ...        ...            ...        ...          ...     ...

OPPORTUNITIES: ...      ...            ...        ...          ...     ...
```
