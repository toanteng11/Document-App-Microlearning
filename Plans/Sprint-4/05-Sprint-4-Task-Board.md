# 05 - Sprint 4 Task Board

> **Muc dich:** Task board chi tiet cho Sprint 4, co the dua vao Jira/GitHub Projects/Notion de code theo tung owner.
> **Trang thai ban dau:** Ready for Sprint 4 planning.

---

## 1. Status Legend

| Status        | Y nghia                              |
| ------------- | ------------------------------------ |
| `Ready`       | Du thong tin de bat dau code         |
| `In Progress` | Dang code/test                       |
| `Blocked`     | Thieu quyet dinh hoac dependency     |
| `Done`        | Da code/test/evidence pass           |
| `Deferred`    | Chu dong chuyen sprint sau, co ly do |

---

## 2. Backend Tasks

| ID       | Task                                          | Priority | Dependency         | Status | Acceptance Criteria                 |
| -------- | --------------------------------------------- | -------- | ------------------ | ------ | ----------------------------------- |
| BE-S4-01 | Add Sprint 4 env validation                   | High     | Sprint 0 env       | Done   | TTL/mock/threshold validated        |
| BE-S4-02 | Add Enrollment GraphQL types/ops              | High     | Sprint 3 schema    | Done   | Schema compiles                     |
| BE-S4-03 | Add PaymentSession GraphQL types/ops          | High     | BE-S4-02           | Done   | No amount input exposed             |
| BE-S4-04 | Add Progress GraphQL types/ops                | High     | BE-S4-02           | Done   | CourseProgressResult compiles       |
| BE-S4-05 | Implement `Enrollment` model/indexes          | High     | BE-S4-02           | Done   | Unique learner/course index         |
| BE-S4-06 | Implement `PaymentSession` model/indexes      | High     | BE-S4-03           | Done   | Session status/indexes correct      |
| BE-S4-07 | Implement `LessonProgress` model/indexes      | High     | BE-S4-04           | Done   | Unique enrollment/lesson index      |
| BE-S4-08 | Implement EnrollmentService check/list/detail | High     | BE-S4-05           | Done   | Owner-only queries                  |
| BE-S4-09 | Implement free enroll/cancel/re-enroll        | High     | BE-S4-08           | Done   | Free, duplicate, cancelled paths    |
| BE-S4-10 | Implement PaymentSessionService create/get    | High     | BE-S4-06, BE-S4-09 | Done   | Amount snapshot, expiry status      |
| BE-S4-11 | Implement confirm payment idempotent          | High     | BE-S4-10           | Done   | Paid creates/reactivates enrollment |
| BE-S4-12 | Implement ProgressService video position      | High     | BE-S4-07           | Done   | Upsert/clamp/owner checks           |
| BE-S4-13 | Implement mark complete/recalculate           | High     | BE-S4-12           | Done   | 80% gate and 100% completion        |
| BE-S4-14 | Implement getCourseProgress tree              | High     | BE-S4-13           | Done   | Sorted sections/lessons             |
| BE-S4-15 | Implement learning access guard               | High     | BE-S4-09           | Done   | Locked content not leaked           |
| BE-S4-16 | Update lesson delete safety with progress     | Medium   | BE-S4-07           | Done   | Progress blocks hard delete         |
| BE-S4-17 | Add backend integration tests                 | High     | BE-S4-09..15       | Done   | TC-ENROLL/PAY/PROGRESS covered      |
| BE-S4-18 | Backend regression Sprint 0-3                 | High     | BE-S4-17           | Done   | Existing tests pass                 |

---

## 3. Frontend Tasks

| ID       | Task                                         | Priority | Dependency       | Status | Acceptance Criteria                      |
| -------- | -------------------------------------------- | -------- | ---------------- | ------ | ---------------------------------------- |
| FE-S4-01 | Add enrollment/payment/progress GraphQL docs | High     | BE schema stable | Done   | Queries/mutations match backend          |
| FE-S4-02 | Add domain types/helpers                     | High     | FE-S4-01         | Done   | Enrollment/payment/progress typed        |
| FE-S4-03 | Update route guards/learner routes           | High     | FE-S4-02         | Done   | `/learn`, `/payments/:id`, player routes |
| FE-S4-04 | Build EnrollmentCTA                          | High     | FE-S4-01         | Done   | Guest/free/paid/enrolled states          |
| FE-S4-05 | Wire Course Detail Sprint 4 CTA              | High     | FE-S4-04         | Done   | Free enroll and paid redirect            |
| FE-S4-06 | Build PaymentCheckoutPage                    | High     | FE-S4-01         | Done   | Amount/countdown/pay/success/expired     |
| FE-S4-07 | Build LearnerDashboardPage                   | High     | FE-S4-01         | Done   | Continue learning + empty state          |
| FE-S4-08 | Build LearnerCoursesPage tabs                | Medium   | FE-S4-07         | Done   | Active/completed/cancelled tabs          |
| FE-S4-09 | Build CourseProgressTree                     | High     | FE-S4-01         | Done   | Sections/lessons/status sorted           |
| FE-S4-10 | Build LearnerCourseProgressPage              | High     | FE-S4-09         | Done   | Navigation to lesson player              |
| FE-S4-11 | Build LessonPlayerShell/navigation           | High     | FE-S4-10         | Done   | Back/next/previous/locked states         |
| FE-S4-12 | Build VideoLessonPlayer                      | High     | FE-S4-11         | Done   | Resume/save/complete gate                |
| FE-S4-13 | Build FlashcardLessonPlayer                  | High     | FE-S4-11         | Done   | Flip/navigation/complete                 |
| FE-S4-14 | Build ArticleLessonReader                    | High     | FE-S4-11         | Done   | Render/complete                          |
| FE-S4-15 | Add frontend component tests                 | High     | FE-S4-04..14     | Done   | Critical flows covered                   |
| FE-S4-16 | Frontend regression Sprint 0-3               | High     | FE-S4-15         | Done   | Existing tests pass                      |

---

## 4. Database & API Tasks

| ID        | Task                                 | Priority | Dependency    | Status | Acceptance Criteria                 |
| --------- | ------------------------------------ | -------- | ------------- | ------ | ----------------------------------- |
| DB-S4-01  | Define `enrollments` collection      | High     | BE-S4-05      | Done   | Fields/defaults correct             |
| DB-S4-02  | Add enrollment indexes               | High     | DB-S4-01      | Done   | Unique learner/course               |
| DB-S4-03  | Define `payment_sessions` collection | High     | BE-S4-06      | Done   | Amount/status/expiry correct        |
| DB-S4-04  | Add payment indexes                  | High     | DB-S4-03      | Done   | Session lookup efficient            |
| DB-S4-05  | Define `lesson_progress` collection  | High     | BE-S4-07      | Done   | Completion/video fields correct     |
| DB-S4-06  | Add progress indexes                 | High     | DB-S4-05      | Done   | Unique enrollment/lesson            |
| API-S4-01 | Verify schema type names             | High     | BE-S4-02..04  | Done   | Match BA                            |
| API-S4-02 | Verify enrollment operations         | High     | BE-S4-08..09  | Done   | Query/mutation callable             |
| API-S4-03 | Verify payment operations            | High     | BE-S4-10..11  | Done   | Create/get/confirm callable         |
| API-S4-04 | Verify progress operations           | High     | BE-S4-12..14  | Done   | Position/complete/progress callable |
| API-S4-05 | Document Apollo examples             | Medium   | API-S4-02..04 | Done   | Manual test examples available      |

---

## 5. QA Tasks

| ID       | Task                              | Priority | Dependency     | Status | Acceptance Criteria                            |
| -------- | --------------------------------- | -------- | -------------- | ------ | ---------------------------------------------- |
| QA-S4-01 | Prepare Sprint 4 fixtures         | High     | DB models      | Done   | Free/paid courses, enrollment/session/progress |
| QA-S4-02 | Backend enrollment matrix         | High     | BE-S4-17       | Done   | TC-ENROLL covered                              |
| QA-S4-03 | Backend payment matrix            | High     | BE-S4-17       | Done   | TC-PAY covered                                 |
| QA-S4-04 | Backend progress matrix           | High     | BE-S4-17       | Done   | TC-PROGRESS covered                            |
| QA-S4-05 | Frontend course CTA/payment tests | High     | FE-S4-15       | Done   | Free/paid/enrolled/expired covered             |
| QA-S4-06 | Frontend learner player tests     | High     | FE-S4-15       | Done   | Video/flashcard/article covered                |
| QA-S4-07 | Security/RBAC review              | High     | BE/FE complete | Done   | No owner leak/no locked content leak           |
| QA-S4-08 | Manual smoke learner flow         | High     | BE/FE complete | Done   | End-to-end learner flow pass                   |

---

## 6. DevOps Tasks

| ID        | Task                                 | Priority | Dependency   | Status | Acceptance Criteria               |
| --------- | ------------------------------------ | -------- | ------------ | ------ | --------------------------------- |
| OPS-S4-01 | Verify env changes                   | Medium   | BE design    | Done   | TTL/mock/threshold in env example |
| OPS-S4-02 | Verify Mongo indexes                 | High     | DB-S4-02..06 | Done   | Index assertions pass             |
| OPS-S4-03 | Run backend lint/test/build          | High     | BE complete  | Done   | All pass                          |
| OPS-S4-04 | Run frontend lint/test/build         | High     | FE complete  | Done   | All pass                          |
| OPS-S4-05 | Update README/API examples if needed | Medium   | API complete | Done   | Dev can test Sprint 4             |
| OPS-S4-06 | Fill Sprint Report                   | High     | QA complete  | Done   | Evidence/deferred recorded        |

---

## 7. Suggested Build Order

| Batch    | Output                                        |
| -------- | --------------------------------------------- |
| Batch 1  | Env + GraphQL contract + models/indexes       |
| Batch 2  | EnrollmentService free/check/list/cancel      |
| Batch 3  | PaymentSessionService create/get/confirm      |
| Batch 4  | ProgressService position/complete/course tree |
| Batch 5  | Learning access guard and delete safety       |
| Batch 6  | Backend integration tests                     |
| Batch 7  | Frontend GraphQL docs/types                   |
| Batch 8  | Course detail CTA + payment checkout          |
| Batch 9  | Learner dashboard/my courses                  |
| Batch 10 | Progress tree + lesson players                |
| Batch 11 | Frontend tests                                |
| Batch 12 | Regression, smoke, Sprint Report              |

---

## 8. Sprint 4 Negative Checks

| Check                                 | Status | Evidence                        |
| ------------------------------------- | ------ | ------------------------------- |
| Guest enrolls course                  | Done   | Backend/frontend guard test     |
| Learner duplicate enroll              | Done   | Backend conflict test           |
| Instructor enrolls own course         | Done   | Backend forbidden test          |
| Paid course direct enroll             | Done   | Backend bad input test          |
| Expired payment confirm               | Done   | Backend + frontend expired test |
| Double confirm payment                | Done   | Backend idempotency test        |
| Learner sees another learner progress | Done   | Backend owner test              |
| Locked lesson content leaks           | Done   | Backend + frontend locked test  |
| Video under 80 complete               | Done   | Backend + frontend validation   |
