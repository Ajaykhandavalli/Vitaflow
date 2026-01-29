# UI/UX Patterns Reference

## User Flow Patterns

### Onboarding Flows

#### Progressive Onboarding
```
Welcome → Core Feature 1 → Core Feature 2 → Get Started
    │          │               │
    └── Skip ──┴─── Skip ──────┴──→ Dashboard
```

**Best for**: Complex apps with learning curve
**Key principles**:
- Max 3-5 steps
- Skip always available
- Show progress indicator
- Demonstrate value immediately

#### Just-in-Time Onboarding
```
User attempts action → Contextual tooltip → User completes action
```

**Best for**: Feature-rich apps, power users
**Key principles**:
- Explain features when relevant
- Dismissible and non-blocking
- Remember dismissed tips

#### Empty State Onboarding
```
┌─────────────────────────────────────┐
│                                     │
│     Welcome to [Feature]!           │
│                                     │
│     [Illustration]                  │
│                                     │
│     Here's how to get started:      │
│     1. Do this first thing          │
│     2. Then this                    │
│     3. Finally this                 │
│                                     │
│     [Primary CTA]   [Learn More]    │
│                                     │
└─────────────────────────────────────┘
```

### Authentication Flows

#### Sign Up (Optimized)
```
Email → Password → [Optional profile] → Verify email → Dashboard
          │
          └── Social auth shortcut ──────────────────→ Dashboard
```

**Best practices**:
- Social login reduces friction
- Defer profile completion
- Send verification in background
- Show password requirements inline

#### Magic Link Flow
```
Enter email → Check inbox → Click link → Authenticated
     │
     └── Resend option (after 30s cooldown)
```

**Best for**: Security-conscious apps, reduced password fatigue

### E-commerce Patterns

#### Cart to Checkout
```
Cart → Shipping → Payment → Review → Confirmation
  │       │          │         │
  │       └── Edit ──┴── Edit ─┘
  │
  └── Continue Shopping
```

**Best practices**:
- Persistent cart summary
- Guest checkout option
- Address autocomplete
- Multiple payment methods
- Order confirmation email

#### Quick Buy
```
Product → [Buy Now] → Payment (saved) → Confirmation
```

**Best for**: Repeat purchases, impulse buys

### Search & Filter Patterns

#### Faceted Search
```
┌─────────────────────────────────────────────────────┐
│ Search: [________________] [🔍]                      │
├───────────────┬─────────────────────────────────────┤
│ Filters       │ Results (247)           [Sort ▼]   │
│               │                                     │
│ Category      │ ┌─────┐ ┌─────┐ ┌─────┐           │
│ ☑ Option A    │ │     │ │     │ │     │           │
│ ☐ Option B    │ └─────┘ └─────┘ └─────┘           │
│               │                                     │
│ Price         │ ┌─────┐ ┌─────┐ ┌─────┐           │
│ [$10] - [$50] │ │     │ │     │ │     │           │
│               │ └─────┘ └─────┘ └─────┘           │
│ [Clear all]   │                                     │
└───────────────┴─────────────────────────────────────┘
```

**Best practices**:
- Show result count per filter
- URL reflects filter state (shareable)
- Clear all filters option
- Mobile: filters in modal/drawer

---

## Micro-interaction Patterns

### Button States
```
Default → Hover → Active → Loading → Success/Error
   │                          │
   └── Disabled (when invalid)│
                              ↓
                         Original state
```

**Loading state**:
```
[  Save  ] → [ ○ Saving... ] → [ ✓ Saved! ] → [  Save  ]
                                    │
                              (auto-dismiss 2s)
```

### Form Validation

#### Real-time Validation
```
Typing → Debounce (300ms) → Validate → Show result

✓ Valid:   Green checkmark, no text change
✗ Invalid: Red border + error message below
○ Pending: Subtle loading indicator
```

#### Validation Timing
- **Email/Username**: On blur (avoid checking every keystroke)
- **Password strength**: Real-time as user types
- **Required fields**: On blur or submit
- **Format validation**: On blur

### Notifications

#### Toast Notifications
```
┌────────────────────────────────────┐
│ ✓ Changes saved successfully       │  ← Auto-dismiss (4s)
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ ⚠ Connection lost. Retrying...    │  ← Persistent until resolved
└────────────────────────────────────┘

┌────────────────────────────────────┐
│ ✗ Failed to save. [Retry] [Dismiss]│  ← Requires action
└────────────────────────────────────┘
```

**Placement**: Top-right (desktop), top-center (mobile)
**Stacking**: Newest on top, max 3 visible

### Skeleton Loading
```
Loading:                    Loaded:
┌─────────────────────┐     ┌─────────────────────┐
│ ████████████        │     │ Product Title       │
│ ████████            │     │ $99.00              │
│                     │ →   │                     │
│ ██████████████████  │     │ Description text    │
│ ████████████████    │     │ goes here...        │
│ [███████]           │     │ [Add to Cart]       │
└─────────────────────┘     └─────────────────────┘
```

**Best practices**:
- Match layout structure exactly
- Subtle animation (pulse or wave)
- Load in visual order (top to bottom)

---

## Responsive Patterns

### Breakpoint System
```css
/* Mobile first approach */
/* Base: < 640px (mobile) */
@media (min-width: 640px)  { /* sm: tablet portrait */ }
@media (min-width: 768px)  { /* md: tablet landscape */ }
@media (min-width: 1024px) { /* lg: laptop */ }
@media (min-width: 1280px) { /* xl: desktop */ }
@media (min-width: 1536px) { /* 2xl: large desktop */ }
```

### Navigation Adaptation

#### Desktop (>1024px)
```
┌──────────────────────────────────────────────────────────┐
│ Logo    Home   Products   About   Contact    [Search] 👤 │
└──────────────────────────────────────────────────────────┘
```

#### Tablet (768-1024px)
```
┌──────────────────────────────────────────────────────────┐
│ Logo    Home   Products   More ▼              [🔍] [👤]  │
└──────────────────────────────────────────────────────────┘
```

#### Mobile (<768px)
```
┌──────────────────────────────────────────────────────────┐
│ [☰]           Logo                             [🔍]      │
└──────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────┐
│   🏠        📦        ❤️        👤                        │
│  Home    Products   Saved    Account                     │
└──────────────────────────────────────────────────────────┘
```

### Content Reflow

#### Card Grid
```
Desktop (4 columns):
┌───┐ ┌───┐ ┌───┐ ┌───┐
└───┘ └───┘ └───┘ └───┘

Tablet (2-3 columns):
┌───┐ ┌───┐ ┌───┐
└───┘ └───┘ └───┘

Mobile (1-2 columns):
┌───┐ ┌───┐
└───┘ └───┘
```

#### Table to Cards
```
Desktop (table):                 Mobile (cards):
┌────┬────┬────┬────┐           ┌──────────────────┐
│Name│Date│Stat│Act │           │ Name: John       │
├────┼────┼────┼────┤           │ Date: Jan 5      │
│John│Jan5│Act │ ⋮  │    →      │ Status: Active   │
├────┼────┼────┼────┤           │ [Actions ▼]      │
│Jane│Jan4│Pen │ ⋮  │           └──────────────────┘
└────┴────┴────┴────┘           ┌──────────────────┐
                                │ Name: Jane       │
                                │ ...              │
```

---

## Dark Mode Patterns

### Color Transformation
```
Light Mode          Dark Mode
─────────────────────────────────
White (#FFF)    →   Gray-900 (#111)
Gray-50         →   Gray-800
Gray-100        →   Gray-700
Gray-900        →   Gray-100
Primary-600     →   Primary-400 (lighter)
```

### Elevation in Dark Mode
```
Light: Higher = more shadow
Dark:  Higher = lighter surface

Surface levels:
├── Level 0: Base background
├── Level 1: Cards, raised surfaces (+4% white)
├── Level 2: Dropdowns, popovers (+6% white)
└── Level 3: Modals, dialogs (+8% white)
```

### Images in Dark Mode
- Reduce brightness slightly (filter: brightness(0.9))
- Add subtle dark overlay on hero images
- Provide dark mode variants for illustrations
- Invert simple icons/logos if needed

---

## Animation Guidelines

### Duration Scale
```css
--duration-instant: 0ms;      /* Immediate feedback */
--duration-fast: 100ms;       /* Micro-interactions */
--duration-normal: 200ms;     /* Standard transitions */
--duration-slow: 300ms;       /* Emphasis, reveals */
--duration-slower: 500ms;     /* Complex animations */
```

### Easing Functions
```css
/* Enter: Start fast, end slow */
--ease-out: cubic-bezier(0, 0, 0.2, 1);

/* Exit: Start slow, end fast */
--ease-in: cubic-bezier(0.4, 0, 1, 1);

/* Move: Smooth acceleration and deceleration */
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

/* Bounce: Playful overshoot */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
```

### When to Animate
```
✓ Do animate:
  - State changes (hover, focus, active)
  - Content appearing/disappearing
  - Navigation transitions
  - Loading states
  - Success/error feedback

✗ Don't animate:
  - Critical information
  - High-frequency updates
  - Accessibility-critical content
  - When prefers-reduced-motion is set
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Psychological Patterns

### Persuasive Design

#### Social Proof
```
┌─────────────────────────────────────┐
│ ⭐⭐⭐⭐⭐ 4.8 (2,341 reviews)        │
│                                     │
│ "This changed how I work!" - Sarah  │
│                                     │
│ 👥 50,000+ professionals trust us   │
└─────────────────────────────────────┘
```

#### Scarcity & Urgency
```
┌─────────────────────────────────────┐
│ ⚡ Only 3 left in stock             │
│ 🕐 Sale ends in 2:34:15            │
│ 👀 12 people viewing this now      │
└─────────────────────────────────────┘
```
**Use ethically**: Only show real data

#### Progress & Completion
```
Profile Strength: ████████░░ 80%

Complete your profile:
☑ Add photo
☑ Verify email
☐ Connect LinkedIn (+10%)
☐ Add work history (+10%)
```

### Reducing Cognitive Load

#### Progressive Disclosure
```
Basic Options:
☑ Enable notifications

[▼ Advanced Options]
  └─ Frequency: [Daily ▼]
  └─ Email digest: [On ▼]
  └─ Push notifications: [Off ▼]
```

#### Smart Defaults
```
Good: Pre-select most common option
      [●] Standard Shipping (3-5 days) - Free
      [ ] Express (1-2 days) - $9.99

Bad:  Force user to choose
      [ ] Standard Shipping (3-5 days) - Free
      [ ] Express (1-2 days) - $9.99
```

#### Chunking Information
```
Bad:  Phone: 1234567890
Good: Phone: (123) 456-7890

Bad:  Card: 4111111111111111
Good: Card: 4111 1111 1111 1111
```

---

## Error Prevention & Recovery

### Inline Validation Messages
```
Good error messages:
✗ "Password must be at least 8 characters"
✗ "Please enter a valid email address"
✗ "This username is already taken. Try: john_doe_42"

Bad error messages:
✗ "Invalid input"
✗ "Error"
✗ "Please try again"
```

### Confirmation Patterns

#### Destructive Actions
```
┌─────────────────────────────────────────┐
│ Delete "Project Alpha"?                 │
│                                         │
│ This will permanently delete all        │
│ 47 files and 12 collaborators will      │
│ lose access.                            │
│                                         │
│ Type "Project Alpha" to confirm:        │
│ [_______________________________]       │
│                                         │
│              [Cancel]  [Delete]         │
└─────────────────────────────────────────┘
```

#### Undo Pattern (Preferred)
```
┌──────────────────────────────────────────┐
│ ✓ Item deleted                    [Undo] │
└──────────────────────────────────────────┘
        ↓ (after 5 seconds)
      Auto-dismiss, action permanent
```

### Form Recovery
- Auto-save drafts every 30 seconds
- Warn before leaving with unsaved changes
- Persist form data in localStorage
- Allow recovering from accidental navigation

---

## Data Visualization

### Chart Selection Guide
```
Comparison:          Bar chart (horizontal/vertical)
Trend over time:     Line chart
Part of whole:       Pie/donut (max 5 segments), stacked bar
Distribution:        Histogram, box plot
Correlation:         Scatter plot
Geographic:          Map
Hierarchical:        Treemap, sunburst
```

### Best Practices
- Start Y-axis at zero (unless showing change)
- Label data directly (avoid legends when possible)
- Use consistent colors across views
- Provide data tables for accessibility
- Interactive tooltips for details

---

## Writing UI Copy

### Principles
1. **Clear over clever**: "Save" not "Preserve your masterpiece"
2. **Concise**: Use fewest words needed
3. **Actionable**: Start buttons with verbs
4. **Helpful**: Explain why, not just what

### Button Labels
```
Good:              Bad:
─────────────────────────
Save               OK
Delete Account     Submit
Add to Cart        Yes
Sign Up Free       Click Here
```

### Error Messages
```
Format: [What happened] + [How to fix it]

"Card declined. Please check your card details or try a different payment method."

"No results found for 'xyz'. Try different keywords or check your spelling."
```

### Empty States
```
Format: [What this shows] + [Why it's empty] + [What to do]

"No notifications yet
You'll see updates here when someone interacts with your posts.
[Create your first post]"
```
