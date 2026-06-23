# Implementation Roadmap - Microlearning App

> **Mục đích:** Chuyển bộ BA/SA thành kế hoạch triển khai có milestone, sprint, dependency, definition of ready/done và release gate.
> **Phạm vi:** MVP production baseline; các module P1/P2 được đưa vào roadmap tương lai.
> **Nguồn:** `../00-overview/Problem-context.md`, `../08-backend-implementation/Backend-Module-Plan.md`, `../09-frontend-implementation/Screen-Implementation-Spec.md`, `../07-production-readiness/Traceability-Matrix.md`.
> **Phiên bản:** 1.0 | Ngày tạo: 23/06/2026

---

## 1. Delivery Principles

| Nguyên tắc | Cách áp dụng |
|---|---|
| Vertical slice trước | Mỗi milestone nên có API + UI + test cho một luồng chạy được |
| Contract-first | GraphQL schema, validation, error code và screen state phải chốt trước khi code sâu |
| Security by default | Auth/RBAC/upload/rate limit không để cuối dự án |
| Evidence-driven release | Mọi release candidate cần test report, UAT, scan, backup/restore evidence |
| Future scope không lẫn MVP | Quiz/payment provider thật/review/engagement/moderation queue chỉ code khi mở scope có contract riêng |

---

## 2. Milestone Roadmap

| Milestone | Mục tiêu | Backend | Frontend | QA/UAT | Exit Criteria |
|---|---|---|---|---|---|
| `M0` BA/SA baseline | Tài liệu đủ để code | Schema/API/model reviewed | Route/screen/component reviewed | Test plan reviewed | Traceability không còn gap MVP MUST |
| `M1` Foundation/Auth/Profile | App boot, auth, profile, admin seed | Config, DB, GraphQL, auth/session, profile | Auth screens, route guard, profile | `TC-AUTH-*`, `TC-PROFILE-*` | Register/login/logout/reset/profile pass |
| `M2` Course Authoring/Catalog | Instructor tạo course và public catalog | Course/section/lesson CRUD, publish rules | Catalog, course detail, course studio | `TC-COURSE-*`, `TC-LESSON-*` | Course published xuất hiện public |
| `M3` Learning Core | Learner enroll và học được | Enrollment, payment session mô phỏng, progress, lesson access guard | Learner dashboard, payment checkout, video/flashcard/article | `TC-ENROLL-*`, `TC-PAY-*`, `TC-PROGRESS-*` | Enroll free, mock paid checkout, resume video, complete course pass |
| `M4` Communication/Ops Admin | Message, ticket, notification, audit | Messages, tickets, notifications, audit log | Inbox, ticket screens, admin users/tickets/audit | `TC-MSG-*`, `TC-TICKET-*`, `TC-NOTIF-*`, `TC-ADMIN-*` | Admin/ticket/message critical path pass |
| `M5` Production Hardening | Security, upload, observability, backup, release | Upload security, health/ready, jobs, scan hooks | Error states, a11y, responsive, upload UX | `TC-UPLOAD-*`, `TC-SEC-*`, `TC-OPS-*`, `TC-UI-*` | UAT + evidence pack đủ Go/No-Go |

---

## 3. Suggested Sprint Plan

| Sprint | Trọng tâm | Deliverables |
|---|---|---|
| Sprint 0 | Setup & architecture | Repo setup, env validation, lint/test, DB connection, base GraphQL, CI skeleton |
| Sprint 1 | Auth/session/profile | Auth APIs, token/cookie/CSRF, auth screens, profile screen, auth tests |
| Sprint 2 | Course/catalog | Course model/API, catalog/search/detail UI, course card, pagination/filter tests |
| Sprint 3 | Authoring content | Section/lesson CRUD, course studio, lesson editors, upload thumbnail/video shell |
| Sprint 4 | Enrollment/payment/learning | Enroll/cancel/re-enroll, mock paid checkout, learning player, progress, completion notification |
| Sprint 5 | Messaging/support | Conversation APIs/UI, ticket lifecycle, validation, notification count |
| Sprint 6 | Admin/audit | Admin users/courses/tickets/audit, role/lock/archive, audit evidence |
| Sprint 7 | Upload/security hardening | MIME/magic bytes/size, orphan cleanup, rate limit, GraphQL depth/cost, security tests |
| Sprint 8 | UAT & production readiness | UAT run, bug triage, backup/restore drill, observability, release smoke |

Sprint thực tế có thể gộp/tách theo năng lực team, nhưng không nên đưa `M5` vào cuối quá muộn; security/upload/observability cần được cài sớm ở mức baseline.

---

## 4. Dependency Map

| Module | Phụ thuộc vào | Chặn module |
|---|---|---|
| Foundation/config | Không | Tất cả backend module |
| Auth/session | Foundation, users model | Profile, admin, course owner guard |
| Upload | Auth, storage config | Avatar, thumbnail, video lesson |
| Course | Auth, users, upload thumbnail optional | Section/lesson, catalog, enrollment/payment |
| Section/lesson | Course | Learning player, progress |
| Enrollment/payment session | Course, lesson access | Progress, messaging relationship |
| Progress | Enrollment, lessons | Completion notification, stats |
| Messaging | Enrollment, course owner | Notification unread badge |
| Ticket | Auth/users | Admin support workflow |
| Audit | Auth/users | Admin destructive actions |
| Notification | Auth/users, domain events | Badge, notification center |
| Production gates | All modules | Go/No-Go release |

---

## 5. Definition of Ready

Một backlog item được đưa vào sprint khi có đủ:

| Điều kiện | Bắt buộc |
|---|---|
| BR/FR/NFR hoặc production requirement được trace | Yes |
| API contract/input/output/error code rõ nếu có backend | Yes |
| Screen/component state rõ nếu có frontend | Yes |
| Data model/index/fixture liên quan rõ nếu có DB | Yes |
| Positive/negative test case trong `Test-Cases.md` | Yes |
| Security/privacy/ops impact được đánh dấu nếu có | Yes |
| Acceptance criteria có thể kiểm thử | Yes |

---

## 6. Definition of Done

Một backlog item được xem là done khi:

| Điều kiện | Bắt buộc |
|---|---|
| Code pass lint/typecheck/unit test | Yes |
| Integration/e2e test liên quan pass | Yes |
| Authorization và validation đã test negative path | Yes |
| Loading/empty/error/forbidden UI state đã xử lý | Yes |
| Audit/notification side effect đúng nếu rule yêu cầu | Yes |
| API/schema/docs cập nhật nếu contract thay đổi | Yes |
| Không tạo gap mới trong traceability matrix | Yes |
| Evidence release được lưu nếu thuộc production gate | Conditional |

---

## 7. Release Candidate Checklist

| Gate | Tài liệu kiểm tra | Output |
|---|---|---|
| Requirement coverage | `../07-production-readiness/Traceability-Matrix.md` | Không còn gap MVP MUST |
| API/schema | `../04-api-system/API-Traceability-Matrix.md` | Schema stable, no unintended breaking change |
| Test coverage | `../06-testing/Test-Cases.md` | Critical `TC-*` pass |
| UAT | `../07-production-readiness/UAT-Acceptance-Criteria.md` | UAT report + sign-off |
| Evidence | `../07-production-readiness/Production-Evidence-Checklist.md` | Evidence pack complete |
| Release | `../07-production-readiness/Release-Deployment-Requirements.md` | Smoke/rollback/release note ready |

---

## 8. P1/P2 Roadmap Sau MVP

| Phase | Module | Điều kiện mở scope |
|---|---|---|
| P1 | Moderation/report queue | Public content tăng, cần report workflow riêng |
| P1 | Privacy self-service | Có user thật/compliance yêu cầu export/delete/anonymize |
| P1 | Quiz/certificate cơ bản | Sản phẩm cần kiểm tra kiến thức hoặc chứng nhận hoàn thành |
| P1 | Review/rating | Cần social proof và feedback loop cho instructor |
| P1 | Engagement nâng cao | Cần tăng retention: bookmark, notes, reminders, streak |
| P2 | Payment/commercial | Có provider, legal/tax/refund/payout policy |
| P2 | Realtime messaging | Polling không đáp ứng UX hoặc tải hệ thống tăng |
| P2 | Analytics nâng cao | Cần product BI, cohort, funnel, recommendation |

---

## 9. Delivery Risks

| Rủi ro | Tín hiệu sớm | Cách giảm thiểu |
|---|---|---|
| Scope creep P1/P2 lọt vào MVP | Sprint backlog chứa payment provider thật/quiz/review chưa đủ contract | Dùng future backlog, yêu cầu DoR trước khi code |
| Upload/video phức tạp hơn dự kiến | Upload timeout, storage quota, file orphan tăng | Làm upload spike sớm, có cleanup job và provider abstraction |
| Auth/RBAC bug | Negative tests fail hoặc API dựa vào UI guard | Bắt buộc auth/ownership test cho protected operation |
| Performance search/dashboard kém | Query chậm, full scan, N+1 | Index review, DataLoader, pagination, performance smoke |
| UAT dồn cuối | Nhiều bug critical ở Sprint 8 | Demo theo milestone, chạy UAT mini sau từng vertical slice |
| Production evidence thiếu | Go/No-Go không có scan/restore/dashboard | Evidence checklist chạy song song từ Sprint 6 |

---

*Tài liệu được soạn theo vai trò: **Delivery Lead / BA / Tech Lead**.*  
*Phiên bản: 1.0 | Ngày tạo: 23/06/2026*
