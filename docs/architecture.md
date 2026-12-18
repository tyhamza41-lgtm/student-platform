# Architecture

## Current system

NEXUS is currently a React single-page application in `frontend/`, built with Vite and
React Router. It runs without a backend. The `backend/` and `infrastructure/` directories
are scaffolding only; the Prisma schema has no application models, and no API server or
database migration is connected to the frontend.

The application starts in `frontend/src/main.jsx`. Providers supply authentication,
interface state, and language/theme preferences. `frontend/src/app/router.jsx` defines
the application routes, while `frontend/src/app/RouteGuards.jsx` applies client-side
authentication, role, and Representative checks.

Feature pages and components live under `frontend/src/features/`. Their asynchronous
services currently read and mutate the mock database. Shared UI components, role and
route constants, contexts, and styles live in their respective top-level `src/`
directories.

## Mock data and persistence

`frontend/src/mocks/seedData.js` defines the initial records. The versioned mock database
in `frontend/src/mocks/mockDatabase.js` clones reads, validates transactional mutations,
and persists a version-4 envelope in browser `localStorage` under
`student-platform.mock-database.v1`. The mock authentication session and user
preferences are stored separately.

Feature services implement prototype validation and ownership rules for users, classes,
Associations, posts, comments, reactions, events, registrations, Class Issues, and
notifications. These checks and route guards run in the browser and are not security
boundaries. Browser storage is user-editable, device-local, and unsuitable as a
production system of record.

Profile, post, and event images are handled in the browser; mock records may contain
data URLs. A production integration needs server-side validation and a secure image
storage strategy.

## Notifications and Class Issues

Post, event, and Class Issue services create notifications as part of the corresponding
mock database transaction. Director moderation deletion retains notification snapshots;
event deletion also removes event registrations in the same transaction. Notification
listing and read-state updates check that the requesting user owns the recipient record.

Class Issue pages and routes are implemented. Representatives can submit issues and
edit their own pending issues; the Director workflow updates status and can moderate
issues. The UI invokes the feature services rather than independently creating
moderation notifications.

## Testing and backend readiness

The frontend test suite uses Vitest, jsdom, and React Testing Library. It verifies
components, service behavior, route guards, and mock workflows, but is not a substitute
for browser end-to-end testing. The root `tests/e2e/` and `tests/integration/`
directories are placeholders and no E2E runner is configured.

Backend integration should replace feature-service mock operations with API calls and
move identity, authorization, ownership validation, persistence, and file validation
to the server. The frontend `src/services/` directory is reserved for that integration;
it does not currently provide a functioning API client.
