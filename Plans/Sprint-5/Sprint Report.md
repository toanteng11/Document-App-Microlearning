# Sprint 5 Report - Messaging, Support Tickets & Notifications

> Status: Sprint 5 completed on 2026-06-30. Automated QA passed and live smoke was confirmed after MongoDB Atlas access was fixed.

---

## 1. Sprint Summary

| Item | Result |
| ---- | ------ |
| Sprint | Sprint 5 |
| Theme | Messaging, support tickets, notifications |
| Date started | 2026-06-30 |
| Date closed | Full Sprint 5 closeout: 2026-06-30 |
| Overall status | Completed |
| Backend status | Completed |
| Frontend status | Completed |
| QA status | Automated backend/frontend QA passed; live cloud smoke passed |

---

## 2. Completed Scope

| Area | Planned outcome | Status | Evidence |
| ---- | --------------- | ------ | -------- |
| Messaging backend | `sendMessage`, conversation APIs, mark read, unread count | Done | `messaging-tickets-notifications.test.ts` |
| Ticket backend | Create/my/admin/assign/resolve/close | Done | `messaging-tickets-notifications.test.ts` |
| Notification backend | Persist/list/count/mark read/all read | Done | `messaging-tickets-notifications.test.ts`, course completion assertion in Sprint 4 progress test |
| Messaging frontend | Learner/instructor inbox | Done | `/learn/messages`, `/instructor/messages`, GraphQL mocks in `Sprint5Communication.test.tsx` |
| Ticket frontend | User create/my tickets, admin queue/detail | Done | `/support/new`, `/support/my`, `/instructor/support/new`, `/admin/tickets`, `/admin/tickets/:ticketId` |
| Notification frontend | Badge and notification center | Done | `/notifications`, unread badge, list/read/all read operations |
| Tests | Backend/frontend tests for Sprint 5 scope | Done automated | Backend lint/test/build pass; frontend lint/test/build pass |

---

## 3. Backend Evidence

| Command/Test | Result | Notes |
| ------------ | ------ | ----- |
| `cd Backend && npm run lint` | PASS | ESLint passed |
| `cd Backend && npm test` | PASS | 8 test files, 50 tests passed |
| `cd Backend && npm run build` | PASS | TypeScript build passed |
| Messaging tests | PASS | send/list/read/count, relationship guards |
| Ticket tests | PASS | create/my/admin/assign/resolve/close, invalid state checks |
| Notification tests | PASS | list/count/read/all read, owner-only access, `expires_at` target |
| Sprint 5 smoke seed | PASS live/user-confirmed | `seed:sprint5` is idempotent by upsert; live smoke data was available for learner/instructor/admin checks |

---

## 4. Frontend Evidence

| Command/Test | Result | Notes |
| ------------ | ------ | ----- |
| `cd Frontend && npm run lint` | PASS | ESLint passed |
| `cd Frontend && npm test` | PASS | 11 test files, 46 tests passed |
| `cd Frontend && npm run build` | PASS | TypeScript + Vite build passed |
| Messaging UI tests | PASS | Inbox GraphQL mock render, composer empty/max/submit coverage |
| Ticket UI tests | PASS | Ticket form validation/trim, admin workflow assign confirmation |
| Notification UI tests | PASS | Notification row link and mark-read action |
| Build warning | PASS with warning | Vite chunk >500kB warning remains; lazy loading/code splitting is tracked for hardening |

---

## 5. Manual Smoke Result

| Flow | Status | Notes |
| ---- | ------ | ----- |
| Learner sends message | PASS automated | Covered by backend integration test |
| Instructor reads/replies | PASS automated | Read state covered; reply uses same `sendMessage` guard |
| Message unread count | PASS automated | Covered by backend integration test |
| Create support ticket | PASS automated | Covered by backend integration test |
| Admin assign ticket | PASS automated | Covered by backend integration test |
| Admin resolve ticket | PASS automated | Covered by backend integration test |
| Admin close ticket | PASS automated | Covered by backend integration test |
| Notification list/count/read | PASS automated | Covered by backend integration test |
| Frontend messaging UI | PASS live/user-confirmed | Component/route mock tests passed; live GraphQL actor smoke passed |
| Frontend support UI | PASS live/user-confirmed | Ticket form/admin workflow tests passed; admin ticket queue live query passed |
| Frontend notification UI | PASS live/user-confirmed | Notification component tests passed; live notification queries passed |
| Sprint 0-4 regression | PASS automated | Backend full test suite and frontend full test suite passed |

Live cloud smoke check:

| Check | Result | Notes |
| ----- | ------ | ----- |
| Backend `localhost:4000` | PASS | Port open and GraphQL `serverInfo` responded |
| Frontend `localhost:5173` | PASS | Port open |
| Learner smoke account | PASS | Login + conversations + ticket list + notifications query passed |
| Instructor smoke account | PASS | Login + conversations + unread message count + notifications query passed |
| Admin smoke account | PASS | Login + ticket queue + notifications query passed |
| Live browser UI smoke | PASS user-confirmed | User confirmed manual flow succeeded after Atlas whitelist/access fix |

---

## 6. Not Completed / Deferred Items

| Item | Reason | Mitigation | Target sprint |
| ---- | ------ | ---------- | ------------- |
| Realtime messaging | P2 per roadmap | Polling/refetch in MVP | P2 |
| Message report/moderation queue | Future scope needs report model | Keep moderation_status field ready | P1/Future |
| Full admin users/courses/audit UI | Roadmap Sprint 6 | Sprint 5 only minimal admin ticket flow | Sprint 6 |
| Support staff role | MVP only has admin | Future RBAC extension | Future |
| Message/ticket attachments | Upload hardening later | Text-only Sprint 5 | Sprint 7 |
| Email/push notifications | MVP only in-app | Persist notification records now | Future |
| Notification purge job evidence | Depends on job runner | Store `expires_at`; add purge job evidence in hardening | Sprint 7/8 |
| Admin assignee selector | Backend has no admin-list API yet | Sprint 5 supports `Assign to me`; richer admin user picker belongs with Sprint 6 admin users | Sprint 6 |

---

## 7. Bugs / Risks

| Issue | Severity | Owner | Next action |
| ----- | -------- | ----- | ----------- |
| No open automated or live smoke failure after QA | Low | Team | Sprint 5 can move to Sprint 6 planning |
| Live cloud access can fail if IP changes | Medium | QA/DevOps | Keep MongoDB Atlas Network Access updated for the current development machine |
| Frontend bundle warning >500kB | Low | Frontend | Add route-level lazy loading/code splitting in hardening sprint |

---

## 8. Decision Log

| Decision | Reason | Impact |
| -------- | ------ | ------ |
| No `conversations` collection | BA model stores `messages`; `Conversation` is GraphQL derived view | Lower schema complexity, queries must group by course/partner |
| Polling/refetch instead of realtime | Roadmap marks realtime messaging P2 | Simpler MVP, acceptable for Sprint 5 |
| Admin ticket flow is minimal | Full admin/audit dashboard is Sprint 6 | Ticket lifecycle works without expanding admin scope too early |
| In-app notification only | BA MVP does not require email/push | Notification center is source for user-facing updates |
| Ticket comments deferred | Current BA API has no comment mutation/type | Avoid inventing unsupported scope |
| Admin ticket assign uses current admin | No frontend/API contract exists for listing admin assignees in Sprint 5 | Keeps ticket lifecycle usable now; Sprint 6 can add admin user picker |

---

## 9. Sprint 6 Handoff Notes

| Sprint 6 input | Notes |
| -------------- | ----- |
| Admin ticket data | Use created ticket queue/status data for admin dashboard KPI |
| Audit side effects | Ticket assignment/resolve/close should produce audit events if persistence is implemented |
| Notification data | Can support admin/system notification view if BA expands |
| Message moderation field | `moderation_status` can support future report/moderation queue |
| User/admin screens | Sprint 6 should add full users/courses/audit admin management |
