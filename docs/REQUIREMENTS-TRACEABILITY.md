# NEXUS Consolidated Requirements Traceability

## Authoritative source and status rules

The authoritative functional reference is
[`NEXUS-Cahier-des-Charges.md`](./NEXUS-Cahier-des-Charges.md). It contains the
original Version 1.0 (chapters 1–18) and the normative Version 1.1 consolidated
addendum (chapters 19–29). The addendum takes precedence only where it explicitly
clarifies or supersedes Version 1.0; all other Version 1.0 requirements remain valid.
The approved clarifications in the aligned clauses are incorporated without
replacing unrelated requirements.

The source file is Markdown; no separate `.docx` copy was present in the workspace.
The source and this matrix were updated together for this documentation-only
alignment. No application behavior is inferred beyond the source.

Statuses describe the evidence available for the frontend prototype:

- **PASS** — the behavior is implemented and an executed automated test or actual
  browser workflow supports the stated requirement. Browser-only visual claims are
  identified as such.
- **PARTIAL** — the implementation exists, but executed evidence does not fully cover
  the requirement, account matrix, or required browser verification.
- **FAIL** — an executed check shows behavior contrary to the requirement. No
  unresolved FAIL is recorded below; the event-capacity mismatch found in this review
  was fixed and regression-tested.
- **NOT TESTED** — no executed check provides evidence for the requirement.
- **NOT IMPLEMENTED** — the required frontend behavior is absent.
- **NOT APPLICABLE** — the requirement is outside the current frontend phase.
- **BACKEND REQUIRED** — the frontend prototype cannot provide the required production
  guarantee; server implementation and verification are still required.

The latest complete frontend run before this documentation-only update is recorded at
the end. No tests were run for this documentation change. Automated PASS does not imply
browser-visual verification or backend security.

## Functional requirements

| Source references | Status | Evidence and scope |
| --- | --- | --- |
| V1.0 §§3.1, 4.1–4.5, 8.1–8.6; V1.1 §§20.1–20.2, 27 | PASS | Account roles are STUDENT, ASSOCIATION, and DIRECTOR. Representative accounts remain STUDENT accounts with an active designation; registration/login UI does not expose a privileged-role selector. `features/auth/pages/MockLoginPage.test.jsx`, `app/router.test.jsx`, `app/RouteGuards.test.jsx`, `mocks/mockDatabase.test.js`. |
| V1.0 §§5.1.1–5.1.4, AUT-01–05; V1.1 §§20.2–20.3 | PASS | Student registration requires a database-backed class selection, rejects missing/invalid/duplicate details, stores `classId`, authenticates the new student, routes to `/feed`, and restores the local session. Login/logout and protected-route role behavior are tested; the registration/login and refresh workflow was also exercised in a real browser in the QA report. `features/auth/pages/MockLoginPage.test.jsx`, `app/router.test.jsx`, `AuthContext.test.jsx`. |
| V1.0 §5.1 security/session guarantees; V1.1 §§20.2–20.3, 28 | BACKEND REQUIRED | Passwords and session identity are currently stored in browser-local mock data. Production password hashing, session issuance/revocation, secure transport, and server-side authorization are not implemented. |
| V1.0 §§4.4–4.5, 5.10.3; V1.1 §§20.4–20.5 | PASS | Director-created Association accounts are linked atomically to a profile in the mock transaction, are active, require a first password change, and support explicit reset and deactivation/reactivation. Login and management component/service tests cover the lifecycle. `features/mockServices.test.js`, `features/auth/pages/MockLoginPage.test.jsx`, `features/director/director.test.jsx`. |
| V1.1 §20.4 account/profile atomicity; §28 transactional requirement | BACKEND REQUIRED | Mock transactions preserve the local linked records, but database transaction guarantees, password hashing, and concurrent-write guarantees require a backend. |
| V1.0 §§5.2, PRF-01–06; PRO-01–03; V1.1 §25 | PASS | Public profiles are read-only and omit private credentials; class/group is resolved from the selected class ID. Latest avatar resolution is covered for public profiles, search results, existing post/comment authors, and current Association profile data. `features/mockServices.test.js`, `features/profiles/profiles.test.jsx`, `components/navigation/UserSearch.test.jsx`, `features/issues/issues.test.jsx`. |
| V1.1 §25 avatar synchronization across every surface, including class lists and reaction lists after an avatar change | NOT TESTED | Current-profile lookup is implemented and profile, search, post/comment, and issue surfaces have tests. A single regression test that changes an avatar and verifies every named surface (especially class rosters and reaction lists) has not been run. Browser workflow verified profile/public-profile synchronization, not every surface. |
| V1.0 §§5.3, PST-01, PUB-01–03; V1.1 §21.1 | PASS | Association, Director, and active Representative post creation/ownership rules, display, editing/deletion permissions, and author identity are covered by service/component tests. Student registration/profile and posts were also exercised in the browser as reported in the QA report. [`posts.service.js`](../frontend/src/features/posts/posts.service.js), [`posts.test.jsx`](../frontend/src/features/posts/posts.test.jsx). |
| V1.1 §21.1 — active Representative Posts visible platform-wide | PARTIAL | The default Post query returns published Posts without a viewer-class filter, and the feed requests all published Posts. Existing tests verify Representative Post creation and its assigned `classId`, but do not explicitly verify visibility from another class and each other account type. [`posts.service.js`](../frontend/src/features/posts/posts.service.js), [`StudentDashboard.jsx`](../frontend/src/features/students/pages/StudentDashboard.jsx), [`posts.test.jsx`](../frontend/src/features/posts/posts.test.jsx). |
| V1.0 PST-02 responsive image presentation; §6.3 RSP-05 | NOT TESTED | Image upload/preview and sizing behavior have automated coverage, but post/event/profile images were not visually checked at every responsive viewport. |
| V1.0 PST-03; LOC-02 | NOT TESTED | User-authored text is rendered through the UI localization layer, but a focused test proving user content is never translated across all three locales was not run. |
| V1.0 §§5.4, RCT-01–04, RCT-08, PUB-04–05; V1.1 §21.2 | PASS | Mutually exclusive reactions, both switch directions, removal, count/list uniqueness, profile links, and all four account types (Student, active Representative, Association, Director) are covered by service/component tests. `features/mockServices.test.js`, `features/posts/posts.test.jsx`. |
| V1.0 RCT-05–07, PUB-08; THM-04 | NOT TESTED | Tests confirm the active Like state class and that Like styling is distinct from Dislike. Blue-style consistency in both themes and absence of style effects on every other button were not visually inspected across all relevant pages/themes. |
| V1.0 §§5.5, CMT-01–04; V1.1 §21.3 | PASS | Comment author snapshots/profile links, own-comment deletion, Director moderation, validation, and exactly-one-target integrity are tested. Simple Association replies are covered. [`mockServices.test.js`](../frontend/src/features/mockServices.test.js), [`posts.test.jsx`](../frontend/src/features/posts/posts.test.jsx), [`issues.test.jsx`](../frontend/src/features/issues/issues.test.jsx), [`mockDatabase.test.js`](../frontend/src/mocks/mockDatabase.test.js). |
| V1.1 §22 — all authenticated account types can consult and comment on Class Issues | PASS | The active-user Issue details UI exposes the comment flow, and the comment service accepts Student, Association, and Director roles; Representative accounts use the Student role. Tests cover Student and Association comments directly, and Representative and Director Issue comments in activity-service tests. [`IssueDetailsPage.jsx`](../frontend/src/features/issues/pages/IssueDetailsPage.jsx), [`comments.service.js`](../frontend/src/features/comments/comments.service.js), [`mockServices.test.js`](../frontend/src/features/mockServices.test.js), [`activity.service.test.js`](../frontend/src/features/activity/activity.service.test.js), [`issues.test.jsx`](../frontend/src/features/issues/issues.test.jsx). |
| V1.0 §4.6 Post-comment permissions; V1.1 §21.3 | PARTIAL | The new clarification applies to Class Issues, not Posts. The existing source still leaves some Association/Director Post-comment cases unspecified; tested implementation behavior does not resolve that remaining policy question. [`comments.service.js`](../frontend/src/features/comments/comments.service.js), [`mockServices.test.js`](../frontend/src/features/mockServices.test.js). |
| V1.0 §5.6 functional rules, EVE-01–07; V1.1 §23 | PASS | Event browse permissions, Association ownership, Student/Representative-only registration, duplicate/date/capacity restrictions, cancellation, participant aggregates, and deletion cleanup are covered. Optional positive-integer capacity is now supported in the Association form, service, mock integrity validator, cards, and detail page. Tests cover remaining places, full-event UI state, and rejecting registration at capacity. `features/events/events.test.jsx`, `features/mockServices.test.js`, `mocks/mockDatabase.test.js`. |
| V1.0 EVT-01–05 visual card hierarchy and image behavior; §6.3 | NOT TESTED | Event form and image interaction have component coverage; compact visual hierarchy, image sizing, and every event card viewport were not inspected in a real browser for this review. |
| V1.0 §§5.7, SIG-01–07; V1.1 §§22, 27 | PASS | Active Representative-only issue creation for the assigned class, PENDING-only own edits, own deletion after status progression, all-role consultation, Director status/moderation, and VIEWED metadata are covered by service/component/router tests. `features/mockServices.test.js`, `features/issues/issues.test.jsx`, `app/router.test.jsx`. |
| V1.0 §§5.8, NTF-01–05, NOT-01–06; SUP-03; V1.1 §26 | PASS | Private recipients, read/unread persistence, deletion snapshots, disabled links, notifications after successful moderation deletion, and no notification on failed deletion are covered by service/component tests. [`mockServices.test.js`](../frontend/src/features/mockServices.test.js), [`notifications.test.jsx`](../frontend/src/features/notifications/notifications.test.jsx), [`mockDatabase.test.js`](../frontend/src/mocks/mockDatabase.test.js). |
| V1.0 §§5.9, ACT-01–06, PRO-04; V1.1 §24 | PASS | Student, active Representative, Association, and Director activity scopes match the consolidated table in service tests; inactive Representative issue activity is excluded. The page handles loading/error/empty states and account changes. `features/activity/activity.service.test.js`, `features/activity/activity.test.jsx`. |
| V1.1 §24 private activity ownership | BACKEND REQUIRED | The frontend page uses the authenticated account, but the browser-local service accepts an actor identifier and is not a security boundary. The backend must derive identity from the authenticated session and enforce private ownership. |
| V1.0 §§5.10, ADM-01–04; V1.1 §§20.4–20.5, 27 | PASS | Director dashboard and user/Association/Representative management, account activation, issue management, Association creation/reset, and three-active-representative limit are tested. `features/director/director.test.jsx`, `features/mockServices.test.js`. |
| V1.0 §§5.11, SUP-01–07; V1.1 §26 | PASS | Event/issue dependency cleanup, user/class references, comment/reaction cascades, registration aggregates, notification snapshots, and no failed-action notifications are covered by mock database/service tests. The Association deletion reaction-count regression was also exercised through the real browser as documented in the QA report. |
| V1.1 §20.5 deactivation preserves Association history | PASS | Mock service tests verify activation toggles do not delete the account/profile; owned records remain. The UI workflow was exercised in the browser. Deletion is a separate action and is not treated as deactivation. |

## Permissions, data, and backend requirements

| Source references | Status | Evidence and scope |
| --- | --- | --- |
| V1.0 §§4, 8; V1.1 §§20.1, 21–24, 27 | PASS | Frontend route guards and services implement the confirmed role, ownership, active Representative, class-membership, and activity-scope rules cited above. This is prototype evidence only. |
| V1.0 SEC-01–09; V1.1 §28 | BACKEND REQUIRED | Password hashing, trustworthy sessions, API-level authorization, abuse protection, trusted actor identity, database constraints, file-content validation/storage, and private-data enforcement require server-side implementation. Frontend input validation is not a substitute. |
| V1.0 §§10–11; V1.1 §28 | BACKEND REQUIRED | A relational production model, migrations, foreign keys, unique reaction/registration pairs, transactional Association/User creation, transactional Representative capacity, transactional event capacity/registration, and deletion cascades do not exist yet. Mock validator/service tests only prove local prototype invariants. |
| V1.0 §§3.4, 12.1, 12.5; V1.1 §28 | PASS | The project remains a single-institution frontend prototype with mock/localStorage data; the code/report do not claim durable or secure storage. |
| V1.0 §3.2 excluded features | PASS | No private messaging, real-time push/socket delivery, room booking, native mobile app, or multi-institution feature was added in this work. |
| V1.0 §9.2 accessibility and explicit UI states | NOT TESTED | Loading, error, empty, and form-validation states have component coverage; a full accessibility audit was not performed. |
| V1.0 §12.2 student verification limitation | PASS | The MVP does not claim automatic verification of institution enrollment. |
| V1.0 §12.3 local image constraints | PASS | Client-side image type/size checks and previews have component tests. |
| V1.0 §12.3 trusted file validation/storage | BACKEND REQUIRED | The server must validate actual content and size and store images securely. |
| V1.0 §12.4 deactivation preserves history; V1.1 §20.5 | PASS | Account active-state changes retain linked profile and owned content in service tests. |
| V1.0 §5.6.3; V1.1 §23 — Phone Number required, Message optional | PASS | The registration dialog requires a valid phone number and permits an optional message. UI tests reject a blank or invalid phone number and submit both fields; service tests cover registration values. This documents the frontend form only and does not add a backend data-model requirement. [`EventRegistrationDialog.jsx`](../frontend/src/features/events/components/EventRegistrationDialog.jsx), [`events.service.js`](../frontend/src/features/events/events.service.js), [`events.test.jsx`](../frontend/src/features/events/events.test.jsx), [`StudentDashboard.test.jsx`](../frontend/src/features/students/pages/StudentDashboard.test.jsx), [`mockServices.test.js`](../frontend/src/features/mockServices.test.js). |
| V1.0 §5.8.1, SUP-03; V1.1 §26 | PASS | Administrative Event and Class Issue deletion creates snapshots for all accounts only after successful deletion, and surviving notices retain neutralized links. Association Event edit/delete and content-creation notifications also exist in the mock implementation but are not explicitly required by the source; confirm whether to retain those extra triggers in backend scope. |
| V1.1 §21.1 — Director may edit only personally authored Posts | PASS | The service checks canonical author identity; UI and service tests reject editing another user's Post, allow editing the Director's own Post, and preserve the separate ability to delete another user's Post. [`posts.service.js`](../frontend/src/features/posts/posts.service.js), [`posts.test.jsx`](../frontend/src/features/posts/posts.test.jsx). |
| V1.1 §§20.6, 26, 27 and SUP-08 — permanent Association deletion | PARTIAL | Service tests verify removal of the linked account/profile, owned Posts/Events and dependent records, recipient-notification cleanup, surviving Post reaction counts, and a surviving Event notification snapshot with its link disabled. The implementation neutralizes snapshots for both Post and Event content, but a Post-notification snapshot is not directly asserted. The prior browser workflow exercised Association deletion but did not verify that missing assertion. [`associations.service.js`](../frontend/src/features/associations/associations.service.js), [`director.service.js`](../frontend/src/features/director/director.service.js), [`mockDatabase.js`](../frontend/src/mocks/mockDatabase.js), [`mockServices.test.js`](../frontend/src/features/mockServices.test.js), [`director.test.jsx`](../frontend/src/features/director/director.test.jsx). Deactivation remains separate and preserves data. |

## Navigation, visual quality, and delivery requirements

| Source references | Status | Evidence and scope |
| --- | --- | --- |
| V1.0 NAV-01–04; V1.0 §§6.1–6.2 | PASS | Routes/navigation are centralized; protected-route redirects and role-based navigation are covered by router/component tests. |
| V1.0 NAV-05 | NOT TESTED | Search has interaction coverage in `components/navigation/UserSearch.test.jsx`, but stability across all three locales was not specifically checked. |
| V1.0 RSP-01–02 tested pages/viewports | PASS | Real-browser measurements reported in the QA report found no horizontal overflow on the Student feed at 1920×1080, 1366×768, 768×1024, 390×844, and 320×720, and on Student Registration at widths 320, 360, 390, 430, 768, and 1366 px. |
| V1.0 RSP-01–02 application-wide | NOT TESTED | The whole application was not checked at every device size. |
| V1.0 RSP-03 registration Class/Group dropdown | PASS | Open mobile options were visually checked at 320, 360, 390, and 430 px; desktop trigger/selection were checked at 768 and 1366 px. |
| V1.0 RSP-03–06 application-wide; V1.0 EVT-01–05 visual criteria | NOT TESTED | Every menu, table, image, event card, and page was not visually inspected at every size. |
| V1.0 LOC-01–06 | NOT TESTED | French, English, Arabic translations and RTL support exist, but full three-locale content parity, RTL navigation/popover positioning, and mobile RTL behavior have not been comprehensively verified. |
| V1.0 THM-01–05 | NOT TESTED | Settings theme switching and sampled feed/profile screens were inspected in light and dark themes. All routes, menus, modals, validation/disabled states, and contrast states were not checked. |
| V1.0 QUA-01, QUA-03–04 | PASS | Default parallel and serial suites, ESLint, and production build were executed. The report distinguishes automated evidence from browser evidence and makes no unexecuted test claims. |
| V1.0 QUA-02 | NOT TESTED | Real-browser responsive and sampled-theme checks were performed as listed above; comprehensive LTR/RTL and all-popover coverage is not complete. |
| V1.0 QUA-05 | BACKEND REQUIRED | Server-side security and authorization tests must be added when backend integration begins. |
| V1.0 §9.3 performance | PASS | The production build completed without the 500 kB warning. Largest emitted JS asset: 288.17 kB minified / 87.51 kB gzip. This is build-size evidence, not a runtime performance benchmark. |
| V1.0 §13 planning | NOT TESTED | This is a forecast, not an acceptance criterion for the current prototype. No project schedule or delivery date was validated in this QA. |

## Required acceptance criteria cross-reference

The Version 1.0 acceptance tables do not introduce separate implementation behavior;
their criteria map to the evidence above:

| Acceptance references | Status | Evidence |
| --- | --- | --- |
| AUT-01–05 | PASS | Registration, uniqueness, role assignment, sign-in/out, and role-protected routes: `features/auth/pages/MockLoginPage.test.jsx`, `app/router.test.jsx`, `app/RouteGuards.test.jsx`. |
| PUB-01–07 | PASS | Post permissions, feeds, reactions/comments, and moderation: `features/posts/posts.test.jsx`, `features/mockServices.test.js`. |
| PUB-08 | NOT TESTED | The active Like state is tested, but the color rule across both themes and all other button styles was not exhaustively verified. |
| PRO-01–04 | PASS | `features/profiles/profiles.test.jsx`, `features/activity/activity.service.test.js`; backend privacy enforcement is separately BACKEND REQUIRED. |
| EVE-01–07 | PASS | Event create/edit/image, registration roles, duplicate/date/capacity limits, participants, aggregates, deletion: `features/events/events.test.jsx`, `features/mockServices.test.js`, `mocks/mockDatabase.test.js`. |
| SIG-01–07 | PASS | `features/mockServices.test.js`, `features/issues/issues.test.jsx`, `features/director/director.test.jsx`. |
| NOT-01–06 prototype behavior | PASS | `features/mockServices.test.js`, `features/notifications/notifications.test.jsx`. |
| NOT-01–06 production durability/privacy | BACKEND REQUIRED | Server-side delivery, durable unread state, and recipient isolation require backend authorization and persistence. |
| ADM-01–04 | PASS | `features/director/director.test.jsx`, `features/mockServices.test.js`. |
| INT-01–05 | NOT TESTED comprehensively | Sampled responsive/theme evidence is in the QA report; all locales, RTL, desktop/mobile popovers, and every screen were not tested. |

## Test evidence for this update

The evidence below is the latest complete frontend run available before this
documentation-only alignment. No tests, lint, build, or browser workflow were re-run
for this documentation update.

- Targeted event/service/database run: **3 files, 65 tests passed**.
- Default parallel suite: **3 consecutive runs, each 32 files / 299 tests passed**.
- Full serial suite: **32 files / 299 tests passed**.
- ESLint: **passed**.
- Production build: **passed**, 2,333 modules transformed; largest JS asset
  288.17 kB minified / 87.51 kB gzip.
- `git diff --check` and trailing-whitespace checks for the new reports: **passed**.

No backend implementation was started.
