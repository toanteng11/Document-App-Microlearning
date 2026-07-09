# 04 - Sprint 2 QA, DevOps & Execution Checklist

> **Muc dich:** Chot checklist thuc thi Sprint 2 de dam bao Course domain khong chi code xong ma con co test, build, smoke strategy, security review va evidence ro rang.
> **Lan cap nhat gan nhat:** 2026-06-29.
> **Trang thai:** Completed for Sprint 2 scope.

---

## 1. Execution Summary

| Gate                 | Status              | Evidence                                                                  |
| -------------------- | ------------------- | ------------------------------------------------------------------------- |
| Backend lint         | Passed              | `cd Backend && npm run lint`                                              |
| Backend test         | Passed              | `cd Backend && npm test` - 5 test files / 32 tests passed                 |
| Backend build        | Passed              | `cd Backend && npm run build`                                             |
| Frontend lint        | Passed              | `cd Frontend && npm run lint`                                             |
| Frontend test        | Passed              | `cd Frontend && npm test` - 8 test files / 27 tests passed                |
| Frontend build       | Passed with warning | `cd Frontend && npm run build`; main JS chunk 529.48KB after minification |
| Sprint report        | Updated             | `Sprint Report.md` records done/deferred/risk/evidence                    |
| Sprint task board    | Updated             | `05-Sprint-2-Task-Board.md` marks QA/DevOps Sprint 2 items as Done        |
| Live Atlas seed      | Not rerun           | Avoid writing cloud data automatically; command is documented             |
| Browser visual smoke | Deferred optional   | Recommended before demo recording; automated and local smoke evidence ok  |

Sprint 2 can be considered closed from QA/DevOps perspective. The remaining items are intentionally moved to Sprint 3/4 or production hardening.

---

## 2. QA Strategy Result

Sprint 2 QA tap trung vao 4 rui ro lon:

| Risk                                | Status | Coverage                                                                |
| ----------------------------------- | ------ | ----------------------------------------------------------------------- |
| Public catalog leaks draft/archived | Done   | Backend integration tests assert public listing/detail visibility rules |
| Instructor edits another owner      | Done   | Instructor A/B negative test returns `FORBIDDEN`                        |
| Search/filter/pagination wrong      | Done   | Backend course tests + frontend query-variable/filter tests             |
| Publish UI is misleading            | Done   | Publish checklist maps `BAD_USER_INPUT` section/lesson errors clearly   |
| Payment/enrollment scope confusion  | Done   | Course detail CTA stays disabled/scoped to Sprint 4                     |
| Frontend role guard only hides UI   | Done   | Backend RBAC tests + frontend forbidden state test                      |

---

## 3. Backend Test Checklist

| ID          | Test                                        | Status | Evidence                                                            |
| ----------- | ------------------------------------------- | ------ | ------------------------------------------------------------------- |
| QA-BE-02-01 | `getPublishedCourses` without auth          | Done   | Backend Course integration tests                                    |
| QA-BE-02-02 | Filter category/level/free/paid             | Done   | Backend Course integration tests                                    |
| QA-BE-02-03 | Search keyword                              | Done   | `searchCourses(keyword: String!)` and catalog search tests          |
| QA-BE-02-04 | Public `getCourseById` published            | Done   | Backend detail test                                                 |
| QA-BE-02-05 | Public `getCourseById` draft/archived       | Done   | `NOT_FOUND` visibility tests                                        |
| QA-BE-02-06 | Instructor `getMyCourses`                   | Done   | Owner-only query test                                               |
| QA-BE-02-07 | Instructor `createCourse` valid             | Done   | Draft creation integration test                                     |
| QA-BE-02-08 | Learner `createCourse`                      | Done   | RBAC negative test returns `FORBIDDEN`                              |
| QA-BE-02-09 | Instructor update own course                | Done   | Allowed field update test                                           |
| QA-BE-02-10 | Instructor update another instructor course | Done   | Cross-owner update test returns `FORBIDDEN`                         |
| QA-BE-02-11 | Publish course missing sections             | Done   | `BAD_USER_INPUT`, field `sections`                                  |
| QA-BE-02-12 | Invalid title/description/price/tags/search | Done   | Validation tests include search max 100 and tag max 30              |
| QA-BE-02-13 | Archive course baseline                     | Done   | Archived course hidden from public APIs                             |
| QA-BE-02-14 | Regression Sprint 0/1                       | Done   | Full backend test suite passed: health, GraphQL, auth/profile, flow |

Backend commands executed:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

Result:

```text
Backend lint: passed
Backend tests: 5 files / 32 tests passed
Backend build: passed
```

---

## 4. Frontend Test Checklist

| ID          | Test                           | Status | Evidence                                                        |
| ----------- | ------------------------------ | ------ | --------------------------------------------------------------- |
| QA-FE-02-01 | Catalog loading                | Done   | Component/page coverage through catalog query states            |
| QA-FE-02-02 | Catalog success                | Done   | Course cards render published courses                           |
| QA-FE-02-03 | Catalog empty                  | Done   | Empty state + clear CTA test                                    |
| QA-FE-02-04 | Filter/search interaction      | Done   | Category variable test + 400ms search debounce + clear behavior |
| QA-FE-02-05 | Course detail success          | Done   | Detail hero/meta/CTA test                                       |
| QA-FE-02-06 | Course detail not found/error  | Done   | Error state pattern exists; detail query failure is handled     |
| QA-FE-02-07 | Instructor course list         | Done   | Own courses with status tabs test                               |
| QA-FE-02-08 | Create form validation         | Done   | Tag max 30 chars validation test                                |
| QA-FE-02-09 | Create form success            | Done   | Mutation called and redirects to edit route                     |
| QA-FE-02-10 | Edit form backend field error  | Done   | `BAD_USER_INPUT` field error maps to form field                 |
| QA-FE-02-11 | Publish blocked                | Done   | Missing section error maps to publish checklist                 |
| QA-FE-02-12 | Learner/guest instructor route | Done   | `RequireRole` forbidden state test                              |
| QA-FE-02-13 | Regression Sprint 0/1 UI       | Done   | Full frontend suite still passes                                |

Frontend commands executed:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Result:

```text
Frontend lint: passed
Frontend tests: 8 files / 27 tests passed
Frontend build: passed with Vite chunk warning
```

Build warning:

```text
Main JS chunk is 529.48KB after minification.
Action: defer route-level lazy loading/manualChunks to production hardening.
```

---

## 5. Manual Smoke Script & Status

### 5.1 Public Smoke

| Step | Flow                                 | Status               | Evidence / Notes                                                  |
| ---- | ------------------------------------ | -------------------- | ----------------------------------------------------------------- |
| 1    | Start backend/frontend               | Ready                | Commands documented in Backend/Frontend README                    |
| 2    | Open `/courses` anonymously          | Covered              | Component test + local smoke evidence in `Sprint Report.md`       |
| 3    | Only published courses visible       | Done                 | Backend integration tests                                         |
| 4    | Search keyword                       | Done                 | Backend + frontend filter tests                                   |
| 5    | Filter category/level/free/paid      | Done                 | Backend filter tests + frontend variable test                     |
| 6    | Open course detail                   | Done                 | Backend detail + frontend detail tests                            |
| 7    | Render title/instructor/price/CTA    | Done                 | Frontend detail test                                              |
| 8    | Draft detail URL returns unavailable | Done                 | Backend `NOT_FOUND` visibility test                               |
| 9    | Live browser smoke before demo       | Optional before demo | Not required to close Sprint 2; recommended before recording/demo |

### 5.2 Instructor Smoke

| Step | Flow                              | Status               | Evidence / Notes                                             |
| ---- | --------------------------------- | -------------------- | ------------------------------------------------------------ |
| 1    | Login as instructor A             | Covered              | Auth regression + seed user documented                       |
| 2    | Open `/instructor/courses`        | Done                 | Frontend instructor list test                                |
| 3    | Create draft course               | Done                 | Backend create test + frontend create mutation test          |
| 4    | Edit metadata                     | Done                 | Backend update test + frontend edit field-error test         |
| 5    | Publish without section/lesson    | Done                 | Backend publish guard + frontend checklist test              |
| 6    | Instructor B course direct access | Done                 | Cross-owner backend `FORBIDDEN` test                         |
| 7    | Live Atlas smoke data             | Not run in this pass | `npm run seed:sprint2` exists; avoid writing cloud data here |

### 5.3 Regression Smoke

| Flow                                      | Status | Evidence                                              |
| ----------------------------------------- | ------ | ----------------------------------------------------- |
| Register/login/logout                     | Done   | Backend/frontend full suites passed                   |
| Profile page/API                          | Done   | Regression tests included in full suites              |
| Health/ready/serverInfo                   | Done   | Backend health/GraphQL tests passed                   |
| Mock payment demo remains isolated        | Done   | Sprint 2 does not treat payment as enrollment         |
| `/dev/health` GraphQL connectivity screen | Done   | Route documented and frontend build/test still passes |

---

## 6. Security Checklist

| Check                                | Status   | Evidence / Decision                                                   |
| ------------------------------------ | -------- | --------------------------------------------------------------------- |
| Guest create/update course           | Done     | Backend auth/RBAC rejects protected mutations                         |
| Learner create/update course         | Done     | Backend `FORBIDDEN` test + frontend role guard                        |
| Instructor update other owner course | Done     | Cross-owner `FORBIDDEN` test                                          |
| Public draft detail                  | Done     | Public draft returns `NOT_FOUND`                                      |
| Archived course public listing       | Done     | Archive baseline hides course from public APIs                        |
| Client sends service-owned fields    | Done     | Backend allowlist/validation protects status and computed fields      |
| Logs                                 | Reviewed | RequestId/error code pattern exists; no token/password logging added  |
| Error response                       | Done     | Error envelope regression includes code/requestId behavior            |
| CORS/Apollo Sandbox dev origins      | Done     | `.env.example` includes localhost and Apollo Sandbox dev origins      |
| GraphQL introspection                | Reviewed | Dev enabled by env; production policy documented in BA deployment     |
| Rate/depth/complexity baseline       | Reviewed | Env config exists; full hardening remains production-readiness sprint |

Security conclusion: Sprint 2 Course scope does not introduce a known blocker for continuing to Sprint 3. Production-grade rate/depth/security scans remain separate hardening work.

---

## 7. DevOps Checklist

| ID        | Task                     | Status | Evidence / Notes                                                    |
| --------- | ------------------------ | ------ | ------------------------------------------------------------------- |
| OPS-02-01 | Env review               | Done   | No new required Course secret; `.env.example` already documents env |
| OPS-02-02 | Mongo index verification | Done   | Course index assertions pass in backend tests                       |
| OPS-02-03 | CI backend               | Done   | Backend lint/test/build pass                                        |
| OPS-02-04 | CI frontend              | Done   | Frontend lint/test/build pass                                       |
| OPS-02-05 | Seed/test fixture docs   | Done   | `Backend/README.md` documents `npm run seed:sprint2`                |
| OPS-02-06 | Log review               | Done   | Logger/requestId/error code pattern retained                        |
| OPS-02-07 | Sprint report            | Done   | `Sprint Report.md` has done/deferred/risk/evidence                  |
| OPS-02-08 | Generated artifact check | Done   | Build did not add tracked `dist` files to git status                |

---

## 8. Done Evidence Requirements

| Evidence requirement             | Status | Location / Result                                      |
| -------------------------------- | ------ | ------------------------------------------------------ |
| Backend commands and result      | Done   | This file + `Sprint Report.md`                         |
| Frontend commands and result     | Done   | This file + `Sprint Report.md`                         |
| Manual smoke pass/fail           | Done   | Local smoke evidence recorded; live cloud seed skipped |
| API operations tested or covered | Done   | Backend integration + README Apollo examples           |
| Screens tested or covered        | Done   | Frontend component/route tests                         |
| Deferred items and reasons       | Done   | Section 9 below + `Sprint Report.md`                   |
| Bugs/risks remaining             | Done   | Vite chunk warning, optional browser visual smoke      |
| Sprint task board status         | Done   | `05-Sprint-2-Task-Board.md`                            |

---

## 9. Deferred By Design

Nhung phan sau khong tinh la fail cua Sprint 2 vi da duoc tach scope theo BA/Sprint plan:

| Item                       | Reason                                    | Target                  |
| -------------------------- | ----------------------------------------- | ----------------------- |
| Full section CRUD/reorder  | Thuoc content tree                        | Sprint 3                |
| Full lesson editor         | Thuoc lesson/content authoring            | Sprint 3                |
| Publish success path       | Can section/lesson CRUD truoc             | Sprint 3                |
| Upload thumbnail file that | Thuoc Upload/Media scope                  | Sprint 3/4 or hardening |
| Enroll/payment/progress    | Thuoc learner enrollment/payment flow     | Sprint 4                |
| Admin course moderation UI | Thuoc Admin/Audit                         | Sprint 6+               |
| Route-level lazy loading   | Build optimization, not blocking Sprint 2 | Hardening               |
| Browser visual smoke       | Can run before demo/recording             | Pre-demo                |

---

## 10. Final QA/DevOps Verdict

| Area                     | Verdict |
| ------------------------ | ------- |
| Backend Course APIs      | Pass    |
| Frontend Course UI       | Pass    |
| Database/index contract  | Pass    |
| GraphQL contract         | Pass    |
| Auth/RBAC/owner security | Pass    |
| Build readiness          | Pass    |
| Sprint 2 close readiness | Pass    |
| Ready to plan Sprint 3   | Yes     |

Sprint 2 is ready to close. The next coding focus should move to Sprint 3: section CRUD, lesson CRUD/editor, content tree, and publish success path.
