# 00 - Sprint 4 Overview

> **Sprint:** Sprint 4 - Learner Enrollment, Payment Demo & Learning Progress  
> **Milestone:** `M3 - Learner Learning Flow`  
> **Dua tren:** Sprint 0 foundation, Sprint 1 Auth/Profile, Sprint 2 Course Catalog/Core, Sprint 3 Content Authoring da hoan thanh.  
> **Trang thai:** Ready for detailed planning, chua code.

---

## 1. Sprint Goal

Sprint 4 bien published course co section/lesson that thanh mot luong hoc end-to-end cho learner.

Cuoi sprint, learner phai co the:

| Goal                           | Ket qua mong muon                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| Enroll free course             | Course `price = 0` tao enrollment `active` ngay                                               |
| Paid course demo checkout      | Course `price > 0` tao payment session, hien amount/countdown, confirm paid va tao enrollment |
| Access locked lesson dung rule | Chua enroll chi xem free preview; enrolled learner xem full content                           |
| Hoc lesson theo type           | Video, flashcard, article render dung content Sprint 3                                        |
| Luu progress                   | Video position va lesson completion duoc luu theo enrollment                                  |
| Tinh progress                  | `progress_percent` do backend tinh, client khong ghi truc tiep                                |
| Complete course                | 100% lessons completed thi enrollment `completed`, set `completed_at`                         |

---

## 2. BA References

| Area                    | BA reference                                                                                                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Business rules          | `BR-ENROLL-01..09`, `BR-PAY-01..05`, `BR-PROGRESS-01..09`, `BR-LESSON-06`, `BR-LESSON-08`                                                                                                                                                 |
| Functional requirements | `FR-034..044`, `FR-095..098`                                                                                                                                                                                                              |
| User flows              | `Flow 03 - Learner Enroll Course`, `Flow 04 - Learner Learning & Progress`                                                                                                                                                                |
| GraphQL operations      | `enrollCourse`, `createPaymentSession`, `confirmPaymentSession`, `getPaymentSession`, `getMyEnrollments`, `getEnrollmentDetail`, `checkEnrollment`, `getCourseProgress`, `getLessonProgress`, `updateVideoPosition`, `markLessonComplete` |
| Screens                 | `SCR-CMN-03`, `SCR-PAY-01`, `SCR-LRN-01..06`                                                                                                                                                                                              |
| Tests                   | `TC-ENROLL-01..06`, `TC-PAY-01..04`, `TC-PROGRESS-01..07`                                                                                                                                                                                 |

---

## 3. Sprint 3 Input

Sprint 4 duoc phep gia dinh cac nen sau da co:

| Input                           | Status                                                                  |
| ------------------------------- | ----------------------------------------------------------------------- |
| Auth/Profile thật               | Done Sprint 1                                                           |
| Learner role guard              | Done Sprint 1                                                           |
| Published course catalog/detail | Done Sprint 2                                                           |
| Course price/free/paid field    | Done Sprint 2                                                           |
| Section/Lesson content tree     | Done Sprint 3                                                           |
| Lesson `is_free_preview`        | Done Sprint 3                                                           |
| `getLessonById` baseline        | Done Sprint 3                                                           |
| Course public outline           | Done Sprint 3                                                           |
| Payment demo contract shell     | Baseline Sprint 0, can be replaced by DB-backed Sprint 4 implementation |

Neu mot nen tren loi khi bat dau Sprint 4, sua nhu regression truoc khi mo learning feature moi.

---

## 4. In Scope

### 4.1 Backend

| Module          | Scope                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Enrollment      | Models, service, queries, free enrollment, cancel, re-enroll           |
| Payment Session | DB-backed mock session, countdown expiry, confirm idempotent           |
| Progress        | Lesson progress model, video position, mark complete, progress percent |
| Learning Access | Central guard for owner/free preview/enrolled learner/admin            |
| Course counters | Increment `enrollment_count` dung rule, update `last_accessed_at`      |
| GraphQL         | Types/enums/queries/mutations theo BA                                  |
| Tests           | Integration tests cho positive, negative, idempotency, access guard    |

### 4.2 Frontend

| Area                  | Scope                                                           |
| --------------------- | --------------------------------------------------------------- |
| Course detail CTA     | Check enrollment, free enroll, paid checkout, continue learning |
| Mock payment checkout | Amount, countdown, expired, processing, success                 |
| Learner dashboard     | My courses, progress cards, continue learning                   |
| My courses            | Active/completed/cancelled tabs                                 |
| Course progress       | Progress tree by section/lesson                                 |
| Lesson player         | Video, flashcard, article reader                                |
| Player navigation     | Previous/next lesson, return progress, locked/forbidden states  |
| Tests                 | Component/route tests for critical states                       |

### 4.3 Database/API/QA/DevOps

| Area         | Scope                                                                            |
| ------------ | -------------------------------------------------------------------------------- |
| Database     | `enrollments`, `payment_sessions`, `lesson_progress`                             |
| Env          | `PAYMENT_SESSION_TTL_MINUTES`, `PAYMENT_MOCK_CHECKOUT_ENABLED`                   |
| API examples | Apollo examples for free enroll, paid checkout, progress                         |
| Seeds        | Free + paid published course with lessons, active/cancelled/completed enrollment |
| QA           | Backend/frontend automation + manual smoke                                       |

---

## 5. Out Of Scope

| Item                                         | Target                                                                        |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| Real payment provider/webhook/refund/revenue | P2                                                                            |
| Course stats full analytics/drop-off UI      | Sprint 5+ or instructor analytics pass                                        |
| Messaging between learner/instructor         | Sprint 5                                                                      |
| Support ticket                               | Sprint 5                                                                      |
| Notification center full UI                  | Sprint 5; Sprint 4 may create notification hooks if backend foundation exists |
| Admin enrollment/payment management          | Sprint 6+                                                                     |
| Upload/media hardening                       | Sprint 7                                                                      |
| Quiz/certificate/review/engagement           | P1/P2                                                                         |

---

## 6. Key Business Decisions

| Decision                 | Sprint 4 chot                                                                           |
| ------------------------ | --------------------------------------------------------------------------------------- |
| Paid course              | Use mock payment session only; no bank/provider                                         |
| Amount                   | Backend snapshots `Course.price`; frontend never sends amount                           |
| Payment TTL              | Config by env, default 10 minutes                                                       |
| Existing pending session | Return active pending if still valid; expire old if past `expires_at`                   |
| Confirm paid             | Idempotent; double click does not create duplicate enrollment                           |
| Free enroll              | `enrollCourse` only for `price = 0`                                                     |
| Paid enroll              | Created by `confirmPaymentSession`; direct `enrollCourse` for paid returns domain error |
| Re-enroll                | Reactivate cancelled enrollment, reset progress, delete old lesson_progress             |
| Completion               | One-way; no public revert                                                               |
| Video complete           | Requires watched percent >= 80%                                                         |
| Course archived          | No new enroll/open learning; existing progress preserved                                |

---

## 7. Definition Of Ready

- [x] Sprint 3 content tree completed and documented.
- [x] Course catalog/detail exists.
- [x] Auth/learner guard exists.
- [x] BA payment demo boundary is documented.
- [x] GraphQL operation names exist in BA contract.
- [x] Database model spec exists for enrollment/payment/progress.
- [x] Screen list and route map exist for learner/payment screens.

---

## 8. Definition Of Done

Sprint 4 chi duoc xem la hoan tat khi:

- [x] Backend GraphQL schema co du Enrollment/Payment/Progress operations.
- [x] Models/indexes for `enrollments`, `payment_sessions`, `lesson_progress` are implemented.
- [x] Free course enroll works and duplicate is blocked.
- [x] Paid course checkout demo works from session create to enrollment active.
- [x] Payment expired/idempotent paths are tested.
- [x] Learner can see dashboard/my courses.
- [x] Learner can open progress tree and lesson player.
- [x] Video position saves and resumes.
- [x] Video completion under 80% is blocked.
- [x] Flashcard/article completion works.
- [x] Progress percent recalculates and enrollment completes at 100%.
- [x] Locked content is not exposed to non-enrolled users.
- [x] Backend lint/test/build pass.
- [x] Frontend lint/test/build pass.
- [x] Sprint Report records evidence and deferred items.

---

## 9. Suggested Build Order

| Order | Batch                        | Output                                              |
| ----: | ---------------------------- | --------------------------------------------------- |
|     1 | DB models/indexes            | Enrollment, PaymentSession, LessonProgress          |
|     2 | GraphQL contract             | Types, enums, queries, mutations                    |
|     3 | EnrollmentService            | Free enroll, check, list, cancel, re-enroll         |
|     4 | PaymentSessionService        | Create/get/confirm/expire/idempotency               |
|     5 | ProgressService              | Video position, mark complete, course progress tree |
|     6 | Learning access guard        | Free preview/enrolled/owner/admin access            |
|     7 | Backend tests                | TC-ENROLL, TC-PAY, TC-PROGRESS                      |
|     8 | Frontend GraphQL docs/types  | Queries/mutations/fragments                         |
|     9 | Course detail CTA            | Check/enroll/paid redirect/continue                 |
|    10 | Payment checkout             | Countdown/pay/success/expired                       |
|    11 | Learner dashboard/my courses | Enrollment cards/tabs                               |
|    12 | Progress/player              | Tree + video/flashcard/article players              |
|    13 | Frontend tests               | CTA/payment/player/progress tests                   |
|    14 | QA closeout                  | Regression, smoke, Sprint Report                    |

---

## 10. Demo Script

1. Login learner.
2. Mo `/courses`.
3. Chon published free course.
4. Bam enroll.
5. Thay CTA chuyen sang continue learning.
6. Mo `/learn`.
7. Mo progress tree.
8. Hoc video lesson, save position, reload va resume.
9. Xem du 80%, mark complete.
10. Hoc flashcard/article va mark complete.
11. Thay progress tang, course completed khi 100%.
12. Quay lai course paid.
13. Bam enroll paid.
14. Checkout screen hien amount/countdown.
15. Bam thanh toan.
16. Success state cap enrollment va redirect continue learning.
17. Thu duplicate enroll/confirm double click, khong tao duplicate.

---

## 11. Risks

| Risk                                   | Impact | Mitigation                                                     |
| -------------------------------------- | ------ | -------------------------------------------------------------- |
| Content access leak                    | High   | Centralize backend `learningAccess` guard; test locked content |
| Payment demo scope creep               | Medium | Hard boundary no provider/webhook/refund                       |
| Duplicate enrollment                   | High   | Unique index + idempotent service                              |
| Progress race/double click             | Medium | Upsert unique progress, idempotent complete                    |
| Video position spam                    | Medium | Client throttles 10s; backend clamps position                  |
| Course modified after enrollment       | Medium | Recompute progress against current published lessons           |
| UI confusing free/paid/enrolled states | Medium | Explicit CTA state machine                                     |

---

## 12. Notes For Sprint 5

| Sprint 5 input              | Notes                                               |
| --------------------------- | --------------------------------------------------- |
| Active/completed enrollment | Can unlock learner-instructor messaging             |
| Course progress data        | Can power notification and instructor stats         |
| Learner dashboard           | Can add messages/tickets/notifications entry points |
| Course completion event     | Can feed notification center                        |
