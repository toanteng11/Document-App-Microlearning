# Sprint 4 - Learner Enrollment, Payment Demo & Learning Progress

> **Muc dich:** Chuyen published course tree tu Sprint 3 thanh luong hoc that cho Learner: enroll free course, checkout mo phong cho paid course, lesson player va progress tracking.

---

## 1. Document Map

| File                                             | Muc dich                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `00-Sprint-4-Overview.md`                        | Muc tieu, scope, BA references, Definition of Ready/Done, demo script                          |
| `01-Backend-Enrollment-Payment-Progress-Plan.md` | Ke hoach backend cho EnrollmentService, PaymentSessionService, ProgressService va access guard |
| `02-Frontend-Learner-Learning-Payment-Plan.md`   | Ke hoach frontend cho course CTA, payment checkout, learner dashboard, player va progress      |
| `03-Database-GraphQL-API-Plan.md`                | Database schema/index, GraphQL contract, resolver map, Apollo test examples                    |
| `04-QA-DevOps-Execution-Checklist.md`            | Test matrix, security checklist, smoke script, CI/build gates                                  |
| `05-Sprint-4-Task-Board.md`                      | Task board chi tiet co ID, priority, dependency va acceptance criteria                         |
| `06-Sprint-4-Manual-Smoke-Guide.md`              | Huong dan test tay Apollo/UI cho free enroll, mock payment va progress                         |
| `Sprint Report.md`                               | Bao cao closeout Sprint 4 voi evidence, deferred item va next sprint input                     |

---

## 2. How To Use

1. Doc `00-Sprint-4-Overview.md` de chot scope va ranh gioi.
2. Code backend theo `01` va API contract trong `03`.
3. Code frontend theo `02` sau khi schema backend on dinh.
4. QA theo `04`, update task board `05` khi co evidence.
5. Chay smoke theo `06`, cap nhat `Sprint Report.md` va tao handoff Sprint 5.

Current closeout status: **PASS**. Backend/frontend lint, test and build have passed; deferred items are recorded in `Sprint Report.md`.

---

## 3. Sprint 4 North Star

Cuoi Sprint 4, learner phai hoc duoc mot published course that:

1. Xem course detail.
2. Enroll free course ngay.
3. Voi paid course, tao payment session, xem amount/countdown, bam thanh toan mo phong va duoc cap enrollment.
4. Xem dashboard khoa hoc cua toi.
5. Mo progress tree cua course.
6. Hoc video/flashcard/article lesson.
7. Luu video position.
8. Mark lesson complete.
9. Progress percent tu dong cap nhat.
10. Khi hoc het lessons, enrollment chuyen `completed`.

---

## 4. Hard Boundary

Sprint 4 **khong** lam:

| Out of scope                          | Ly do                                                          |
| ------------------------------------- | -------------------------------------------------------------- |
| Payment provider/ngan hang that       | BA quy dinh MVP chi dung payment session mo phong              |
| Webhook/refund/revenue/payout         | Thuoc P2/payment provider future                               |
| Messaging/notification center day du  | Sprint 5, chi co notification event stub neu backend da co nen |
| Support ticket                        | Sprint 5                                                       |
| Admin/audit dashboard                 | Sprint 6                                                       |
| Upload video cloud hardening          | Sprint 7/hardening                                             |
| Quiz/certificate/review/bookmark/note | P1/P2                                                          |

---

## 5. Source Documents

| Nhom                    | Tai lieu                                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Sprint handoff          | `../Sprint-3/Sprint-4-Handoff.md`, `../Sprint-3/Sprint Report.md`                                                                           |
| Business rules          | `../../BA-Documents/01-requirements/Business-Rules.md`                                                                                      |
| Functional requirements | `../../BA-Documents/01-requirements/Functional-Requirements.md`                                                                             |
| User flow               | `../../BA-Documents/03-user-flows/User-Flow.md`                                                                                             |
| API contract            | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`                                                                                  |
| Database/model          | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md`                                                                       |
| Backend contract        | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`, `Validation-Spec.md`                                           |
| UI/routes               | `../../BA-Documents/05-ui-ux/Screen-List.md`, `../../BA-Documents/09-frontend-implementation/Route-Map.md`, `Screen-Implementation-Spec.md` |
| QA                      | `../../BA-Documents/06-testing/Test-Cases.md`, `../../BA-Documents/07-production-readiness/UAT-Acceptance-Criteria.md`                      |
