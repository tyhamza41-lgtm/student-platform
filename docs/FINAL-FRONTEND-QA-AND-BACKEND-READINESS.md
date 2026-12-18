# NEXUS Final Frontend QA and Backend Readiness

## Executive summary

**Overall: PARTIAL.** The major interactive workflows below were exercised in real
browsers against isolated Vite origins, and the responsive checks found no horizontal
overflow at tested sizes. This follow-up diagnosed and fixed the parallel test race,
added business-rule and integrity coverage, fixed stale reaction counts after
Association deletion, and implemented missing event-capacity enforcement. The supplied
consolidated V1.1 specification is now the functional reference; a requirement-to-test
matrix records evidence and gaps. Full theme/browser coverage remains partial and
backend integration has not been started.

No backend, API, or authentication implementation was added. Browser-only test data was
created on isolated origins `http://127.0.0.1:5174` and
`http://127.0.0.1:5175`; local and session storage were cleared after testing, and the
temporary development servers were stopped.

## 1. Browser-based functional verification

**PASS — tested in a real browser, not inferred from unit tests.** The following
workflows were exercised through the UI:

| Workflow | Result and observed behavior |
| --- | --- |
| Student registration | Selected a class, created a student account, landed on `/feed` authenticated, and remained authenticated after refresh. The new student’s own and public profiles showed the selected class. |
| Login and session | Student, Director, and Association credentials signed in and displayed role-appropriate navigation. A wrong password was rejected; visiting `/feed` afterward returned to login. A student attempting `/director/dashboard` was redirected to the student feed. |
| Association mandatory password change | Created an isolated Association through the Director UI. Its first login was forced to `/association/change-password`; changing its temporary password led to the feed. |
| Posts | A student reacted to a post (like count changed from 24 to 25) and submitted a comment (comment count changed from 2 to 3). |
| Events | An Association published a future event; a student completed registration in the UI and the participant count updated to 1. |
| Class Issues | A Representative submitted an issue. The Director opened it, which recorded first-view metadata, and changed its status to In progress. |
| Representative permissions | The Director assigned the temporary student as a Representative and then deactivated that assignment; the active list reflected both changes. |
| Profile and avatar | Edited the temporary student’s name and bio, uploaded a local project image, and confirmed the JPEG avatar and class appeared on the public profile. |
| Notifications | Opened the notification panel and followed the new event notification to the event page. |
| Association management and deletion integrity | Edited an Association, reset its password, and deleted it through the Director UI. On a separate temporary Association, first login required a password change; it reacted to a post (like count 24→25), then Director deletion returned the count to 24. |

These mutations were confined to the isolated browser origin and removed afterward.
The browser session used only one class in the current seed dataset during registration.

## 2. Responsive UI verification

The Student feed was checked at **1920×1080, 1366×768, 768×1024, 390×844, and
320×720**. The registration page was checked at **320, 360, 390, 430, 768, and 1366 px**
wide. At all measured widths, the document did not exceed the viewport horizontally.
Mobile navigation was present on the feed at 390 px.

The opened mobile Class / Group list was inspected at **320, 360, 390, and 430 px**.
Its measured panel stayed within the viewport (304 px wide at 320 px; 320 px at 360
and 390 px; 348.7 px at 430 px), had no horizontal scroll, used 12 px option text, and
did not exceed the available height. The current seed contains one class option. At 768
and 1366 px, the native desktop select was visible and selection worked. **PARTIAL:**
the desktop operating-system native popup itself could not be captured for a pixel-level
comparison; the desktop trigger and selected value were checked.

Screenshots were captured and visually inspected during the browser session, including
the opened mobile class option and the responsive dark-mode feed. They were not saved
as repository files.

## 3. Light and dark themes

**PARTIAL — sampled, not every route.** The Settings controls switched themes in the
browser. The feed and profile form were inspected in both themes. In dark mode, the
sampled page background was `rgb(16, 25, 35)`, card background
`rgb(23, 37, 49)`, and primary card text `rgb(231, 238, 244)`; form inputs also used
the dark surface and border tokens. Light mode showed the expected light page and white
input surfaces. No contrast or layout defect was found in the sampled screens.

No changes to the theme system were needed. A complete inspection of every major page,
modal, dropdown, validation state, and disabled state in both themes remains unverified.

## 4. Bundle investigation

The initial and final normal production builds reported the same largest JavaScript
asset size: **288.17 kB minified** (87.52 kB gzip initially; 87.51 kB in the latest
build), below Vite’s 500 kB warning threshold. No bundle optimization was made. Other
larger emitted chunks were:

| Chunk | Minified | Gzip |
| --- | ---: | ---: |
| Main `index` | 288.17 kB | 87.51 kB |
| Shared `ui` | 165.19 kB | 46.01 kB |
| Shared `hooks` | 74.13 kB | 24.42 kB |
| Route utilities | 22.25 kB | 6.65 kB |

The build already emits separate route/page chunks, including Student Registration,
Student Dashboard, Director pages, Events, Issues, and Profiles. No additional
route-level lazy loading or dependency removal was justified, and bundle size did not
change in this audit.

A temporary source-map inventory showed the largest third-party module inputs were
`react-dom` (635 kB of source across 4 modules), `react-router` (379 kB across 21),
and `tailwind-merge` (106 kB across 1); `lucide-react` was 23 kB across 27 modules.
Those are original source-map input sizes, **not** minified bytes attributable to each
package. Exact per-dependency emitted-byte attribution would require a bundle analyzer;
none was added. Temporary source maps were removed by the final normal build.

## 5. Confirmed findings and changes

### Fixed: past events shown as upcoming

The dashboard fetched all `PUBLISHED` events and passed them to the panel titled
“Upcoming events.” Its action button and statistic considered dates, but the list itself
did not. The seed event dates were already past on the browser’s current date, so the
student dashboard showed past events under an upcoming heading.

The dashboard now passes only future events to the upcoming panel and student upcoming
statistic. Association published-event totals still use all published events. A focused
regression test covers one past and one future event. In the browser, the past seeded
events disappeared from the student “Upcoming events” panel after the fix; a newly
created future event appeared there as expected.

### Fixed: Association deletion left stale reaction counts

Association deletion removes reactions made by its linked account, including reactions
on posts owned by other users, but did not decrement those surviving posts’ stored
`likeCount` or `dislikeCount`. The service now decrements the appropriate aggregate
before removing each such reaction. A regression test verifies the linked account,
owned content, comments, reactions, event registrations, notifications, and surviving
post counts after deletion.

The Director confirmation previously claimed referenced Associations could not be
deleted, although the service performs a cascade. The copy now describes the actual
deletion effects and retained notification snapshots; a Director-page test covers it.

### Fixed: event capacity was not implemented

The consolidated specification allows an Association to set an optional participant
limit and requires registrations to stop at capacity. The event form and service
previously had no `maxParticipants` field or capacity check. The form now supports an
optional positive whole-number limit, the service rejects registrations at capacity,
and the mock integrity validator rejects invalid limits or aggregates above the limit.
Event cards/details show available places and a full state. The limit cannot be lowered
below the current registration count.

Focused service, mock-database, and component tests cover this behavior. It was not
retested as a real-browser workflow after the change.

### Documentation corrected

The root and frontend READMEs described the sign-in page as an account selector and
student registration as a placeholder. They now describe the email/password mock login
and browser-local student registration accurately. The architecture document now
reflects that Class Issue routes are implemented and that the backend/API remain
scaffolding.

## 6. Tests, lint, and build

- **Targeted dashboard tests:** PASS — 19 tests.
- **Before-fix reproduction:** FAIL — the default run had 30 files pass and 2 fail
  (290/292 tests passed): the router Class Issues test and the post-edit workflow.
  An eight-worker reproduction also failed the router test. Both passed in isolation.
- **Parallel failure root cause:** the router test waited for a heading shared by the
  outgoing issue list and incoming issue detail route. Router state changes before the
  lazy detail component commits, so the query could find a soon-detached list heading.
  The test now waits for the detail-only comment textbox before asserting that heading.
  The post-edit workflow now waits for navigation and a detail-only textbox before
  checking updated content; its helper also disposes every in-memory router after each
  test.
  Inspection found no cross-file storage/mock/timer leak: Vitest uses isolated jsdom
  environments; relevant tests reset localStorage; the app does not use sessionStorage;
  mocks are cleared/restored; and router globals/timers are cleaned up.
- **Later reproduction:** one third default run failed a Director-owned Post edit
  assertion (**298/299**); the isolated test passed. It had the same cause: the
  assertion raced the lazy Post details route after the edit save. The test now waits
  for the expected route and its detail-only comment textbox.
- **Earlier high-concurrency check:** PASS — eight-worker run, **32 files and 295
  tests**; this run preceded the latest four focused tests.
- **Default parallel full suite:** PASS — **3 consecutive runs**, each **32 files,
  299 tests passed** after both route-readiness fixes; no worker cap or parallelism
  disablement was added.
- **Full suite, serial:** PASS — `npm run test -- --run --maxWorkers=1
  --no-file-parallelism`, **32 files, 299 tests passed**.
- **Focused event-capacity/service/database tests:** PASS — **3 files, 65 tests**.
- **ESLint:** PASS — `npm run lint`.
- **Production build:** PASS — `npm run build`, 2,333 modules transformed; largest
  JavaScript asset 288.17 kB minified / 87.51 kB gzip; no 500 kB warning.
- **Dependency tree:** `npm ls --depth=0` passed at the start of the audit; no
  dependencies changed.
- **Diff whitespace check:** PASS; Git reported existing LF/CRLF normalization warnings
  for other dirty files.

## 7. Business rule verification and data integrity

### Business rule matrix

| Area | Result | Test evidence |
| --- | --- | --- |
| Reactions | PASS — LIKE/DISLIKE are mutually exclusive; both switch directions, removing the current reaction by toggle or explicit removal, counts, and single per-user/post records are checked. | `features/mockServices.test.js` |
| Representative assignment | PASS — three active Representatives per class, duplicate/fourth rejection, class roster transfer, correct-class issue creation, and permission restoration after deactivation are checked. | `features/mockServices.test.js`; `features/director/director.test.jsx` |
| Class Issues | PASS — active/assigned Representative creation, wrong-class rejection, own PENDING edits, rejection after status change, own deletion after progression, Director moderation/status changes, and role-based consultation are covered. | `features/mockServices.test.js`; `features/issues/issues.test.jsx`; `app/router.test.jsx` |
| Events | PASS — Student and Representative registration, Association/Director rejection, duplicate prevention, owner-only management, and registration cleanup on deletion are covered. | `features/mockServices.test.js`; `features/events/events.test.jsx` |
| My Activity | PASS — Student, active Representative, Association, and Director scopes/categories are covered; inactive Representative issue activity is excluded. | `features/activity/activity.service.test.js`; `features/activity/activity.test.jsx` |

These are frontend mock-service/component tests, not backend authorization tests.
Class Issue viewing was tested through the UI for Student, Association, Director, and
Representative accounts. Event role controls and Association deletion were also
exercised in the browser as described above.
The authoritative source is [`NEXUS-Cahier-des-Charges.md`](./NEXUS-Cahier-des-Charges.md),
which includes Version 1.0 and normative Version 1.1 chapters 19–29. The complete
status/evidence map is in [`REQUIREMENTS-TRACEABILITY.md`](./REQUIREMENTS-TRACEABILITY.md).

### Integrity audit findings

| Operation | Finding and verification |
| --- | --- |
| Association create/delete | Creation transactionally links one Association and User. Deletion removes the linked account and owned posts/events plus dependent comments, reactions, and registrations; notifications addressed to that account are removed, surviving creator/Association references are nulled, and deleted-content links are disabled while snapshots remain. Fixed stale reaction counts on surviving posts; regression test and browser 24→25→24 check pass. |
| Representative assignment/removal | Assignment updates the User class and Class roster/active designation together. Deactivation retains ordinary Student class membership while removing active designation and primary-representative references. Transfer/removal assertions pass. |
| Event registration/deletion | Registration uniqueness and event `participantCount`/`participantAvatarIds` consistency are enforced by the mock integrity validator. Optional event capacity is validated and enforced; duplicate/full/past registrations are rejected. Deletion removes registrations and notifications retain snapshots with disabled links. |
| User deletion | Deletion is rejected for users referenced by platform content; eligible deletion removes class membership and recipient notifications and nulls notification creators. Tests verify those relationships. |
| Avatar updates | Association profile name/avatar stay synchronized with its linked account; post/comment author views resolve current user photos. Existing service tests cover both. |
| Posts, comments, reactions, issues, notifications | The mock validator checks unique IDs and references, one comment target, one reaction per user/post, unique event registration pairs, and valid event participant aggregates. Post/issue cascades remove dependent records; notification snapshots survive with links disabled. Existing and new service tests cover these operations. |

No additional orphan/duplicate relationships were found in the inspected service operations. These are synchronous, browser-local mock transactions and do not provide cross-tab or database-level guarantees.

### Requirements documentation status

The complete consolidated source was supplied at
[`NEXUS-Cahier-des-Charges.md`](./NEXUS-Cahier-des-Charges.md), read in full and
updated only with the confirmed clarifications described in this alignment. No
separate `.docx` file was present in the workspace. Its normative
Version 1.1 addendum supersedes only explicitly clarified Version 1.0 wording.
[`REQUIREMENTS-TRACEABILITY.md`](./REQUIREMENTS-TRACEABILITY.md) records requirement
groups as PASS, FAIL, NOT TESTED, or BACKEND REQUIRED, with test/browser evidence and
unresolved interpretations.

The remaining functional permission question is Association and Director commenting
on Posts beyond the confirmed Association replies on its own Posts. The aligned
requirements now confirm that all four account types can consult and comment on Class
Issues, active Representative Posts are visible platform-wide, Directors can edit only
their own Posts while retaining separate moderation/deletion permissions, and
permanent Association deletion is distinct from deactivation. Event registration
requires a Phone Number and allows an optional Message; backend persistence and
retention details were not addressed by this frontend documentation update.

**Frontend/backend readiness: PARTIAL — ready to begin implementation of clarified
requirements, but not for final API/schema sign-off.** The consolidated source and
traceability are now available. Resolve the listed authorization/data questions before
implementing those specific contracts. The frontend API client and backend remain
scaffolding; no backend work was started.

## 8. Backend integration recommendations

### Services to integrate

Replace mock reads and mutations in these feature services with API operations:

- Authentication and registration: `auth.service.js`
- Users, class membership, and Representative assignment: `users.service.js`,
  `director.service.js`
- Profiles and avatar metadata: `profiles.service.js`
- Association account/profile lifecycle: `associations.service.js`
- Posts, comments, and reactions: `posts.service.js`, `comments.service.js`,
  `reactions.service.js`
- Events and registrations: `events.service.js`
- Class Issues and status transitions: `issues.service.js`
- Notifications and read state: `notifications.service.js`
- Activity feed/read model: `activity.service.js`

The current `frontend/src/services/api/api.client.js` is empty; feature workflows still
depend on the mock database. There is no backend server, Prisma application model,
migration, or API endpoint yet. The Prisma seed is a placeholder.

### Data models and relationships

Model users with roles, active state, credentials/session identity, profile fields, and
optional class or Association membership. A Representative is a Student with an active
designation and class assignment, not a separate login role. Model Classes with student
membership and Representative assignments; enforce the maximum active Representative
count transactionally.

Model Association profiles linked to Association accounts. Posts belong to an author
and may target a class or Association. Comments must reference exactly one Post or
Class Issue. Reactions are unique per user and post. Events have an Association owner
and optional maximum participant count; registrations link a Student to an event.
The frontend Event registration fields are confirmed as required Phone Number and
optional Message; this documentation update does not specify their backend persistence
or retention. Class Issues link a class and submitting Representative and
retain status transition metadata.
Notifications link recipients and creators to an item while retaining snapshots for
deleted or changed items. Database constraints should enforce foreign keys, uniqueness,
and consistent denormalized event participant counts.

### Authentication and authorization

Mock passwords are plaintext in browser storage, and browser route/service checks are
not security boundaries. Use server-side password hashing, session/token lifecycle and
revocation, secure transport, mandatory password-change enforcement, and server-side
account activation. Enforce role, ownership, active-account, and Representative
assignment rules on every API operation; never trust a client-supplied actor ID or role.
Protect Association registration, password reset, deletion, event participant/contact
data, and Director-only workflows.

### Images, errors, and loading

Replace data-URL persistence with an upload/storage flow. Validate file size, MIME
type and content signature on the server, decode/re-encode supported formats, and
authorize access to uploaded objects. Do not treat browser `accept` attributes or
client-side image processing as security validation.

Preserve the current explicit loading, retry, validation, and action-error UI when
connecting the API. Add a shared API error mapping for validation, authentication,
authorization, not-found, conflict, rate-limit, and server errors. Handle cancellation
and stale requests; use optimistic updates only where rollback behavior is defined.

### Requirements and integration testing

The authoritative consolidated requirements are
[`NEXUS-Cahier-des-Charges.md`](./NEXUS-Cahier-des-Charges.md), with clause/test
mapping in [`REQUIREMENTS-TRACEABILITY.md`](./REQUIREMENTS-TRACEABILITY.md). The
API/database design docs remain drafts. The remaining Post-comment permission scope
should be clarified before implementing that behavior. The frontend Event registration
fields are confirmed as required Phone Number and optional Message; their persistence
and retention are outside this documentation update. The root
`tests/e2e/` and `tests/integration/` directories are placeholders; add real-browser
and API integration coverage before treating mock workflows as production end-to-end
verified.

## 9. Remaining limitations

- Full visual inspection of all major screens in both themes was not completed.
- The native desktop select popup was not captured; only its trigger and value were
  inspected.
- Post-comment permissions for Association and Director remain partly unspecified.
  Association deletion behavior and Event registration fields are clarified; backend
  persistence/retention is outside this documentation update. See the traceability
  matrix for evidence and coverage gaps.
- Seed events are in the past relative to the browser’s current date; the dashboard now
  filters them correctly, but refreshed future seed dates are needed for a useful
  default demo.
- Backend, API client, secure authentication, durable storage, and secure image upload
  remain unimplemented.
- Automated browser E2E tests are not configured.
