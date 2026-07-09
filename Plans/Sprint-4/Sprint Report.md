# Sprint 4 Report - Learner Enrollment, Payment Demo & Learning Progress

> **Muc dich:** Ghi lai ket qua thuc thi Sprint 4 sau khi code/test xong, kem evidence, deferred item va next sprint input.

---

## 1. Sprint Summary

| Item                 | Ket qua                                                         |
| -------------------- | --------------------------------------------------------------- |
| Sprint               | Sprint 4 - Learner Enrollment, Payment Demo & Learning Progress |
| Status               | Backend and frontend completed                                  |
| Start date           | 2026-06-30                                                      |
| End date             | 2026-06-30                                                      |
| Milestone            | `M3 - Learner Learning Flow`                                    |
| Sprint goal achieved | Yes                                                             |

---

## 2. Planned Scope

| Nhom         | Scope                                                                  |
| ------------ | ---------------------------------------------------------------------- |
| Backend      | Enrollment, payment session mock, progress, learning access guard      |
| Frontend     | Course CTA, payment checkout, dashboard, progress tree, lesson player  |
| Database/API | `enrollments`, `payment_sessions`, `lesson_progress`, GraphQL contract |
| QA           | TC-ENROLL, TC-PAY, TC-PROGRESS, access guard, regression               |
| DevOps       | Env, lint/test/build, seed docs, evidence                              |

---

## 3. Completed Items

| ID     | Item                    | Evidence |
| ------ | ----------------------- | -------- |
| BE-S4  | Backend implementation  | Done: enrollment, mock payment, progress, access guard |
| FE-S4  | Frontend implementation | Done: course CTA, checkout, dashboard, my courses, progress, player |
| DB-S4  | Database/indexes        | Done: `enrollments`, `payment_sessions`, `lesson_progress` |
| API-S4 | GraphQL contract        | Done: Sprint 4 queries/mutations exposed and tested    |
| QA-S4  | Automated QA            | Backend 45/45 tests pass; frontend 40/40 tests pass     |
| OPS-S4 | DevOps evidence         | Backend and frontend lint/test/build pass               |

---

## 4. Not Completed / Deferred Items

| Item                        | Ly do                        | Bien phap                                | Target sprint |
| --------------------------- | ---------------------------- | ---------------------------------------- | ------------- |
| Real payment provider       | Out of MVP                   | Keep mock payment only                   | P2            |
| Webhook/refund/revenue      | Requires provider/legal flow | Write provider spec before code          | P2            |
| Messaging                   | Planned Sprint 5             | Use completed enrollment as prerequisite | Sprint 5      |
| Support ticket              | Planned Sprint 5             | Build after learner flow stable          | Sprint 5      |
| Notification center full UI | Planned Sprint 5             | Sprint 4 may emit events only            | Sprint 5      |
| Admin enrollment management | Admin/audit scope            | Build admin view later                   | Sprint 6+     |
| Frontend route-level lazy loading | Build passes, but Vite warns bundle >500 kB | Split large route chunks in hardening sprint | Sprint 7 |

---

## 5. Backend Evidence

| Command/Test                  | Result | Notes |
| ----------------------------- | ------ | ----- |
| `cd Backend && npm run lint`  | PASS   | ESLint passed |
| `cd Backend && npm test`      | PASS   | 7 test files, 45 tests passed |
| `cd Backend && npm run build` | PASS   | TypeScript build passed |
| Enrollment tests              | PASS   | Free enroll, duplicate, list, cancel, re-enroll |
| Payment tests                 | PASS   | Paid mock session, reusable pending session, confirm idempotent, expired session |
| Progress tests                | PASS   | Video 80% gate, position update, lesson completion, course completion |
| Locked content tests          | PASS   | Public/not enrolled blocked, enrolled learner can access |

---

## 6. Frontend Evidence

| Command/Test                     | Result | Notes |
| -------------------------------- | ------ | ----- |
| `cd Frontend && npm run lint`    | PASS   | ESLint passed |
| `cd Frontend && npm test`        | PASS   | 10 test files, 40 tests passed |
| `cd Frontend && npm run build`   | PASS   | TypeScript/Vite build passed; Vite bundle-size warning deferred |
| Course detail CTA tests          | PASS   | Guest, free enroll and paid mock checkout redirect covered |
| Payment checkout tests           | PASS   | Confirm mock payment and continue learning CTA covered |
| Learner dashboard/progress tests | PASS   | Empty dashboard and progress tree covered |
| Lesson player tests              | PASS   | Video, flashcard and article player build/route integration pass |

---

## 7. Manual Smoke Result

| Flow                       | Status | Notes |
| -------------------------- | ------ | ----- |
| Free course enroll         | PASS   | Covered by backend integration test |
| Paid course payment demo   | PASS   | Covered by backend integration test |
| Learner dashboard          | PASS   | Covered by frontend component test |
| Course progress tree       | PASS   | Covered by backend integration test |
| Video position resume      | PASS   | Covered by backend integration test |
| Video complete 80% gate    | PASS   | Covered by backend integration test |
| Flashcard/article complete | PASS   | Covered by backend integration test |
| Course completion          | PASS   | Covered by backend integration test |
| Locked content guard       | PASS   | Covered by backend integration test |

---

## 8. Bugs / Risks

| Issue | Severity | Owner | Next action |
| ----- | -------- | ----- | ----------- |
| Vite production chunk warning >500 kB | Low | Frontend | Add lazy loading/manual chunks in a later hardening sprint |

---

## 9. Decision Log

| Decision                        | Reason              | Impact                      |
| ------------------------------- | ------------------- | --------------------------- |
| Sprint 4 uses mock payment only | BA `BR-PAY-01`      | No bank/provider/webhook    |
| Amount comes from backend       | BA `BR-PAY-04`      | Frontend never sends amount |
| Confirm payment idempotent      | BA `BR-PAY-05`      | Double click safe           |
| Progress percent backend-owned  | BA `BR-PROGRESS-01` | Client display only         |
| Completion one-way              | BA `BR-PROGRESS-04` | No public revert mutation   |

---

## 10. Next Sprint Input

| Sprint 5 input              | Notes                                          |
| --------------------------- | ---------------------------------------------- |
| Active/completed enrollment | Required for learner-instructor messaging      |
| Course completion event     | Useful for notification center                 |
| Learner dashboard           | Entry point for messages/tickets/notifications |
| Progress data               | Can support instructor stats/drop-off          |
