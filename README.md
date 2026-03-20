# Cloud Service Monitor

A React-based dashboard for monitoring cloud service health and managing incidents in real time. Built with Material UI and a GraphQL-style mock API.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Role-Based Access Control](#role-based-access-control)
- [Mock API](#mock-api)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Testing](#testing)
- [Performance](#performance)

---

## Overview

Cloud Service Monitor provides a centralized view of cloud infrastructure health and incident management. It simulates a realistic production environment with a stateful mock API — including delayed responses, paginated results, and mutation side effects.

The app supports three user roles (Admin, Operator, Viewer) switchable at runtime via a header control, making it straightforward to demo and test different permission levels.

---

## Features

### Services Dashboard

- Grid view of monitored services (Email, Drive, CRM, Chat)
- Per-service: health status, uptime %, open incident count, last check timestamp
- Skeleton loaders on initial fetch

### Incident Management

- Paginated incident table (10 per page) with total count
- Full-text search across incident titles
- Multi-filter by severity, status, and service
- Create new incidents (Admin only)
- Acknowledge and Resolve actions with role/status guards
- Side panel with full incident details and editable notes
- Optimistic UI updates with automatic rollback on error

### General

- Auto-refresh every 30 seconds (toggleable)
- Manual refresh button
- Toast notifications for all user actions
- Error boundaries with retry capability
- Fully accessible — WCAG AA compliant color contrast

---

## Tech Stack

| Layer             | Library         | Version |
| ----------------- | --------------- | ------- |
| UI Framework      | React           | 18.2    |
| Component Library | Material UI     | 5.15    |
| CSS-in-JS         | Emotion         | 11.11   |
| Build Tool        | Vite            | 5.0     |
| Test Runner       | Vitest          | 2.1     |
| Component Testing | Testing Library | 15.0    |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install & Run

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev
```

### Other Scripts

```bash
npm run build       # Production build → dist/
npm run preview     # Serve the production build locally
npm run test        # Run all tests once
npm run test:watch  # Run tests in watch mode
```

---

## Project Structure

```
src/
├── App.jsx                        # Root: theme, providers, error boundary
├── main.jsx                       # React DOM entry point
│
├── components/
│   ├── layout/
│   │   ├── Header.jsx             # Nav bar: role switcher, refresh controls
│   │   └── TabLayout.jsx          # Tab container
│   ├── services/
│   │   ├── ServicesTab.jsx        # Services grid view
│   │   └── ServiceCard.jsx        # Individual service card
│   ├── incidents/
│   │   ├── IncidentsTab.jsx       # Incidents view (lazy-loaded)
│   │   ├── FilterBar.jsx          # Severity / status / service filters
│   │   ├── IncidentTable.jsx      # Paginated incident table
│   │   ├── IncidentSidePanel.jsx  # Incident detail + notes panel
│   │   └── NewIncidentDialog.jsx  # Create incident form
│   ├── cells/
│   │   └── CellRenderer.jsx       # Table cell type dispatcher
│   └── common/
│       ├── StatusChip.jsx         # Open / Acknowledged / Resolved badge
│       ├── SeverityBadge.jsx      # Critical / High / Medium / Low badge
│       ├── ServiceChip.jsx        # Service name tag
│       ├── RelativeTime.jsx       # "2 hours ago" display
│       ├── SkeletonCard.jsx       # Loading placeholder
│       └── ErrorFallback.jsx      # Error boundary fallback UI
│
├── context/
│   ├── RoleContext.jsx            # Current user role + setter
│   └── DashboardContext.jsx       # Active tab, snackbar, auto-refresh state
│
├── hooks/
│   ├── useIncidents.js            # Incidents data, pagination, filters
│   └── useAutoRefresh.js          # 30s interval manager
│
├── config/
│   └── dashboardConfig.js         # Tabs, columns, filters, actions, colors
│
├── constants/
│   └── enums.js                   # Role, IncidentStatus, Severity enums
│
├── utils/
│   └── roleUtils.js               # hasRole(), actionApplies(), getAvailableActions()
│
├── mock/
│   └── mockApi.js                 # Stateful mock API (4 services, 17 incidents)
│
└── test/
    ├── setup.js
    ├── roleUtils.test.js
    ├── useIncidents.test.js
    ├── FilterBar.test.jsx
    ├── CellRenderer.test.jsx
    ├── notes.test.jsx
    ├── optimisticUpdate.test.jsx
    └── utils.jsx                  # Shared test render helpers
```

---

## Role-Based Access Control

Switch roles at runtime using the **Role** selector in the top-right of the header.

| Capability            | Admin | Operator | Viewer |
| --------------------- | :---: | :------: | :----: |
| View Services tab     |  ✅   |    ✅    |   ✅   |
| View Incidents tab    |  ✅   |    ✅    |   ❌   |
| Acknowledge incidents |  ✅   |    ✅    |   ❌   |
| Resolve incidents     |  ✅   |    ✅    |   ❌   |
| Edit incident notes   |  ✅   |    ✅    |   ❌   |
| Create new incidents  |  ✅   |    ❌    |   ❌   |

Permissions are enforced in two places: tab visibility (via `dashboardConfig.tabs[].roles`) and action availability (via `getAvailableActions()` in `src/utils/roleUtils.js`).

---

## Mock API

The mock API (`src/mock/mockApi.js`) simulates a GraphQL-style backend with realistic network delays and module-level state that persists across calls within a session.

### Simulated Services

| Service | Status   | Uptime | Open Incidents |
| ------- | -------- | ------ | -------------- |
| Email   | Healthy  | 99.9%  | 1              |
| Drive   | Healthy  | 99.7%  | 0              |
| CRM     | Degraded | 94.2%  | 3              |
| Chat    | Down     | 0%     | 5              |

### Available Operations

**Queries**

| Operation                                   | Delay | Description                                         |
| ------------------------------------------- | ----- | --------------------------------------------------- |
| `getServices()`                             | 800ms | All services with refreshed `lastChecked` timestamp |
| `getIncidents({ filters, page, pageSize })` | 600ms | Paginated + filtered incident list                  |
| `getIncident(id)`                           | 300ms | Single incident by ID                               |

**Mutations**

| Operation                 | Delay | Description                                    |
| ------------------------- | ----- | ---------------------------------------------- |
| `acknowledgeIncident(id)` | 300ms | Transitions Open → Acknowledged                |
| `resolveIncident(id)`     | 300ms | Transitions Open/Acknowledged → Resolved       |
| `updateNotes(id, notes)`  | 500ms | Updates notes on an incident                   |
| `createIncident(data)`    | 400ms | Creates a new incident, updates service counts |

The API also exports `__resetMockState()` to restore initial data — used in tests via `beforeEach`.

---

## Architecture

### State Management

The app uses React Context + custom hooks — no Redux or external state library.

```
RoleContext        → current role, setRole
DashboardContext   → activeTab, snackbar, autoRefreshEnabled
useIncidents       → incidents[], pagination, filters, loading states
useAutoRefresh     → interval-based refresh trigger
```

### Data Flow

```
mockApi (module state)
    ↓ async calls
useIncidents hook
    ↓ state + callbacks
IncidentsTab
    ├── FilterBar       (updates filters → hook re-fetches)
    ├── IncidentTable   (displays rows, triggers actions)
    ├── IncidentSidePanel (reads/writes single incident)
    └── NewIncidentDialog (creates, prepends via addIncidentLocally)
```

### Key Design Decisions

**Optimistic updates** — mutations call `updateIncidentLocally()` before the API resolves. If the call fails, state rolls back and a snackbar error is shown. This makes actions feel instant.

**Dual loading states** — `useIncidents` tracks `loading` (hard load — clears the table) separately from `backgroundLoading` (soft refresh — keeps content visible). Auto-refresh uses the background variant to avoid jarring resets every 30 seconds.

**Stable refs for pagination** — page number and filters are held in refs inside `useIncidents` to prevent stale closures when the fetch function is called from inside intervals or async chains.

**Lazy-loaded IncidentsTab** — the entire incidents feature (table, filters, side panel, dialog) is split into its own JS chunk via `React.lazy()`. Viewer-role users never download this code.

**Configuration-driven permissions** — tab visibility, available actions, filter options, and table columns all derive from `src/config/dashboardConfig.js`. Adding a new tab or action requires only a config change.

---

## Configuration

All dashboard behaviour is controlled from `src/config/dashboardConfig.js`:

```js
dashboardConfig.tabs; // Which tabs exist and who can see them
dashboardConfig.incidentTable; // Column definitions and page size
dashboardConfig.filters; // Filter controls and their options
dashboardConfig.actions; // Available actions per role and status
dashboardConfig.sidePanel; // Side panel section layout
dashboardConfig.autoRefresh; // Refresh interval (default: 30 000 ms)
```

Color palettes are co-located in the same file:

```js
severityColors; // Critical, High, Medium, Low
statusColors; // Open, Acknowledged, Resolved
serviceColors; // Email, Drive, CRM, Chat
serviceStatusColors; // Healthy, Degraded, Down
```

---

## Testing

Tests live in `src/test/` and run with Vitest + Testing Library.

```bash
npm run test          # single run
npm run test:watch    # watch mode
```

### Test Coverage

| File                        | What it tests                                                                    |
| --------------------------- | -------------------------------------------------------------------------------- |
| `roleUtils.test.js`         | `hasRole`, `actionApplies`, `getAvailableActions` — all role/status combinations |
| `useIncidents.test.js`      | Filter reset, background refresh, optimistic update isolation                    |
| `FilterBar.test.jsx`        | Filter chip rendering, Clear All, individual chip removal                        |
| `CellRenderer.test.jsx`     | Cell type rendering (text, chip, badge, link, relativeTime)                      |
| `notes.test.jsx`            | Notes edit / save / cancel flow in side panel                                    |
| `optimisticUpdate.test.jsx` | Immediate local update, rollback on API error                                    |

The mock API is replaced with `vi.mock()` in tests. `__resetMockState()` is called in `beforeEach` to ensure test isolation.

---

## Performance

Production build output (via `npm run build`):

| Chunk          | Size (gzip) | Notes                                 |
| -------------- | ----------- | ------------------------------------- |
| `vendor-mui`   | ~142 KB     | MUI + Emotion — cached across deploys |
| `index`        | ~10 KB      | App code                              |
| `IncidentsTab` | ~7.5 KB     | Loaded on demand                      |
| `vendor-react` | —           | Included in MUI chunk                 |

Lighthouse scores (production build):

| Category       | Score |
| -------------- | ----- |
| Performance    | 100   |
| Accessibility  | 96    |
| Best Practices | 100   |
| SEO            | 100   |
