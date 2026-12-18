# NEXUS Frontend / Backend Readiness Audit

## 1. Overall result

**PARTIAL — the frontend prototype and its mock workflows provide a useful
implementation reference, but the project is not ready for API or database
sign-off.** There is no functioning backend, API client, application Prisma
model, migration, or server-side authentication. The most important behavioral
rules are documented and many have mock-service/component tests, but several
permission and data-retention decisions remain open. No runtime, browser, test,
lint, or build verification was performed as part of this source audit.

The audit used the in-repository
[NEXUS Cahier des Charges](./docs/NEXUS-Cahier-des-Charges.md), whose
Version 1.1 normative addendum is chapters 19–29, and the
[requirements traceability matrix](./docs/REQUIREMENTS-TRACEABILITY.md).
Those files identify the Markdown specification as the consolidated
requirements source. The specifically named DOCX/PDF reference files were not
found in the repository; their contents and approval status could therefore
not be independently checked. The Markdown source is used below with that
limitation noted.

## 2. Scope and evidence

Reviewed:

- Requirement and project documents: the Cahier des Charges, traceability
  matrix, final frontend QA/readiness report, architecture, API documentation,
  and database design.
- Frontend route definitions and guards, role/route constants, authentication
  and preference contexts, feature services, relevant form/upload workflows,
  mock data, and mock-database integrity/migration code.
- Frontend package scripts and Vitest configuration, plus backend Prisma
  schema/seed and infrastructure placeholders.

This is a **source and documentation audit**, not a real-browser or live
application audit. No application was started, no test or build command was
run, and no data was changed. The existing QA report describes earlier
browser/test work, but that is historical evidence, not a result produced by
this audit.

## 3. Current architecture

### Frontend

The project is a React SPA built with Vite and React Router. Feature pages call
asynchronous feature services, but those services currently read and mutate
the browser-local mock database rather than an API. The route and guard
definitions are in [router.jsx](./frontend/src/app/router.jsx) and
[RouteGuards.jsx](./frontend/src/app/RouteGuards.jsx).

Representative is not a login role: it is a Student account with an active
representative designation. The principal role values are `STUDENT`,
`ASSOCIATION`, and `DIRECTOR`, as documented in
[roles.js](./frontend/src/constants/roles.js). The route guards implement
client-side authentication, role checks, and representative checks only;
they are not a security boundary.

### Persistence and backend scaffolding

- [mockDatabase.js](./frontend/src/mocks/mockDatabase.js) stores a version-4
  envelope under `student-platform.mock-database.v1` in `localStorage`.
  Reads clone records; `transact` clones, mutates, validates, then writes the
  envelope. It migrates older mock versions 1–3.
- [auth.service.js](./frontend/src/features/auth/auth.service.js) stores the
  current user ID separately in localStorage. Login compares the submitted
  password with the user record; passwords are plaintext in the mock data.
- Language and theme preferences use a separate device-wide localStorage key
  in [PreferencesContext.jsx](./frontend/src/context/PreferencesContext.jsx).
- [api.client.js](./frontend/src/services/api/api.client.js) is empty. The
  inspected feature services use mock database functions; no API request
  integration was found.
- [schema.prisma](./backend/prisma/schema.prisma) configures PostgreSQL but
  defines no application models. The Prisma seed is a placeholder, and the
  migrations directory is empty apart from its placeholder file. There is no
  API server or production database integration.
- The frontend manifest contains Vite/Vitest scripts and React dependencies;
  it does not define a backend or browser-E2E runner. No dependencies were
  installed.

## 4. Existing roles, routes, and workflows

The following is the current frontend route surface. Route presence and
guards were inspected in source; this audit did not exercise them in a browser.

| Area | Route(s) | Current role/workflow |
|---|---|---|
| Authentication | `/login`, `/register` | Shared email/password login; public registration creates Student accounts only. Association first-login password change is at `/association/change-password`. |
| Feed and Posts | `/feed`, `/posts/:postId`, `/posts/:postId/edit` | Authenticated feed and detail routes; active Representatives, Associations, and Directors can create Posts on their role-specific create routes. Edit checks are also enforced in the feature service. |
| Events | `/events`, `/events/:eventId`, `/association/events`, `/association/events/create`, `/association/events/:eventId/edit` | Authenticated browsing; Association event management; Student/Representative registration. |
| Class Issues | `/issues`, `/issues/:issueId`, `/issues/:issueId/edit`, `/issues/create`, `/director/issues`, `/director/issues/:issueId` | Authenticated consultation; active Representatives create/edit; Director-only management routes. |
| Profiles and settings | `/profile`, `/users/:userId`, `/settings` | Own profile editing, public read-only profiles, device-wide language/theme settings. |
| Activity | `/my-activity` | Authenticated private activity view, with categories determined by role/designation. |
| Representative Posts | `/posts/create`, `/my-posts` | Active Representative-only routes. |
| Association Posts | `/association/posts/create`, `/association/posts` | Association-only creation and own-post management routes. |
| Director | `/director/dashboard`, `/director/posts/create`, `/director/students`, `/director/associations`, `/director/representatives`, `/director/issues`, `/director/issues/:issueId` | Director-only dashboard, account/Association/Representative management, Post creation, and Issue moderation. |

### Current service-level workflow rules

- **Accounts:** global unique email; public registration is Student-only and
  requires name, email, password, confirmation, and an existing class.
  Director-created Association accounts are linked to an Association profile
  and require a first password change. Inactive users cannot authenticate.
- **Posts:** only Directors, Associations, and active Representatives may
  create. An active Representative is limited to the assigned class; an
  Association is limited to its own page. Association management is owner-only;
  Directors have separate moderation/deletion ability. Posts can carry optional
  images.
- **Reactions:** LIKE and DISLIKE are mutually exclusive per user/Post. The
  service supports switching and removing reactions and adjusts stored counts.
- **Class Issues:** only an active Representative assigned to a class may
  create for that class. The author can edit only their own PENDING Issue;
  they may delete their own Issue after it leaves PENDING. Directors change
  status; first transition to VIEWED records `viewedAt` and `viewedById`.
  All authenticated role types are accepted for Issue comments.
- **Events:** Associations create/update their own Events and view their own
  registrations. Students, including Representatives, may register only for
  future PUBLISHED Events; duplicate and full-capacity registrations are
  rejected. Phone is required and validated; message is optional. Association
  or Director deletion removes dependent registrations.
- **Representative management:** Director assigns active Student accounts,
  with no more than three active Representatives per class. Assignment updates
  both the student's class and class membership lists; deactivation removes
  the designation while retaining Student membership.
- **Profiles:** editable fields are name, avatar URL, bio, and phone. Public
  profile responses omit email and password. Association profile name/avatar
  are synchronized with the linked user record.
- **Notifications and activity:** notifications are recipient-specific and
  read state is stored. My Activity is derived from source records, not stored
  as a separate activity log.

## 5. Mock data model and preliminary relational view

The seed currently has 10 users, one class, two Associations, four Posts, four
comments, three reactions, two Events, two registrations, three Issues, and no
seed notifications. This is demonstration data, not a production schema or
data-volume estimate.

| Entity | Fields observed in current mock records / services | Relationships and notes |
|---|---|---|
| User | `id`, `name`, `email`, `password`, `role`, `isActive`, `mustChangePassword`, `avatarUrl`; optional `classId`, `associationId`, `bio`, `phone`, `isRepresentative`, `representativeStatus`, `designation`. | Student optionally references Class; Association user references Association. Password is mock-only plaintext and must never be exposed by a production API. |
| Class | `id`, `name`, `institution`, `studentIds[]`, `representativeId`, `activeRepresentativeIds[]`. | User records also have `classId`; membership and designation are duplicated across User and Class arrays. Normalize this rather than persist inconsistent copies. |
| Association | `id`, `name`, `description`, `institution`, `avatarUrl`, `isActive`, `userId`, `accountUserId`. | One linked Association account. `userId` and `accountUserId` are compatibility/duplicate references in the mock. The normative addendum says the Director creation form has no Institution field in the mono-institution MVP. |
| Representative designation | Currently represented by Student fields and Class arrays, not a separate record. | A possible relational assignment entity is an implementation choice, not a confirmed requirement. If used, define whether inactive/history rows are retained; the current specification does not settle designation-history retention. |
| Post | `id`, `authorId`, author name/role/avatar snapshots, `content`, optional `imageUrl`, optional `classId` or `associationId`, `publishedAt`, optional `updatedAt`, `status`, `likeCount`, `dislikeCount`. | Belongs to User; may be scoped to a class or Association. UI/service reads re-resolve author name/avatar from User to avoid stale snapshots. Scope and moderation status must be authorized server-side. |
| Comment | `id`, `authorId`, author name/avatar snapshots, `content`, `createdAt`, and exactly one of `postId` or `issueId`. | Belongs to User and exactly one Post or Issue. Nested replies are out of MVP scope. |
| Reaction | `id`, `postId`, `userId`, `type` (`LIKE`/`DISLIKE`), `createdAt`, optional `updatedAt`. | Unique pair `(postId, userId)`; counts are denormalized on Post in the mock and updated in service transactions. |
| Event | `id`, `title`, `description`, `date`, `location`, `imageUrl`, `ownerType`, `ownerId`, `organizer`, `status`, optional `maxParticipants`, `participantCount`, `participantAvatarIds[]`, optional `createdById`, `createdAt`, `updatedAt`. | Association-owned creation is implemented; Director-owned seed Events exist and Director may delete Events. Registration count/avatar IDs duplicate registration-derived data and must be transactionally consistent if retained. |
| Event registration | `id`, `eventId`, `userId`, `phone`, `message`, `registeredAt`. | Unique pair `(eventId, userId)`; participant must be a Student (Representative included). Contact-field visibility and retention need explicit production policy. |
| Class Issue | `id`, `classId`, `submittedById`, `title`, `description`, `submittedAt`, `status`, optional `viewedAt`, `viewedById`, `statusUpdatedAt`, `resolvedById`. | Belongs to Class and submitting Representative (Student account). Status values: PENDING, VIEWED, IN_PROGRESS, RESOLVED. No status-transition history collection exists. |
| Notification | Commonly `id`, `recipientId`, `type`, `itemType`, `itemId`, `itemTitle`, `message`, `createdAt`, `readAt`; variant snapshots/context, creator fields, action/deletion timestamps, and nullable `href`. | One recipient per row. Snapshot variants differ by notification type; deleted targets are retained as readable snapshots with links neutralized. Some notification references are intentionally not foreign keys to permit snapshots after deletion. |
| Activity | Derived `id`, `kind`, `category`, `occurredAt`, title/summary, related item and `href`. | Read model assembled from Posts, comments, reactions, registrations, Events, and Issues. Ownership must come from the server session, not a client-supplied user ID. |

Conceptual relationships:

```text
User(STUDENT) -- belongs to --> Class
User(ASSOCIATION) -- linked profile --> Association -- owns --> Event
User -- authors --> Post / Comment
Post -- has --> Comment / Reaction
Class -- has --> Class Issue -- authored by --> Representative(User)
Student(User) -- registers --> Event
User -- receives --> Notification (with optional creator and immutable item snapshot)
```

The graph is a preliminary mapping of current behavior, not an approved ERD.
Important database constraints include global unique user email, foreign keys
for live records, one reaction per user/Post, one registration per
Student/Event, exactly one Comment target, and atomic enforcement of the
three-active-Representatives and Event-capacity limits.

## 6. Candidate API responsibility mapping

There are no current endpoints or agreed request/response contracts. The
following maps existing frontend service responsibilities to backend
capabilities only; it is **not** an API specification.

| Domain | Operations to support |
|---|---|
| Authentication | Sign in/out, retrieve current authenticated account, register Student, change own password, restore session, enforce mandatory Association password change. |
| Users and classes | Public/private profile reads, own profile update, authorized directory/search, Director student listing/deactivation/reactivation/deletion, class listing, Representative assignment/removal/transfer. |
| Associations | Director create/update/deactivate/reactivate/reset password/delete; Association own profile/content ownership. Creation and linked User/profile changes must be atomic. |
| Posts | Feed and detail reads; authorized create/update/delete/moderation; comments and reactions as separate owned resources or commands; reaction list reads. |
| Events | List/detail, Association create/update/delete, Student registration/cancellation, owner-only registration list; capacity and duplicate enforcement in the database transaction. |
| Class Issues | List/detail, active assigned Representative create/edit/delete, Director status/moderation operations, comments; record first-view metadata. |
| Notifications | Recipient-only list/read/read-all; creation/deletion snapshots and nullable target links. |
| Activity | Return the authenticated user's role-scoped activity view, or derive it from source resources without accepting an arbitrary client actor ID. |
| Media | Authenticated upload and image metadata/reference handling for profile, Post, and Event images; enforce content validation, size, ownership, and storage policy server-side. |

The user-provided readiness brief specifies Laravel Sanctum SPA authentication
with HttpOnly cookies and CSRF protection and prohibits storing auth tokens in
localStorage. The repository's Chapter 10 lists multiple possible backend
stacks, while the existing backend folder is a Prisma/PostgreSQL scaffold.
Confirm whether Laravel/Sanctum is the selected stack and how the unused Prisma
scaffold should be treated before implementation. Regardless of framework,
the backend must derive the actor and role from the authenticated server
session, never trust client-provided `actorId`/role values, hash passwords,
protect CSRF-sensitive requests, and return no credentials in API responses.

## 7. Security, data-integrity, and upload risks

### High priority before production use

1. **Authentication is entirely client-controlled.** Plaintext passwords and
   the session user ID are stored in localStorage; the mock service compares
   plaintext values and has no expiry/revocation mechanism. Browser storage,
   route guards, and service checks are editable by the user and cannot enforce
   authorization.
2. **Raw user records flow through management services.** `usersService.getAll`
   returns user records, and Director list wrappers return those records. The
   records include mock password fields. Production APIs must use explicit
   response DTOs that exclude password hashes, temporary credentials, and
   unrelated private data, including from Director list responses.
3. **Transactions are only in-process localStorage operations.** They do not
   provide database ACID guarantees, cross-tab coordination, concurrent
   capacity enforcement, or durable shared state. Enforce uniqueness/capacity
   inside server/database transactions and test concurrent requests.
4. **Ownership and actor IDs are client inputs today.** Every current mock
   service receives an `actorId`; equivalent production operations must
   identify the actor from the server session and enforce role, active state,
   ownership, assigned class, and recipient privacy on every request.
5. **Deletion cascades and snapshots must be atomic.** The mock operations
   cascade dependent records and neutralize historical links. Production
   deletion must preserve the specified snapshots, clean up registrations and
   reactions, recalculate aggregates, and send deletion notices only after a
   successful transaction.

### Confirm before contracts are frozen

- The Post-comment rules in V1.1 §21.3 explicitly leave Association replies
  outside their own Posts and Director Post-comment permissions to the
  Version 1.0 rules / confirmation. The current mock `comments.add` accepts
  Student, Association, and Director for any Post and does not check whether an
  Association owns that Post. Do not treat this implementation as a resolved
  permission decision.
- Registration phone/message are collected and Associations can view their
  own registrants. Confirm retention, deletion, and which Association roles
  may see contact details. Do not add a broader audience.
- The required image formats are JPEG/JPG, PNG, and WebP, but V1.0 §12.3 says
  the maximum size is to be defined. Current Post, Event, and profile forms
  use 2 MiB file limits, while the Event service permits an image string up to
  4,000,000 characters. Agree one server-side limit and clarify whether it
  includes encoded payload overhead before publishing an API constraint.
- Current Post/Event upload validation checks extension/signature and browser
  decodability for these upload flows; the profile form separately decodes
  and transforms an image. None of these client checks is a security control.
  Production storage provider, object access policy, re-encoding/scanning,
  metadata removal, and cleanup of replaced/removed files remain undecided.
- The mock generates notifications for content creation and Association Event
  update/deletion in addition to the normative administrative deletion
  notifications. Decide whether those additional triggers are to remain in
  the production MVP; the traceability report already identifies this.
- Post likes/dislikes and Event participant counts/avatar IDs are stored
  aggregates. The mock database validates Event aggregates against registrations
  but does not validate Post reaction counts against Reaction rows on every
  transaction. Prefer deriving aggregates or maintaining them atomically with
  database constraints/transactions.
- Student/User class membership, Association `userId`/`accountUserId`, and
  representative state are denormalized in the mock. Decide which normalized
  relations are authoritative; do not carry the compatibility copies into the
  production schema without a migration reason.
- Event status supports `PUBLISHED`/`CANCELLED`; confirm permitted status
  transitions, cancellation behavior for existing registrations, and
  notification expectations before defining the state machine.
- Class Issue state stores current status and some first-view/resolution
  metadata, not a full transition history. Confirm whether only current
  state/first view is required; do not introduce a history feature without
  approval.
- The single seeded class and local demonstration records do not establish
  institution-wide class provisioning, assignment import, or student
  enrollment verification. The Cahier accepts the latter as an MVP limitation.

## 8. Test and verification status

The frontend test setup is Vitest + jsdom + React Testing Library, configured
in [vite.config.js](./frontend/vite.config.js). Tests cover route guards,
mock database invariants, authentication, Posts, comments/reactions, Events,
Issues, profiles, notifications, activity, Director workflows, and shared UI.
The existing traceability and final QA documents report prior successful
frontend runs, including a serial 32-file/299-test run, lint, and production
build. These recorded results were not rerun or independently verified here.
The current source inventory contains 34 test files, so the historical test
count may not describe the current exact inventory.

No browser E2E runner or API integration suite is configured in the inspected
frontend manifest/configuration. Tests against mock services do not establish
API authorization, database concurrency, browser cookie/CSRF behavior, upload
storage security, or production persistence.

**This audit did not execute**:

- focused or full automated tests;
- ESLint or production build;
- real-browser, responsive, keyboard, screen-reader, or network/API checks;
- database migrations or backend checks.

Run these when implementation work is explicitly authorized. Add backend
service/feature tests for ownership/role matrices, privacy, transactions,
uniqueness, races/capacity, deletion snapshots, session/CSRF, and uploads,
plus browser integration coverage for the user-critical flows. This report
does not claim those checks have passed.

## 9. Recommended smallest safe backend sequence

1. **Lock decisions and source authority.** Confirm the absent named
   DOCX/PDF references, Laravel/Sanctum versus the Prisma scaffold, open
   Post-comment permissions, contact-data retention/visibility, image-size
   limits, and extra notification triggers. Keep the approved V1.1 clauses
   authoritative where explicit.
2. **Approve a normalized relational model and migrations.** Define users,
   classes, Association profiles, representative assignments, Posts,
   Comments, Reactions, Events, registrations, Issues, and notification
   snapshots. Specify foreign keys, uniqueness, indexes, status transitions,
   deletion behavior, and aggregate strategy before implementing endpoints.
3. **Implement identity and server authorization first.** Use the approved
   session/CSRF approach, password hashing, account activation, mandatory
   password change, and server-derived actor identity. Add DTO filtering so
   credentials and private contact data are not returned unnecessarily.
4. **Implement atomic business workflows.** Prioritize Association account
   lifecycle, representative assignment limit, Post/reaction/comment rules,
   Event registration capacity, Issue transitions, and deletion cascades with
   notification snapshots.
5. **Implement media and notifications.** Select storage, define server
   validation and authorization, avoid base64/localStorage persistence, and
   implement the approved notification triggers and recipient read state.
6. **Integrate by feature service.** Replace mock service calls behind the
   existing feature boundaries; centralize credentialed requests, CSRF, error
   mapping, cancellation, and session-expiry handling. Keep mock data usable
   only as an explicit development/test adapter.
7. **Verify end-to-end before cutover.** Add migration/seed validation,
   backend integration and concurrency tests, browser tests for core roles and
   permission denials, and a documented safe data migration or reset strategy.

## 10. Repository integrity

- Only the requested [NEXUS_FRONTEND_BACKEND_READINESS_REPORT.md](./NEXUS_FRONTEND_BACKEND_READINESS_REPORT.md) was created for this audit.
- No application source, tests, documentation other than this authorized
  deliverable, configuration, dependency manifest, or lockfile was edited.
- No dependencies were installed; no backend work, tests, builds, or browser
  sessions were started.
- No files were staged or committed.
- The pre-existing dirty worktree, including the already-modified/deleted and
  untracked files observed before this report was created, was preserved.
- No application or mock data was changed; no test/browser data required
  cleanup.
