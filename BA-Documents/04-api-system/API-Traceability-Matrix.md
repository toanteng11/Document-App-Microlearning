# API Traceability Matrix - Microlearning App

> **Mục đích:** Nối API với Business Rule, Functional Requirement, Screen, Collection, Test/UAT và production evidence để kiểm soát readiness trước khi code và trước release.
> **Nguồn:** [Api-Groups.md](./Api-Groups.md), [API-Contract-GraphQL.md](./API-Contract-GraphQL.md), [Functional-Requirements.md](../01-requirements/Functional-Requirements.md), [Business-Rules.md](../01-requirements/Business-Rules.md), [Test-Cases.md](../06-testing/Test-Cases.md).
> **Phiên bản:** 1.2 | **Ngày cập nhật:** 23/06/2026 | **Tác giả:** Business Analyst

---

## 1. Coverage Status

| Status | Ý nghĩa |
|---|---|
| Covered | Có API, UI/screen hoặc system hook, data model và test/UAT baseline |
| Evidence Required | API contract đã đủ, nhưng trước production cần test report/scan/dashboard/restore evidence |
| Future | Có BR/FR định hướng nhưng không thuộc 71 API MVP |
| Out of MVP | Không triển khai trong MVP, API chỉ được mô tả ở backlog |

---

## 2. Matrix Theo Epic/API Group

| Epic/API group | API chính | BR/FR | Screen | Collection/Hook | Test/UAT | Coverage |
|---|---|---|---|---|---|---|
| Register/Login/Auth session | `register`, `login`, `logout`, `refreshToken`, `me`, `changePassword` | `BR-AUTH-01..09`, `FR-001..004`, `FR-007` | `SCR-AUTH-01..02` | `users`, `refresh_tokens` | `TC-AUTH-01..08`, `UAT-AUTH-01..02` | Covered |
| Forgot/reset password | `forgotPassword`, `resetPassword` | `BR-AUTH-08..10`, `FR-005..006` | `SCR-AUTH-03..04` | `users`, `password_reset_tokens`, `refresh_tokens`, `audit_logs` | `TC-AUTH-09..10`, `UAT-AUTH-03` | Covered |
| Profile/avatar | `getMyProfile`, `updateMyProfile`, `POST /api/upload/avatar` | `FR-008..010`, privacy guard | `SCR-CMN-04` | `users`, `upload_assets` | `TC-PROFILE-01..05`, `UAT-PROFILE-01` | Covered |
| Admin user control | `getAllUsers`, `getUserById`, `updateUserRole`, `toggleUserActive` | `BR-ROLE-03..05`, `FR-011..013`, `FR-060..061` | `SCR-ADM-02..03`, `SCR-ADM-08` | `users`, `refresh_tokens`, `audit_logs`, `notifications` | `TC-ADMIN-01..07`, `UAT-ADMIN-01..06` | Covered |
| Public catalog/search | `getPublishedCourses`, `searchCourses`, `getCourseById` | `BR-COURSE-06`, `FR-014..016` | `SCR-CMN-01..03` | `courses`, `sections`, `lessons` | `TC-COURSE-01..03`, `UAT-LEARNER-01` | Covered |
| Course authoring | `createCourse`, `updateCourse`, `publishCourse`, `getMyCourses` | `BR-COURSE-01..06`, `FR-017..020` | `SCR-INS-02..05` | `courses`, `sections`, `lessons`, `upload_assets` | `TC-COURSE-04..06`, `UAT-INSTRUCTOR-01..04` | Covered |
| Course archive/delete/admin view | `archiveCourse`, `deleteCourse`, `getAllCoursesAdmin`, `getCourseStats` | `BR-COURSE-07..13`, `FR-021..024` | `SCR-INS-02`, `SCR-ADM-04..05`, `SCR-INS-09` | `courses`, `enrollments`, `lesson_progress`, `audit_logs` | `TC-COURSE-07..08`, `UAT-ADMIN-03` | Covered |
| Section management | `getSectionsByCourse`, `createSection`, `updateSection`, `reorderSections`, `deleteSection` | `BR-LESSON-01..02`, `FR-025..027` | `SCR-INS-05` | `sections`, `courses` | `TC-LESSON-01..03`, `UAT-INSTRUCTOR-02` | Covered |
| Lesson management/upload | `getLessonsBySection`, `getLessonById`, `getFreePreviewLesson`, `createLesson`, `updateLesson`, `reorderLessons`, `deleteLesson`, `POST /api/upload/video` | `BR-LESSON-03..12`, `FR-028..033` | `SCR-INS-06..08`, `SCR-LRN-03..05` | `lessons`, `upload_assets`, `lesson_progress` | `TC-LESSON-04..08`, `TC-UPLOAD-03..08`, `UAT-INSTRUCTOR-02..03` | Covered |
| Enrollment free/paid checkout mô phỏng | `enrollCourse`, `createPaymentSession`, `getPaymentSession`, `confirmPaymentSession`, `cancelEnrollment`, `checkEnrollment`, `getMyEnrollments`, `getEnrollmentDetail`, `getCourseEnrollments` | `BR-ENROLL-01..09`, `BR-PAY-01..05`, `FR-034..037`, `FR-095..098` | `SCR-CMN-03`, `SCR-PAY-01`, `SCR-LRN-01..02`, `SCR-LRN-06` | `enrollments`, `payment_sessions`, `courses`, `notifications` | `TC-ENROLL-01..06`, `TC-PAY-01..04`, `UAT-LEARNER-02` | Covered |
| Learning progress | `markLessonComplete`, `updateVideoPosition`, `getLessonProgress`, `getCourseProgress` | `BR-PROGRESS-01..09`, `FR-038..044` | `SCR-LRN-03..06` | `lesson_progress`, `enrollments`, `notifications` | `TC-PROGRESS-01..07`, `UAT-LEARNER-03..05` | Covered |
| Messaging | `sendMessage`, `getConversation`, `getMyConversations`, `markMessageRead`, `getUnreadMessageCount` | `BR-MSG-01..07`, `FR-045..048` | `SCR-LRN-07`, `SCR-INS-10` | `messages`, `notifications` | `TC-MSG-01..06`, `UAT-LEARNER-06`, `UAT-INSTRUCTOR-06` | Covered |
| Support ticket | `createSupportTicket`, `getMyTickets`, `getTicketById`, `getAllTickets`, `assignTicket`, `resolveTicket`, `closeTicket` | `BR-TICKET-01..09`, `FR-049..054` | `SCR-LRN-08..09`, `SCR-INS-11`, `SCR-ADM-06..07` | `support_tickets`, `notifications`, `audit_logs` | `TC-TICKET-01..06`, `UAT-LEARNER-07`, `UAT-ADMIN-04` | Covered |
| Notification | `getMyNotifications`, `getUnreadNotificationCount`, `markNotificationRead`, `markAllNotificationsRead` | `BR-NOTIF-01..07`, `FR-055..058`, `FR-103` | `SCR-CMN-05` | `notifications`, purge job | `TC-NOTIF-01..06`, `UAT-NOTIF-01` | Covered |
| Audit log | `getAuditLogs`, `getAuditLogById` | `BR-OPS-03..04`, `FR-060..061`, `FR-105` | `SCR-ADM-08` | `audit_logs`, archive job | `TC-ADMIN-04`, `TC-ADMIN-06..07`, `TC-OPS-04`, `UAT-ADMIN-05` | Covered |
| REST upload security | `POST /api/upload/avatar`, `POST /api/upload/thumbnail`, `POST /api/upload/video` | `FR-010`, `FR-019`, `FR-033`, `FR-101`, NFR upload security | Profile/course/lesson upload screens | `upload_assets`, storage, cleanup job | `TC-UPLOAD-01..08`, `UAT-UPLOAD-01` | Covered |
| Operational health | `GET /health`, `GET /ready` | `FR-106`, NFR observability/availability | Ops evidence future | Runtime, DB/storage/email checks | `TC-OPS-01..08`, `UAT-OPS-01..03` | Evidence Required |
| Security and abuse controls | GraphQL depth/cost, rate limit, CSRF, error mask | NFR security | All protected screens | Middleware/logging/security scan | `TC-SEC-01..08`, `UAT-SEC-01` | Evidence Required |
| Moderation/report | Future report APIs | `BR-MOD-01..08`, `FR-062..067` | Future moderation queue | Future reports/moderation data | `TC-MOD-01..03` | Future |
| Engagement/quiz/review/privacy/payment provider thật | Future APIs | `FR-068..100` | Future screens | Future collections | `TC-ENGAGE-*`, `TC-QUIZ-*`, `TC-PRIV-*`, future provider payment tests | Future/Out of MVP |

---

## 3. API Readiness Checklist Theo Operation

Một API được xem là ready-to-code khi có đủ:

| Checklist | Bắt buộc |
|---|---|
| Operation name/type/args/return trong contract | Yes |
| Guard role và ownership rule | Yes |
| Validation rule và error code | Yes |
| Side effect rõ ràng nếu có notification/audit/counter/cache | Yes |
| Screen hoặc client/system flow gọi API | Yes |
| Collection/index/query pattern liên quan | Yes |
| Positive + negative test baseline | Yes |
| Security/performance gate nếu API public/admin/upload | Yes |

---

## 4. Future API Backlog - Chưa Code Trong MVP

| Nhóm | API tương lai | Điều kiện trước khi code |
|---|---|---|
| Moderation/report | `reportContent`, `reportMessage`, `getModerationQueue`, `hideContent`, `resolveReport` | Data model report, queue UI, audit policy, spam/rate limit |
| Privacy data rights | `createPrivacyRequest`, `getMyPrivacyRequests`, `downloadDataExport`, `processPrivacyRequest` | Secure export storage, signed URL, legal review, admin workflow |
| Payment provider thật | `createProviderCheckoutSession`, `getPaymentHistory`, payment webhook, `requestRefund` | Order/payment collection, webhook signature, idempotency key, refund policy |
| Quiz/certificate | Quiz CRUD, `submitQuizAttempt`, `getCertificate`, `verifyCertificate` | Quiz schema, attempt schema, scoring rules, certificate verification |
| Engagement | Bookmark/note/reminder/streak/recommendation APIs | Data model, notification policy, privacy implications |
| Realtime subscriptions | `messageAdded`, `notificationAdded` | Subscription auth per channel, rate limit, fallback polling |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.2 | Ngày cập nhật: 23/06/2026*
