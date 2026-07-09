# Sprint 8 Task Board - UAT, Performance & Production Release Readiness

---

## 1. Status Legend

| Status | Meaning |
| ------ | ------- |
| `Todo` | Chưa bắt đầu |
| `In Progress` | Đang thực hiện |
| `Review` | Cần review/test lại |
| `Done` | Đã pass acceptance criteria và có evidence |
| `Blocked` | Bị chặn, cần ghi lý do |

---

## 2. Backend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| BE-S8-01 | P0 | Add release metadata source | Sprint 7 stable backend | Safe version/SHA/build fields available without secrets | Done |
| BE-S8-02 | P0 | Extend `serverInfo` or ops endpoint with safe release metadata | BE-S8-01 | Smoke can identify release version/commit | Done |
| BE-S8-03 | P0 | Add release readiness config checker | Env schema | P0 unsafe production config is detected without printing secrets | Done |
| BE-S8-04 | P0 | Add UAT seed script | Existing seed patterns | Idempotent admin/instructor/learner/course/lesson/ticket/notification data | Done |
| BE-S8-05 | P1 | Add release smoke helper script | health/ready/metrics/serverInfo | Script checks API readiness and returns structured output | Done |
| BE-S8-06 | P1 | Add database/index report helper | Mongoose models | Prints expected indexes without connection string | Done |
| BE-S8-07 | P0 | Backend Sprint 8 tests | BE-S8-01..06 | release readiness and UAT seed tests pass | Done |
| BE-S8-08 | P0 | Backend closeout gates | BE-S8-07 | lint/test/build pass | Done |

---

## 3. Frontend Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| FE-S8-01 | P0 | Convert route pages to lazy loading | Current router | Critical routes render via `Suspense`; tests pass | Done |
| FE-S8-02 | P0 | Add manual chunks or route split strategy | FE-S8-01 | Vite chunk warning resolved or measured/accepted | Done |
| FE-S8-03 | P0 | Add app-level error boundary | Current app layout | Unexpected UI error shows safe fallback | Done |
| FE-S8-04 | P0 | Add critical route loading/error polish | FE-S8-01 | Auth/catalog/learning/instructor/admin pages have stable states | Done |
| FE-S8-05 | P0 | Accessibility smoke fixes | Critical screens | Labels/focus/buttons/keyboard path pass | Done |
| FE-S8-06 | P1 | Responsive polish pass | Critical screens | No overlap at mobile/tablet/desktop smoke viewports | Done |
| FE-S8-07 | P0 | Frontend Sprint 8 tests | FE-S8-01..06 | route/error/a11y smoke tests pass | Done |
| FE-S8-08 | P0 | Frontend closeout gates | FE-S8-07 | lint/test/build pass | Done |

---

## 4. Database / GraphQL / API Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| API-S8-01 | P0 | Generate GraphQL schema artifact | Backend build | Schema artifact stored or evidence path recorded | Done |
| API-S8-02 | P0 | Review schema breaking changes | API-S8-01 | No unintended breaking change | Done |
| API-S8-03 | P0 | Verify UAT API operation catalog | UAT matrix | Every UAT critical path maps to operation/endpoint | Done |
| DB-S8-01 | P0 | Verify all production indexes | Mongoose models | Index report covers all core collections | Done |
| DB-S8-02 | P0 | Prepare backup/restore drill evidence | MongoDB Atlas access | Restore drill report or exact blocker/owner recorded | Done |
| DB-S8-03 | P1 | Review autoIndex/index migration posture | Env/deployment docs | Production index strategy documented | Done |

---

## 5. QA / UAT / DevOps Tasks

| ID | Priority | Task | Dependency | Acceptance criteria | Status |
| -- | -------- | ---- | ---------- | ------------------- | ------ |
| QA-S8-01 | P0 | Run backend automated gates | BE-S8 | lint/test/build pass | Done |
| QA-S8-02 | P0 | Run frontend automated gates | FE-S8 | lint/test/build pass | Done |
| QA-S8-03 | P0 | Execute UAT actor matrix | UAT data ready | P0/P1 critical path results recorded | Done |
| QA-S8-04 | P0 | Execute security smoke | Sprint 7 hardening | Auth/RBAC/CSRF/rate/depth/error masking pass | Done |
| QA-S8-05 | P0 | Execute upload smoke | Cloudinary/local provider | Avatar/course/video positive and negative pass | Done |
| QA-S8-06 | P0 | Execute release smoke | build artifacts | health/ready/metrics/frontend preview pass | Done |
| OPS-S8-01 | P0 | Complete production evidence pack | QA-S8 | Evidence has owner/result/path | Done |
| OPS-S8-02 | P0 | Complete Go/No-Go decision | OPS-S8-01 | Decision and risk acceptance recorded | Done |
| OPS-S8-03 | P1 | Complete rollback runbook | Release docs | Rollback path reviewed | Done |
| OPS-S8-04 | P1 | Complete Sprint Report | All evidence | Sprint 8 closeout status clear | Done |

---

## 6. Exit Checklist

- [x] Backend P0 tasks Done.
- [x] Frontend P0 tasks Done.
- [x] Database/API P0 tasks Done.
- [x] QA/UAT P0 tasks Done.
- [x] Evidence pack complete.
- [x] Go/No-Go decision complete.
- [x] Deferred risks recorded.
- [x] Sprint 9/deployment or post-MVP handoff notes recorded if needed.
