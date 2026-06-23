# Traceability Matrix - Production Readiness

> **Mục đích:** Nối yêu cầu nghiệp vụ, rule, API, UI, test case, UAT và production evidence để kiểm soát coverage trước khi code và trước khi Go production.
> **Phạm vi:** Microlearning App MVP + production readiness baseline.
> **Nguồn chính:** `../01-requirements`, `../04-api-system`, `../05-ui-ux`, `../06-testing/Test-Cases.md`, `UAT-Acceptance-Criteria.md`, `Production-Evidence-Checklist.md`.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026

---

## 1. Quy Ước Coverage

| Trạng thái | Ý nghĩa |
|---|---|
| `Covered` | Đã có BR/FR, API hoặc UI, test/UAT baseline đủ để code MVP |
| `Evidence Required` | Tài liệu BA đã đủ, nhưng trước production cần bằng chứng chạy thật như test report, scan, backup, restore, dashboard |
| `Future` | Có BR/FR định hướng nhưng chưa thuộc MVP; phải bổ sung API/UI/data/test chi tiết khi mở scope |
| `Out of MVP` | Không triển khai trong MVP và có hành vi hệ thống rõ ràng |

---

## 2. Matrix Tổng Hợp

| Epic | BR liên quan | FR liên quan | API/Operation | UI/Screen | Test/UAT/Evidence | Coverage |
|---|---|---|---|---|---|---|
| Đăng ký tài khoản | `BR-AUTH-01..04`, `BR-ROLE-07` | `FR-001` | `register` | `SCR-AUTH-02` | `TC-AUTH-01..03`, `UAT-AUTH-01` | Covered |
| Đăng nhập, logout, refresh token | `BR-AUTH-05..09` | `FR-002..004`, `FR-007` | `login`, `refreshToken`, `logout`, `changePassword` | `SCR-AUTH-01` | `TC-AUTH-04..08`, `UAT-AUTH-02` | Covered |
| Quên/đặt lại mật khẩu | `BR-AUTH-08..10` | `FR-005..006` | `forgotPassword`, `resetPassword` | `SCR-AUTH-03..04` | `TC-AUTH-09..10`, `UAT-AUTH-03` | Covered |
| Hồ sơ cá nhân/avatar | `BR-AUTH-07`, privacy guard | `FR-008..010` | `getMyProfile`, `updateMyProfile`, upload avatar | `SCR-CMN-04` | `TC-PROFILE-01..05`, `UAT-PROFILE-01` | Covered |
| Quản lý user | `BR-ROLE-03..05`, `BR-OPS-03` | `FR-011..013`, `FR-060..061` | `getAllUsers`, `updateUserRole`, `toggleUserActive`, `getAuditLogs` | `SCR-ADM-02..03`, `SCR-ADM-08` | `TC-ADMIN-01..07`, `UAT-ADMIN-01..06` | Covered |
| Catalog khóa học | `BR-COURSE-06`, `BR-COURSE-10` | `FR-014..016` | `getPublishedCourses`, `searchCourses`, `getCourseById` | `SCR-CMN-01..03` | `TC-COURSE-01..03`, `UAT-LEARNER-01` | Covered |
| Course authoring | `BR-COURSE-01..05`, `BR-ROLE-06` | `FR-017..020` | `createCourse`, `updateCourse`, `publishCourse` | `SCR-INS-03..05` | `TC-COURSE-04..06`, `UAT-INSTRUCTOR-01..04` | Covered |
| Archive/delete course | `BR-COURSE-07..09`, `BR-OPS-06` | `FR-021..023` | `archiveCourse`, `deleteCourse`, `getAllCoursesAdmin` | `SCR-INS-02`, `SCR-ADM-04..05` | `TC-COURSE-07..08`, `UAT-ADMIN-03` | Covered |
| Section và lesson | `BR-LESSON-01..12` | `FR-025..033` | Section/Lesson mutations, upload video | `SCR-INS-05..08`, `SCR-LRN-03..05` | `TC-LESSON-01..08`, `UAT-INSTRUCTOR-02..03` | Covered |
| Enrollment miễn phí và paid checkout mô phỏng | `BR-ENROLL-01..09`, `BR-PAY-01..05` | `FR-034..037`, `FR-095..098` | `enrollCourse`, `createPaymentSession`, `getPaymentSession`, `confirmPaymentSession`, `cancelEnrollment`, `checkEnrollment` | `SCR-CMN-03`, `SCR-PAY-01`, `SCR-LRN-01..02` | `TC-ENROLL-01..06`, `TC-PAY-01..04`, `UAT-LEARNER-02` | Covered |
| Learning progress | `BR-PROGRESS-01..09` | `FR-038..044` | `markLessonComplete`, `updateVideoPosition`, progress queries | `SCR-LRN-03..06` | `TC-PROGRESS-01..07`, `UAT-LEARNER-03..05` | Covered |
| Messaging | `BR-MSG-01..07` | `FR-045..048` | `sendMessage`, `markMessageRead`, conversation queries | `SCR-LRN-07`, `SCR-INS-10` | `TC-MSG-01..06`, `UAT-LEARNER-06`, `UAT-INSTRUCTOR-06` | Covered |
| Support ticket | `BR-TICKET-01..09` | `FR-049..054` | `createSupportTicket`, `assignTicket`, `resolveTicket`, `closeTicket` | `SCR-LRN-08..09`, `SCR-ADM-06..07` | `TC-TICKET-01..06`, `UAT-LEARNER-07`, `UAT-ADMIN-04` | Covered |
| Notification | `BR-NOTIF-01..07` | `FR-055..058`, `FR-103` | Notification queries/mutations, purge job | `SCR-CMN-05` | `TC-NOTIF-01..06`, `UAT-NOTIF-01` | Covered |
| Audit log | `BR-OPS-03..04` | `FR-060..061`, `FR-105` | `getAuditLogs`, `getAuditLogById`, archive audit job | `SCR-ADM-08` | `TC-ADMIN-04`, `TC-ADMIN-06..07`, `TC-OPS-04` | Covered |
| REST upload security | Upload BR/NFR | `FR-010`, `FR-019`, `FR-033`, `FR-101` | `POST /api/upload/avatar`, `thumbnail`, `video` | Profile/course/lesson upload screens | `TC-UPLOAD-01..08`, `UAT-UPLOAD-01` | Covered |
| Operational health | `BR-JOB-01..07`, ops NFR | `FR-101..106` | `GET /health`, `GET /ready`, jobs | Ops evidence, release checks | `TC-OPS-01..08`, `UAT-OPS-01..03`, `Production-Evidence-Checklist.md` | Evidence Required |
| Security baseline | `BR-AUTH`, `BR-ROLE`, `BR-OPS` | NFR security | All protected API | All protected screens | `TC-SEC-01..08`, security scan evidence | Evidence Required |
| Accessibility baseline | `BR-OPS-08` | `NFR-UX-02` | N/A | All critical screens | `TC-UI-04..06`, `UAT-A11Y-01`, a11y report | Evidence Required |
| Production operations | Ops/incident/release/backup rules | NFR ops/availability | Health/log/audit/job hooks | Ops dashboards/checklists | `TC-OPS-01..08`, release/backup/restore evidence | Evidence Required |
| Privacy baseline | `BR-PRIV-01..08` | `FR-089..094`, NFR compliance | Future self-service APIs; MVP manual/support process | Profile/support/privacy notice | `TC-PRIV-01..02` future, privacy/legal evidence if public | Evidence Required |
| Moderation/report | `BR-MOD-01..08`, `BR-OPS-05..06` | `FR-062..067` | MVP archive course; future report queue APIs | Admin course detail; future queue | `TC-COURSE-07`, `TC-MOD-01..03` future | Future |
| Engagement học tập | `BR-ENGAGE-01..07` | `FR-068..075` | Future APIs | Future engagement UI | `TC-ENGAGE-01..02` | Future |
| Quiz/certificate | `BR-QUIZ-01..08` | `FR-076..083` | Future APIs | Future quiz/certificate UI | `TC-QUIZ-01`, `TC-CERT-01` | Future |
| Review/feedback | `BR-REVIEW-01..06` | `FR-084..088` | Future APIs | Future review UI | `TC-REVIEW-01` | Future |
| Payment provider thương mại | `BR-PAY-06` | `FR-099..100` | Future provider payment APIs | Future provider checkout/admin payment UI | Future provider payment tests | Out of MVP |

---

## 3. Gaps Còn Lại Trước Production

Các gap sau là **gap evidence hoặc scope**, không phải thiếu BA core cho MVP.

| Gap | Ảnh hưởng | Cách đóng |
|---|---|---|
| Chưa có test report chạy thật | Không chứng minh được quality gate | Chạy bộ `TC-*`, lưu report trong release evidence |
| Chưa có security scan/dependency scan evidence | Rủi ro vulnerability production | Chạy scan và attach vào `Production-Evidence-Checklist.md` |
| Chưa có backup tự động/restore evidence thật | Rủi ro mất dữ liệu | Cấu hình backup, chạy restore drill, ghi RTO/RPO |
| Chưa có dashboard/alert evidence thật | Khó vận hành sự cố | Bật monitoring, test alert, lưu screenshot/log |
| Privacy self-service chưa thuộc MVP | Nếu public/commercial có thể thiếu compliance tự phục vụ | Dùng manual/support process cho MVP hoặc mở scope privacy APIs |
| Moderation queue/report chi tiết là P1 | Rủi ro vận hành nội dung khi user/content tăng | MVP dùng admin archive/support category; mở P1 khi cần public rộng |
| Payment provider thật ngoài MVP | Chưa có đối soát ngân hàng/refund/revenue | MVP chỉ dùng payment session mô phỏng; mở provider spec trước khi thu tiền thật |

---

## 4. Definition of Ready Cho Một Requirement

Một requirement được xem là sẵn sàng triển khai khi có đủ:

| Thành phần | Điều kiện |
|---|---|
| Business rule | Có mã BR hoặc rule được trace rõ |
| Functional requirement | Có FR, priority, actor |
| API contract | Có operation, input, output, error code hoặc được đánh dấu future/out-of-MVP |
| UI behavior | Có screen/component state hoặc được đánh dấu system-only |
| Test case | Có TC/UAT pass/fail |
| Production concern | Có security, logging, privacy, retention nếu liên quan |

---

## 5. Definition of Done Cho Production

| Điều kiện | Bắt buộc |
|---|---|
| 100% `MUST` FR MVP có API/UI/Test hoặc được đánh dấu `Out of MVP` rõ | Yes |
| 100% admin action quan trọng có audit log | Yes |
| 100% endpoint protected có authorization rule | Yes |
| GraphQL có depth/cost/rate limit | Yes |
| File upload có kiểm tra type, size, magic bytes và malware/quarantine policy nếu public | Yes |
| Backup restore drill đạt RTO/RPO | Yes |
| UAT pass cho Learner, Instructor, Admin, Ops | Yes |
| Không còn P0/P1 security issue mở | Yes |
| Go/No-Go có evidence và sign-off | Yes |

---

*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
