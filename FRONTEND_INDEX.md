# VitaFlow Monitor - Frontend Index

This document tracks all frontend components, their status, and their relationship to backend requirements.

## Project Overview

**Tech Stack:**
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- Lucide React (icons)

**Design Reference:** `Frames_minutes/` folder contains UI screenshots

---

## Component Status Legend

| Status | Meaning |
|--------|---------|
| Built | Component is complete and functional |
| Partial | Component exists but needs work |
| Planned | Component is designed but not built |
| - | Not applicable |

---

## Project Structure

```
vitaflow-app/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Header.tsx           # Top navigation bar
│   │   │   └── MainLayout.tsx       # Main app layout wrapper
│   │   ├── modals/
│   │   │   ├── TimeRangeModal.tsx   # Date/time filter modal
│   │   │   └── SettingsModal.tsx    # Patient profile & settings
│   │   ├── dashboard/
│   │   │   ├── Dashboard.tsx        # Main dashboard view
│   │   │   ├── AddEntryPanel.tsx    # Left panel - entry forms
│   │   │   ├── LogPanel.tsx         # Right panel - log history
│   │   │   ├── StatsCards.tsx       # Stats card grid
│   │   │   └── tabs/
│   │   │       ├── AIVoiceTab.tsx   # AI voice/text entry
│   │   │       ├── IntakeTab.tsx    # Intake entry form
│   │   │       ├── OutputTab.tsx    # Output entry form
│   │   │       ├── VitalsTab.tsx    # Vitals entry form
│   │   │       ├── MedsTab.tsx      # Medications entry form
│   │   │       └── SleepTab.tsx     # Sleep entry form
│   │   └── ui/
│   │       ├── Button.tsx           # Reusable button component
│   │       ├── Input.tsx            # Reusable input component
│   │       ├── Modal.tsx            # Reusable modal wrapper
│   │       └── Card.tsx             # Reusable card component
│   ├── context/
│   │   ├── ThemeContext.tsx         # Light/dark mode state
│   │   ├── PatientContext.tsx       # Patient data context
│   │   └── FilterContext.tsx        # Time range filter state
│   ├── data/
│   │   ├── mockPatient.ts           # Mock patient profile
│   │   ├── mockSettings.ts          # Mock patient settings
│   │   ├── mockStats.ts             # Mock dashboard stats
│   │   └── mockLogs.ts              # Mock log entries
│   ├── hooks/
│   │   ├── useTheme.ts              # Theme toggle hook
│   │   └── useTimeRange.ts          # Time range hook
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces
│   ├── utils/
│   │   └── dateUtils.ts             # Date formatting utilities
│   ├── App.tsx                      # Main app component
│   ├── main.tsx                     # Entry point
│   └── index.css                    # Global styles + Tailwind
└── package.json
```

---

## Components Status

### Layout Components

| Component | Status | Description | Backend Dependency |
|-----------|--------|-------------|-------------------|
| `Header.tsx` | Built | Sticky top nav with logo, filter button, theme toggle, settings | None |
| `MainLayout.tsx` | Built | Wraps entire app, handles theme class | None |

### Modal Components

| Component | Status | Description | Backend Dependency |
|-----------|--------|-------------|-------------------|
| `TimeRangeModal.tsx` | Built | Date range picker with Apply/Reset | Affects all log API calls |
| `SettingsModal.tsx` | Built | Patient profile & medical settings | `GET/PUT /api/patient/:id/settings` |

### Dashboard Components

| Component | Status | Description | Backend Dependency |
|-----------|--------|-------------|-------------------|
| `Dashboard.tsx` | Built | Main dashboard layout | None |
| `AddEntryPanel.tsx` | Built | Left panel with tabbed entry forms | None |
| `LogPanel.tsx` | Built | Right panel showing log history | All log GET endpoints |
| `StatsCards.tsx` | Built | Grid of stat cards | `GET /api/patient/:id/dashboard/summary` |

### Entry Tab Components

| Component | Status | Description | Backend Dependency |
|-----------|--------|-------------|-------------------|
| `AIVoiceTab.tsx` | Built | Free-text/voice entry | `POST /api/ai/process-text` |
| `IntakeTab.tsx` | Built | Food/fluid intake form | `POST /api/patient/:id/intake` |
| `OutputTab.tsx` | Built | Urine/output form | `POST /api/patient/:id/output` |
| `VitalsTab.tsx` | Built | Weight, BP, HR, O2, edema | `POST /api/patient/:id/vitals` |
| `MedsTab.tsx` | Built | Medication logging | `POST /api/patient/:id/medications` |
| `SleepTab.tsx` | Built | Sleep duration/quality | `POST /api/patient/:id/sleep` |

### UI Components

| Component | Status | Description | Backend Dependency |
|-----------|--------|-------------|-------------------|
| `Button.tsx` | Built | Primary/secondary buttons | None |
| `Input.tsx` | Built | Text/number inputs | None |
| `Modal.tsx` | Built | Modal wrapper with backdrop | None |
| `Card.tsx` | Built | Card container | None |

### Context Providers

| Context | Status | Description | Backend Dependency |
|---------|--------|-------------|-------------------|
| `ThemeContext.tsx` | Built | Light/dark mode state | None (localStorage) |
| `PatientContext.tsx` | Built | Patient profile & settings | Patient API endpoints |
| `FilterContext.tsx` | Built | Time range filter state | None |

### Data Files (Mock Data)

| File | Status | Description | Replaced By |
|------|--------|-------------|-------------|
| `mockPatient.ts` | Built | Patient profile data | `GET /api/patient/:id` |
| `mockSettings.ts` | Built | Medical limits & preferences | `GET /api/patient/:id/settings` |
| `mockStats.ts` | Built | Dashboard statistics | `GET /api/patient/:id/dashboard/summary` |
| `mockLogs.ts` | Built | All log entries | Various log GET endpoints |

---

## Features Status

### Core Features

| Feature | Status | Components Involved |
|---------|--------|---------------------|
| Light/Dark Mode Toggle | Built | Header, ThemeContext |
| Time Range Filter | Built | Header, TimeRangeModal, FilterContext |
| Patient Settings Modal | Built | Header, SettingsModal |
| Dashboard Stats Display | Built | Dashboard, StatsCards |
| Log History Display | Built | LogPanel |
| Tabbed Entry Forms | Built | AddEntryPanel, all Tab components |

### Entry Types

| Entry Type | Form Status | Log Display Status |
|------------|-------------|-------------------|
| AI Voice/Text | Built | Built |
| Intake (Food/Fluid) | Built | Built |
| Output (Urine) | Built | Built |
| Vitals | Built | Built |
| Medications | Built | Built |
| Sleep | Built | Built |

### Stats Cards

| Stat Card | Status | Data Source |
|-----------|--------|-------------|
| Net Fluid (IN/OUT) | Built | mockStats → API summary |
| Weight | Built | mockStats → API summary |
| Sleep | Built | mockStats → API summary |
| Edema (L/R) | Built | mockStats → API summary |
| Sodium | Built | mockStats → API summary |
| Protein | Built | mockStats → API summary |
| Fat | Built | mockStats → API summary |
| Calories | Built | mockStats → API summary |

---

## Design Specifications

### Color Palette

**Primary (Orange/Coral):**
- Primary: `#f97316` (orange-500)
- Hover: `#ea580c` (orange-600)

**Light Mode:**
- Background: `#ffffff`
- Surface: `#f8fafc`
- Text Primary: `#0f172a`
- Text Secondary: `#64748b`
- Border: `#e2e8f0`

**Dark Mode:**
- Background: `#0f172a`
- Surface: `#1e293b`
- Text Primary: `#f1f5f9`
- Text Secondary: `#94a3b8`
- Border: `#334155`

### Typography

- Font Family: Inter, system-ui, sans-serif
- Headings: Bold, varying sizes
- Body: Regular 400 weight

### Component Styling

**Buttons:**
- Primary: Orange background, white text, rounded-lg
- Secondary: Transparent/ghost, border

**Inputs:**
- Light: White background, gray border
- Dark: Dark background (#1e293b), darker border

**Cards:**
- Rounded corners (rounded-xl)
- Subtle shadow in light mode
- Border in dark mode

**Modals:**
- Centered on screen
- Dark header bar
- X close button in top-right
- Backdrop blur/dim

---

## Navigation Structure

```
Header (sticky)
├── Logo (VitalFlow + heart icon)
├── Main Nav (center, pill-style)
│   ├── Dashboard (LayoutDashboard icon) - active = orange bg
│   ├── Buddy AI (Bot icon)
│   ├── Trends (TrendingUp icon)
│   └── Logs (FileText icon)
├── Filter Range Button (Calendar icon)
├── Theme Toggle (Sun/Moon icons)
└── Settings (Gear icon)
```

## Dashboard Layout

```
┌─────────────────────────────────────────────────────────┐
│  Add New Entry (45%)        │    Log Panel (55%)        │
│  ┌─────────────────────┐    │    ┌───────────────────┐  │
│  │ Tabs: AI VOICE,     │    │    │ Log (count)       │  │
│  │ INTAKE, OUTPUT,     │    │    │ Time range        │  │
│  │ VITALS, MEDS, SLEEP │    │    │ ─────────────────│  │
│  │ ─────────────────── │    │    │ Daily History     │  │
│  │ Tab Content Area    │    │    │ - Log entries...  │  │
│  └─────────────────────┘    │    └───────────────────┘  │
├─────────────────────────────┴───────────────────────────┤
│  Stats Cards Grid (4 columns)                           │
│  [Net Fluid] [Weight] [Sleep] [Edema]                   │
│  [Sodium]    [Protein] [Fat]  [Calories]                │
├─────────────────────────────────────────────────────────┤
│  Fluid Allowance Section                                │
└─────────────────────────────────────────────────────────┘
```

## Add New Entry Sub-Tabs

| Tab | Icon | Content |
|-----|------|---------|
| AI VOICE | Mic | Text area + Dictate (ghost) + Process (orange) buttons |
| INTAKE | Utensils | Item name + Bot estimate button (blue) + nutrient grid + Save |
| OUTPUT | Droplet | Output type + Volume + Notes + Save |
| VITALS | Activity | Vital Signs section + Swelling Tracker section + Save |
| MEDS | Pill | Medication name + Dosage + Notes + Save |
| SLEEP | Moon | Duration + Quality + Notes + Save |

---

## Modal Specifications

### Time Range Modal
- Title: "Time Range"
- Fields: Start Time, End Time (datetime pickers)
- Actions: Apply Filter (primary), Reset to Today (secondary text)

### Settings Modal
- Title: "Patient Profile & Settings"
- Sections:
  1. **Personal Details**: Name, DOB, Sex
  2. **Medical Limits & Targets**: Max Fluid, Max Sodium, Max Protein, Max Fat, Target Dry Weight
  3. **App Preferences**: Start of Day Hour

---

## Responsive Design Notes

- Mobile-first approach
- Dashboard: Stack panels vertically on mobile
- Stats cards: 2-column grid on mobile, 4-column on desktop
- Modals: Full-width on mobile, centered fixed width on desktop

---

## Future Enhancements (Planned)

| Feature | Priority | Notes |
|---------|----------|-------|
| Buddy AI Chat | Medium | Conversational health assistant |
| Trends Charts | Medium | Historical data visualization |
| Full Logs View | Low | Detailed log browsing/export |
| PWA Support | Low | Offline capability |
| Push Notifications | Low | Medication reminders |

---

## File Change Log

| Date | Files Changed | Description |
|------|---------------|-------------|
| 2026-01-29 | Initial setup | Project scaffolding, all components created |

---

## Notes for Backend Integration

When connecting to backend:

1. **Replace mock imports** in context providers with API calls
2. **Add loading states** to components that fetch data
3. **Add error handling** for failed API calls
4. **Implement optimistic updates** for better UX
5. **Add authentication context** when auth is implemented
6. **Update time calculations** to use patient's day_start_hour setting
