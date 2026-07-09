# 04 - Sprint 4 QA, DevOps & Execution Checklist

> **Muc dich:** Tao checklist QA/DevOps cho Sprint 4 de dam bao luong learner enrollment/payment/progress co evidence ro rang, khong chi code xong.

---

## 1. QA Strategy

Sprint 4 QA tap trung vao 6 rui ro lon:

| Risk                                       | Cach test                               |
| ------------------------------------------ | --------------------------------------- |
| Duplicate enrollment/payment double click  | Unique index + idempotent confirm tests |
| Paid course cap quyen khi chua thanh toan  | Negative access tests                   |
| Payment session expired van tao enrollment | Expiry tests                            |
| Locked lesson content bi lo                | Access guard tests                      |
| Progress tinh sai/completion sai           | Progress percent matrix                 |
| Video complete chua xem du 80%             | Backend + frontend validation           |

---

## 2. Backend Test Checklist

| ID          | Test                                   | Expected                                    |
| ----------- | -------------------------------------- | ------------------------------------------- |
| QA-BE-S4-01 | Free enroll success                    | Enrollment active, course count increments  |
| QA-BE-S4-02 | Duplicate active enroll                | `CONFLICT`, no duplicate                    |
| QA-BE-S4-03 | Instructor owner enroll own course     | `FORBIDDEN`                                 |
| QA-BE-S4-04 | Enroll draft/archived course           | `NOT_FOUND` or `CONFLICT`                   |
| QA-BE-S4-05 | Cancel and re-enroll                   | Reactivated, progress reset                 |
| QA-BE-S4-06 | Paid course via `enrollCourse`         | `BAD_USER_INPUT`                            |
| QA-BE-S4-07 | Create paid session                    | Pending, amount snapshot from course        |
| QA-BE-S4-08 | Create session for free course         | `BAD_USER_INPUT`                            |
| QA-BE-S4-09 | Confirm pending session                | Paid + enrollment active                    |
| QA-BE-S4-10 | Confirm expired session                | `PAYMENT_SESSION_EXPIRED`, no enrollment    |
| QA-BE-S4-11 | Confirm paid session twice             | Same enrollment returned                    |
| QA-BE-S4-12 | Other learner accesses payment session | Forbidden/not found                         |
| QA-BE-S4-13 | Get progress tree                      | Sorted sections/lessons + progress fallback |
| QA-BE-S4-14 | Update video position                  | Upsert, clamp, last accessed updated        |
| QA-BE-S4-15 | Update position for non-video          | `BAD_USER_INPUT`                            |
| QA-BE-S4-16 | Mark video complete under 80%          | `BAD_USER_INPUT`                            |
| QA-BE-S4-17 | Mark video complete >=80%              | Lesson complete, percent updated            |
| QA-BE-S4-18 | Mark article/flashcard complete        | Lesson complete                             |
| QA-BE-S4-19 | Complete final lesson                  | Enrollment completed                        |
| QA-BE-S4-20 | Non-owner progress access              | Forbidden/not found                         |
| QA-BE-S4-21 | Locked content without enrollment      | No full content leaked                      |
| QA-BE-S4-22 | Free preview without enrollment        | Preview full content allowed                |
| QA-BE-S4-23 | Regression Sprint 0-3                  | Existing tests pass                         |

Backend commands:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

---

## 3. Frontend Test Checklist

| ID          | Test                          | Expected                               |
| ----------- | ----------------------------- | -------------------------------------- |
| QA-FE-S4-01 | Course detail guest CTA       | Login redirect with next               |
| QA-FE-S4-02 | Course detail free enroll     | Calls mutation and navigates progress  |
| QA-FE-S4-03 | Course detail paid enroll     | Creates session and navigates checkout |
| QA-FE-S4-04 | Enrolled course detail        | Continue learning CTA                  |
| QA-FE-S4-05 | Payment pending screen        | Amount/countdown/pay visible           |
| QA-FE-S4-06 | Payment expired screen        | Pay disabled, expired copy             |
| QA-FE-S4-07 | Payment success               | Success state and continue CTA         |
| QA-FE-S4-08 | Payment confirm error expired | Maps to expired state                  |
| QA-FE-S4-09 | Learner dashboard empty       | Catalog CTA                            |
| QA-FE-S4-10 | My courses status tabs        | Status query changes by tab            |
| QA-FE-S4-11 | Progress tree                 | Sections/lessons and statuses render   |
| QA-FE-S4-12 | Video player resume           | Uses `last_position_sec`               |
| QA-FE-S4-13 | Video save interval           | Sends update mutation                  |
| QA-FE-S4-14 | Video complete backend error  | Shows inline error                     |
| QA-FE-S4-15 | Flashcard completion          | Completion enabled after final card    |
| QA-FE-S4-16 | Article completion            | Calls complete mutation                |
| QA-FE-S4-17 | Locked/forbidden lesson       | No content rendered                    |
| QA-FE-S4-18 | Regression Sprint 0-3         | Existing tests pass                    |

Frontend commands:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

---

## 4. Manual Smoke Script

### 4.1 Backend/API Smoke

1. Start backend.
2. Login learner.
3. Query published free course.
4. Run `checkEnrollment`.
5. Run `enrollCourse`.
6. Query `getMyEnrollments`.
7. Query `getCourseProgress`.
8. Run `updateVideoPosition` for video lesson.
9. Try `markLessonComplete` before 80%, expect error.
10. Update video position to >=80%, mark complete.
11. Complete flashcard/article.
12. Verify enrollment `completed` if all lessons done.
13. Query published paid course.
14. Run `createPaymentSession`.
15. Run `getPaymentSession`.
16. Run `confirmPaymentSession`.
17. Run confirm again; verify same enrollment.

### 4.2 Frontend Smoke

1. Start backend and frontend.
2. Login learner.
3. Open `/courses/:freeCourseId`.
4. Enroll free course.
5. Land on progress page.
6. Open video lesson, save/resume position, complete.
7. Open flashcard and article, complete both.
8. Confirm course progress reaches 100%.
9. Open `/courses/:paidCourseId`.
10. Click paid enroll.
11. Checkout shows amount/countdown.
12. Click pay.
13. Success state grants access and continue learning.

### 4.3 Regression

1. Auth/Profile still works.
2. Public catalog still works.
3. Instructor course/content authoring still works.
4. Publish success from Sprint 3 still works.
5. Dev payment demo route from older sprint does not conflict with real Sprint 4 payment route.

---

## 5. Security Checklist

| Check                                                 | Expected                                     |
| ----------------------------------------------------- | -------------------------------------------- |
| Guest calls enrollment mutation                       | `UNAUTHENTICATED`                            |
| Instructor/Admin calls learner-only mutation          | `FORBIDDEN`                                  |
| Learner enrolls own instructor course                 | `FORBIDDEN`                                  |
| Learner A reads Learner B enrollment/progress/session | Forbidden/not found                          |
| Paid course full lesson before paid session           | Blocked                                      |
| Expired payment confirm                               | No enrollment                                |
| Frontend sends fake amount                            | Not accepted; amount from course             |
| Locked lesson query                                   | No full content leaked                       |
| Logs                                                  | No token/password/raw secret                 |
| Errors                                                | requestId/code, no stack trace in production |

---

## 6. DevOps Checklist

| ID        | Task               | Acceptance                                                         |
| --------- | ------------------ | ------------------------------------------------------------------ |
| OPS-S4-01 | Env review         | `.env.example` includes payment TTL/mock flag if backend uses them |
| OPS-S4-02 | Index verification | Enrollment/payment/progress indexes asserted in tests or startup   |
| OPS-S4-03 | Seed fixture       | Free/paid course and learner enrollments available for tests       |
| OPS-S4-04 | Backend CI         | lint/test/build pass                                               |
| OPS-S4-05 | Frontend CI        | lint/test/build pass                                               |
| OPS-S4-06 | API examples       | Apollo examples documented in `03`                                 |
| OPS-S4-07 | Sprint report      | Done/deferred/evidence recorded                                    |

---

## 7. Done Evidence

Cuoi Sprint 4, `Sprint Report.md` phai ghi:

- Backend commands da chay va ket qua.
- Frontend commands da chay va ket qua.
- Enrollment/payment/progress API operations da test.
- Learner screens/routes da test.
- Manual smoke pass/fail.
- Deferred items.
- Bug/risk con lai.

Sprint 4 execution evidence:

| Area | Result | Evidence |
| ---- | ------ | -------- |
| Backend lint | PASS | `cd Backend && npm run lint` |
| Backend tests | PASS | 7 test files, 45 tests |
| Backend build | PASS | `cd Backend && npm run build` |
| Frontend lint | PASS | `cd Frontend && npm run lint` |
| Frontend tests | PASS | 10 test files, 40 tests |
| Frontend build | PASS | `cd Frontend && npm run build` |
| API examples | PASS | Documented in `03-Database-GraphQL-API-Plan.md` and `06-Sprint-4-Manual-Smoke-Guide.md` |
| Security/RBAC review | PASS | Backend integration tests + frontend route guards cover owner/role/locked-content paths |
| Manual smoke guide | PASS | `06-Sprint-4-Manual-Smoke-Guide.md` |

---

## 8. Deferred By Design

| Item                                | Ly do                        | Target    |
| ----------------------------------- | ---------------------------- | --------- |
| Real payment provider               | BA MVP chi payment mock      | P2        |
| Webhook/refund/revenue              | Requires provider/legal flow | P2        |
| Messaging                           | Sprint 5                     | Sprint 5  |
| Support ticket                      | Sprint 5                     | Sprint 5  |
| Notification center full UI         | Sprint 5                     | Sprint 5  |
| Admin enrollment/payment management | Admin/Audit scope            | Sprint 6+ |
| Upload/media cloud hardening        | Production hardening         | Sprint 7  |
| Frontend route-level lazy loading   | Build passes but Vite warns bundle >500 kB | Sprint 7 |

---

## 9. Sprint 4 Closeout Gate

| Gate                     | Required  |
| ------------------------ | --------- |
| Backend build/lint/test  | PASS      |
| Frontend lint/test/build | PASS      |
| Free enrollment          | PASS      |
| Paid mock checkout       | PASS      |
| Learning player          | PASS      |
| Progress calculation     | PASS      |
| Locked content access    | PASS      |
| Sprint report            | Completed |

Closeout status: **PASS**. Sprint 4 backend, frontend, database/API, QA and DevOps evidence are complete. Deferred items are recorded and do not block Sprint 4 MVP.
