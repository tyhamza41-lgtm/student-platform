# NEXUS Frontend

The NEXUS frontend is a React single-page application for the platform's student, Representative, Association, and Director experiences. It provides campus pages and interactions, role-aware navigation, settings, and a feature-oriented interface to the project's mock services.

> **Prototype status:** The frontend currently reads and writes mock records in browser `localStorage`. It is not connected to a production API or database. See the [root README](../README.md) for the complete project overview and status.

## Frontend Overview

The frontend is responsible for:

- Rendering responsive pages and reusable interface components.
- Routing authenticated users to the appropriate pages and applying client-side role guards.
- Managing mock session state and device-level language/theme preferences.
- Calling asynchronous feature services for posts, events, issues, profiles, comments, reactions, notifications, and activity.
- Persisting prototype records through a centralized mock database.

### Technologies

| Technology | Frontend use |
| --- | --- |
| JavaScript (ES modules) | Application code; no TypeScript build is configured. |
| React 19 | UI components, pages, and providers. |
| Vite 8 | Development server and production bundling. |
| React Router 8 | Single-page routing and route guards. |
| Tailwind CSS 4 | Utility styling, with project-specific theme and design rules in `src/styles/`. |
| Lucide React | Interface icons. |
| Vitest 5, jsdom | Test runner and browser-like test environment. |
| React Testing Library, `user-event`, `jest-dom` | Rendering and interaction tests. |
| ESLint | Linting. |

These are dependencies declared in `package.json` and locked in `package-lock.json`.

## Prerequisites

- **Node.js:** `^20.19.0` or `>=22.12.0`, matching the Vite version in the lockfile.
- **npm:** Used to install dependencies and run the package scripts.
- **Git:** Required to clone the repository.

No database, Docker container, or `.env` file is required to run the frontend prototype.

## Installation and Running

From the **repository root**, run these commands:

```bash
cd frontend
npm install
npm run dev
```

1. `cd frontend` navigates from the repository root into the frontend application directory.
2. `npm install` installs the dependencies defined in `frontend/package.json` and updates the lockfile if dependency resolution requires it. To install strictly from the committed lockfile instead, use `npm ci`.
3. `npm run dev` starts the Vite development server.

Open the local URL printed by Vite in the terminal. The Vite configuration does not override the development server port, so the usual address is [`http://localhost:5173`](http://localhost:5173).

In development, sign in with the email and password of a seeded mock account to preview role-specific experiences, or use the registration page to create a student mock account. Neither is a real authentication flow.

## Available Commands

Run these commands from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the optimized production frontend build in `dist/`. |
| `npm run preview` | Serve the built frontend locally for preview; run `npm run build` first. |
| `npm run lint` | Run ESLint across the frontend project. |
| `npm run test` | Run Vitest in its default interactive watch mode. |
| `npm run test -- --run` | Run Vitest once and exit. |
| `npm run test:watch` | Explicitly start Vitest in watch mode. |

These scripts are defined in `package.json`.

## Frontend Folder Structure

```text
frontend/
├── public/                 # Static public assets
├── src/
│   ├── app/                # Application providers, router, route guards
│   ├── assets/             # Imported fonts, icons, and images
│   ├── components/
│   │   ├── common/         # Shared generic pages and states
│   │   ├── navigation/     # Topbar, sidebar, and mobile navigation
│   │   └── ui/             # Reusable buttons, forms, dialogs, cards, etc.
│   ├── constants/          # Roles, routes, navigation configuration
│   ├── context/            # Authentication, UI, language, and theme contexts
│   ├── features/           # Feature pages, components, services, and tests
│   │   ├── activity/
│   │   ├── associations/
│   │   ├── auth/
│   │   ├── comments/
│   │   ├── director/
│   │   ├── events/
│   │   ├── feed/
│   │   ├── issues/
│   │   ├── notifications/
│   │   ├── posts/
│   │   ├── profiles/
│   │   ├── reactions/
│   │   ├── representatives/
│   │   ├── settings/
│   │   ├── students/
│   │   └── users/
│   ├── hooks/              # Shared React hooks
│   ├── layouts/            # Shared and role-specific application shells
│   ├── mocks/
│   │   ├── data/           # Collection-level seed data exports
│   │   ├── mockDatabase.js # Versioned localStorage mock repository
│   │   └── seedData.js     # Canonical seed dataset and status constants
│   ├── services/           # Reserved API integration area; not used by current workflows
│   ├── styles/             # Tailwind entry point and theme overrides
│   └── utils/              # Shared formatting and locale helpers
├── tests/                  # Shared test setup and authentication fixtures
├── package.json
├── package-lock.json
└── vite.config.js
```

Feature directories are the main place to find a workflow's pages, components, service methods, and colocated tests. Shared presentation pieces belong in `src/components/`; common roles, routes, and display helpers live outside individual features.

## Frontend Architecture

### Application startup and routing

`src/main.jsx` applies saved preferences and mounts the React application. `src/app/providers.jsx` wraps the router with authentication, UI, and preferences providers. `src/app/router.jsx` declares public and authenticated routes. `src/app/RouteGuards.jsx` provides authentication, role, and Representative guards.

The signed-in shell is built from layouts and shared navigation components. Individual feature pages render within that shell, with smaller UI elements reused from `src/components/ui/`.

### Context and preferences

- `AuthContext` holds the current mock user and exposes login/logout operations.
- `UIContext` supplies shared interface state.
- `PreferencesContext` stores the selected language and theme. It sets the document language and direction (`rtl` for Arabic) and saves preferences on the device.

### Feature services and mock data

Feature services expose asynchronous reads and mutations. The current services use `src/mocks/mockDatabase.js`, rather than a production API. `src/mocks/seedData.js` is the canonical initial dataset; `src/mocks/data/` contains collection-level exports used by existing code.

The mock database initializes from the seed on first access, returns cloned records, and applies writes through transactions that validate the database before saving. Its versioned data envelope is stored in browser `localStorage` under `student-platform.mock-database.v1`. The development mock session and user preferences use separate localStorage entries.

The frontend contains a `src/services/` directory, but feature workflows currently access the mock database through their feature services. There is no active connection to a backend API.

## Current Limitations

- **Mock persistence only:** `localStorage` is local to the browser profile/device, can be inspected or changed by the user, and is not a secure database.
- **No production backend:** No server API or application database is connected to this frontend.
- **No real authentication:** Seeded mock credentials are development-only; client route guards and service checks are not a server-side security boundary.
- **Registration is mock-only:** Student registration creates a browser-local mock account; Association accounts are managed through the Director workflow. There is no backend registration or real authentication.
- **Image storage is prototype-only:** User-supplied profile, post, and event images are handled in the browser and saved with mock records, not in secure server-side storage.
- **Translations are partial:** English, French, and Arabic are available, but untranslated strings fall back to English.

Production deployment requires a backend that provides real authentication, server-side authorization, durable persistence, and an appropriate secure image-storage solution.

## Development Workflow

1. **Start the app:** From the repository root, follow the three commands in [Installation and Running](#installation-and-running).
2. **Change a page or component:** Find the relevant feature under `src/features/`. Use `src/components/` for UI that is shared across features.
3. **Change data behavior:** Review the feature service and existing mock database helpers first. Keep feature reads and writes in the service layer rather than mutating seed exports from a component.
4. **Update tests:** Add or update focused tests alongside the feature code, using the shared setup and fixtures under `tests/`.
5. **Run checks:** Run `npm run test -- --run` and `npm run lint` from `frontend/`.
6. **Build:** Run `npm run build`; use `npm run preview` to inspect the generated build locally.

The root [`README.md`](../README.md) describes the full NEXUS project, user roles, feature status, and backend roadmap.
