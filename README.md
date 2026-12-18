# NEXUS – Student Platform

![NEXUS logo](frontend/public/nexus-logo.png)

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest 5](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)

NEXUS is a student-oriented web platform prototype for campus communication, activities, events, and class issue reporting. It brings students, student representatives, associations, and administration into one shared interface.

> **Project status:** The working application is a React frontend prototype. Its interactive workflows use seeded mock records and browser `localStorage`; a production backend and real authentication have not been implemented.

## About the Project

Information about campus life, student activities, and problems affecting a class can be spread across separate channels. NEXUS explores a unified digital environment where members of an educational institution can share updates, participate in events, find one another, and follow reported issues.

The current implementation focuses on role-specific frontend workflows and a reusable mock service layer. It is intended to demonstrate and validate product behavior; it is not yet a production service or a secure system of record.

## Features

| Feature | What it does | Who can use it |
| --- | --- | --- |
| Role-specific workspaces | Shows navigation and management areas appropriate to the signed-in mock account. | Students, Representatives, Associations, Directors |
| Campus feed and posts | Browses published posts. Representatives can publish class posts; Association and Director accounts can publish posts. Authors can manage their own posts, and Directors can remove posts. | All roles can browse; publishing and management depend on role and ownership |
| Reactions and comments | Adds or removes Like/Dislike reactions on posts and supports comments on posts and class issues. Users can delete their own comments; Directors can moderate comments. | All active account types |
| Events and participation | Lists published campus events. Students can register for eligible upcoming events and cancel their registration. | Students; Associations manage their own events |
| Association event management | Creates, edits, and deletes the Association's events, and views registration details for its own events. | Association |
| Class issue reporting | Creates class issue reports and displays their current status: Pending, Viewed, In progress, or Resolved. | Representatives create reports; authenticated users can browse and comment |
| Issue review and owner controls | Opening a pending issue in the Director workspace marks it Viewed. Directors can update progress and remove issues. Representatives can edit their own Pending issues and delete their own issues; service checks enforce ownership. | Directors and the owning Representative, within their respective permissions |
| Director dashboard | Shows overview counts and links to account, association, representative, and issue management workflows. | Director |
| Account and Representative administration | Manages eligible student/Association accounts; assigns or deactivates Representatives. A class can have up to three active Representatives. | Director |
| Profiles and profile photos | Displays public profile information and lets users edit their own name, biography, phone number, and avatar. Profile images are processed in the browser. | All signed-in users |
| People search | Searches account names and opens the selected public profile. | Signed-in users |
| Notifications | Stores recipient-specific mock notifications for supported post, event, and issue actions. Read state is managed per recipient. | All signed-in users |
| My Activity | Shows the signed-in user's activity, with categories determined by account type. | All signed-in users; available categories vary |
| Language, direction, and theme | Offers English, French, and Arabic preferences. Arabic sets RTL direction; other languages use LTR. Light and dark themes are available. Preferences are saved on the device. | All users of the device |
| Responsive navigation | Uses a desktop sidebar and mobile navigation/actions within the shared application shell. | All signed-in users |

Some translations fall back to English when a string has no French or Arabic entry. The sign-in page accepts credentials for seeded mock accounts, and students can create a student account through the mock registration flow. Neither provides real authentication or backend persistence.

## User Roles and Permissions

A Representative is **not a separate authentication role**. It is a Student account with an active Representative designation and additional permissions. The role and ownership rules below describe the current frontend mock services.

| Account type | Current capabilities |
| --- | --- |
| **Student** | Browses posts, events, and class issues; reacts to posts, comments, registers for eligible events, and manages their own profile and activity. Students do not create class issue reports or representative posts. |
| **Student Representative** | Has Student capabilities plus class-representative tools, including publishing class posts and creating class issues. Can edit only their own issues while status is Pending, and can delete only their own issues. Assignment/activity checks are performed in the service layer. |
| **Association** | Browses and participates in the campus feed; publishes and manages its own posts; creates, edits, and deletes its own events; and views registrations for its own events. |
| **Director** | Uses the administration dashboard to manage eligible accounts and Association profiles, assign/deactivate Representatives, review class issues, update issue statuses, and remove issues. Director issue deletion retains the existing platform notification workflow. |

Route guards and service-level checks implement these rules for the prototype. Because records and mock sessions are stored in the browser, these checks are **not a substitute for server-side authorization**.

## Technology Stack

| Technology | Use in this project |
| --- | --- |
| JavaScript (ES modules) | Application and service implementation; the project does not currently use TypeScript. |
| React 19 | Component-based user interface. |
| Vite 8 | Development server and production build. |
| React Router 8 | Client-side routing and route guards. |
| Tailwind CSS 4 | Utility-based styling, integrated through `@tailwindcss/vite`; project CSS adds theme and design-system rules. |
| Lucide React | Interface icons. |
| Vitest 5 | Test runner. |
| React Testing Library, `user-event`, and `jest-dom` | DOM-level component and interaction tests. |
| jsdom | Browser-like test environment. |
| ESLint | JavaScript and React code checks. |
| `clsx` and `tailwind-merge` | Conditional class composition and Tailwind class merging. |

The versions above reflect the installed dependency versions in `frontend/package-lock.json`. The manifest is maintained in `frontend/package.json`.

## Project Architecture

The frontend is organized by feature. Page components compose shared UI and navigation; feature services encapsulate asynchronous data access and mock business rules.

At startup, `frontend/src/main.jsx` applies saved preferences and mounts the application providers. The provider tree supplies authentication/session state, UI state, and language/theme preferences. `frontend/src/app/router.jsx` defines routes; `RouteGuards.jsx` protects authenticated, role-specific, and Representative routes.

```text
.
├── backend/
│   └── prisma/                 # Database scaffold; not connected to the app
├── docs/                       # Initial requirements and design documents
├── frontend/
│   ├── public/                 # Static assets, including the project logo
│   ├── src/
│   │   ├── app/                # Providers, router, route guards
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── navigation/
│   │   │   └── ui/             # Reusable buttons, forms, dialogs, cards, etc.
│   │   ├── constants/          # Roles, routes, navigation configuration
│   │   ├── context/            # Auth, UI, language, and theme contexts
│   │   ├── features/
│   │   │   ├── activity/
│   │   │   ├── associations/
│   │   │   ├── auth/
│   │   │   ├── director/
│   │   │   ├── events/
│   │   │   ├── feed/
│   │   │   ├── issues/
│   │   │   ├── notifications/
│   │   │   ├── posts/
│   │   │   ├── profiles/
│   │   │   ├── reactions/
│   │   │   ├── representatives/
│   │   │   ├── settings/
│   │   │   ├── students/
│   │   │   └── users/
│   │   ├── layouts/            # Shared and role-oriented layouts
│   │   ├── mocks/
│   │   │   ├── data/           # Collection-level seed data exports
│   │   │   ├── mockDatabase.js # Versioned localStorage mock repository
│   │   │   └── seedData.js     # Canonical seed dataset and status constants
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── tests/                  # Shared test setup and auth fixtures
│   ├── package.json
│   └── vite.config.js
├── infrastructure/
│   ├── deployment/
│   └── docker/                 # Placeholder directories
├── tests/
│   ├── e2e/                    # Placeholder directory
│   ├── integration/            # Placeholder directory
│   └── test-cases.md           # Test-case template
└── README.md
```

Feature folders may contain pages, components, services, and colocated tests. The main data collections include users, classes, Associations, posts, comments, reactions, events, registrations, issues, and notifications.

## Current Data Architecture and Backend Status

The current client uses a centralized seeded mock database:

- `frontend/src/mocks/seedData.js` defines the canonical seed records and shared status constants.
- Feature services under `frontend/src/features/` provide asynchronous reads and mutations. They validate input and apply mock ownership and role rules before changing records.
- `frontend/src/mocks/mockDatabase.js` clones records, applies mutations to a transaction draft, checks database integrity, and persists the resulting versioned envelope to browser `localStorage` under `student-platform.mock-database.v1`.
- The mock authentication session is development-only and stored separately. Language and theme preferences are also saved in `localStorage`.
- Some user-supplied profile, post, and event images are converted to browser data URLs and saved with the mock records.

This service boundary gives the frontend a place to replace mock operations with API calls later, but **the current application does not connect to a production API or database**.

The repository includes an initial Prisma PostgreSQL datasource declaration, a placeholder Prisma seed file, and a Docker Compose PostgreSQL service. The Prisma schema currently defines no application models, and there is no implemented backend application or API endpoint. These resources are not used by the running frontend; starting PostgreSQL is not required for local development.

`localStorage` is prototype persistence, not a secure database. Browser data can be inspected or changed by the user and is not shared across devices. Production use requires, at minimum, a backend with real authentication, server-side authorization and ownership checks, durable database persistence, and secure image storage. The current mock login is not real authentication.

## Installation and Setup

### Frontend-specific setup

The runnable application is in `frontend/`. For its complete prerequisites, folder guide, development workflow, and copy-paste installation steps, see the dedicated [frontend README](frontend/README.md). The summary below is provided for quick orientation.

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (required by the Vite version in the lockfile).
- npm.
- Git.

### Get the project and install frontend dependencies

```bash
git clone https://github.com/tyhamza41-lgtm/student-platform.git
cd student-platform/frontend
npm ci
```

### Run the development server

```bash
npm run dev
```

Vite prints the local URL when the server starts (normally `http://localhost:5173`). Use the email and password of a seeded mock account to explore its role-specific UI, or create a student account through the registration page.

### Run tests and quality checks

```bash
# Run the automated tests once
npm run test -- --run

# Run ESLint
npm run lint
```

### Build and preview

```bash
npm run build
npm run preview
```

`preview` serves the production build locally; it is not a production hosting service.

All commands above are run from `frontend/`. The frontend prototype does not require the optional PostgreSQL container or a `.env` file.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create the production frontend build. |
| `npm run lint` | Run ESLint over the frontend project. |
| `npm run test` | Run Vitest; by default, Vitest uses its interactive watch mode. |
| `npm run test -- --run` | Run the Vitest suite once and exit. |
| `npm run test:watch` | Explicitly start Vitest in watch mode. |
| `npm run preview` | Preview the already-built frontend locally. |

These scripts are defined in `frontend/package.json`.

## Testing

The frontend uses Vitest with jsdom. React Testing Library, `user-event`, and `jest-dom` support component rendering and interaction assertions. Test files are colocated with feature code (for example, in `frontend/src/features/`) with shared fixtures and setup under `frontend/tests/`.

The existing suite covers UI components, authentication and route guards, feature services, authorization/ownership rules, and user workflows such as posts, events, issues, profiles, and notifications. The root `tests/e2e/` and `tests/integration/` directories are currently placeholders; they do not contain configured end-to-end or integration suites.

## Project Status and Future Development

### Currently implemented

- Role-aware React frontend and development-only mock sign-in.
- Posts, reactions, and comments.
- Association-managed events and student event registration.
- Representative class issue reporting and Director issue review/status management.
- Profiles, people search, notifications, and My Activity.
- Browser-persisted mock data, English/French/Arabic language selection, Arabic RTL, and light/dark themes.
- Frontend tests, linting, and production build scripts.

### Future development

- Select and implement a backend framework and API.
- Define application database models and migrations, then connect the frontend services to persistent server-side storage.
- Implement real authentication and enforce authorization on the server.
- Move profile, post, and event image storage to an appropriate secure service.
- Add API-backed account registration and expand automated integration/end-to-end coverage.

The design documents under [`docs/`](docs/) are initial planning material and include placeholders; they may not describe the current frontend implementation. The source code is the authoritative reference for current behavior:

- [Architecture notes](docs/architecture.md)
- [API documentation draft](docs/api-documentation.md)
- [Database design draft](docs/database-design.md)
- [Requirements draft](docs/cahier-des-charges.md)

## Screenshots

No application screenshots are currently checked into the repository. The logo and building image in `frontend/public/` are static assets, not screenshots of the application. Add screenshots here after capturing the running interface.

## Contribution and License

No `CONTRIBUTING.md` or contribution policy is currently present, so no external contribution process is documented.

The root `LICENSE` file says that a license is yet to be selected. **No project license has been specified**; do not assume that the repository is released under an open-source license.
