# 00 - Code Planning Overview

> **Mục đích:** Đưa ra kế hoạch code tổng quan cho Microlearning App trước khi phân tích chi tiết từng sprint.  
> **Nguồn chính:** `../BA-Documents/README.md`, `../BA-Documents/10-delivery-planning/Implementation-Roadmap.md`, backend/frontend/API/database specs.

---

## 1. Kết Luận Sẵn Sàng Code

Bộ tài liệu hiện tại đã đủ để bắt đầu lập kế hoạch code MVP vì đã có:

| Nhóm | Tài liệu nguồn | Trạng thái |
|---|---|---|
| Requirement | `../BA-Documents/01-requirements/` | Đủ để xác định scope MVP/P1/P2 |
| Database | `../BA-Documents/02-data-model/` | Đủ collection, schema, index, migration, sample |
| User flow | `../BA-Documents/03-user-flows/` | Đủ flow chính để làm vertical slice |
| API | `../BA-Documents/04-api-system/` | Đủ GraphQL contract, examples, traceability |
| UI/UX | `../BA-Documents/05-ui-ux/`, `../BA-Documents/09-frontend-implementation/` | Đủ screen/component/route để code frontend |
| Backend | `../BA-Documents/08-backend-implementation/` | Đủ architecture, module plan, model, resolver, auth, validation |
| Testing | `../BA-Documents/06-testing/`, `../BA-Documents/07-production-readiness/` | Đủ test case, UAT, production evidence |
| Deployment | `../BA-Documents/11-deployment-cloud-architecture/` | Đủ baseline cho environment, CI/CD, cloud, monitoring |

Điểm cần chốt trước khi code không còn là BA core, mà là quyết định triển khai: stack cụ thể, repo setup, conventions, CI, môi trường, và cách chia task.

---

## 2. Mục Tiêu Code MVP

MVP cần tạo ra một web app chạy được end-to-end với các luồng chính:

| Luồng | Kết quả mong muốn |
|---|---|
| Guest | Xem catalog, search/filter course, xem course detail |
| Learner | Register/login, enroll khóa miễn phí, mock paid checkout, học lesson, lưu progress, nhắn instructor, tạo ticket |
| Instructor | Tạo course, section, lesson; upload thumbnail/video; publish course; xem learner/progress |
| Admin | Quản lý user, course, ticket, audit log |
| System | Tạo notification, ghi audit, cleanup token/upload, health/ready |

Không đưa vào MVP code:

| Không code trong MVP | Lý do |
|---|---|
| Payment provider checkout thật | P2, cần provider/legal/refund/payout |
| Quiz/certificate đầy đủ | P1/P2, cần data model/API/UI riêng |
| Realtime WebSocket/Subscription | P2, MVP dùng polling |
| Review/rating | P1, cần moderation/anti-spam |
| Native mobile | Ngoài scope MVP |
| AI tutor/recommendation nâng cao | Ngoài scope MVP |

---

## 3. Kiến Trúc Code Tổng Quan

Khuyến nghị dùng cấu trúc tách rõ `Backend/` và `Frontend/` như hiện tại, nhưng vẫn giữ contract chung bằng GraphQL schema và tài liệu BA.

```text
BA microlearning-app/
├── BA-Documents/
├── Plans/
├── Backend/
│   ├── src/
│   │   ├── app/
│   │   ├── config/
│   │   ├── graphql/
│   │   ├── modules/
│   │   ├── shared/
│   │   └── jobs/
│   └── tests/
└── Frontend/
    ├── src/
    │   ├── app/
    │   ├── graphql/
    │   ├── features/
    │   ├── shared/
    │   └── routes/
    └── tests/
```

---

## 4. Backend Module Order

| Thứ tự | Module | Mục tiêu |
|---:|---|---|
| 0 | Foundation | App boot, config, DB, error format, requestId, health/ready |
| 1 | Models | Mongoose schema, indexes, seed admin |
| 2 | Auth | Register/login/refresh/logout/reset/change password |
| 3 | Users/Profile/Admin basics | Profile, role, lock/unlock, user list |
| 4 | Courses | Course CRUD, publish/archive, catalog query |
| 5 | Sections/Lessons | Content tree, lesson type validation, reorder |
| 6 | Upload | Avatar, thumbnail, video, upload metadata, cleanup shell |
| 7 | Enrollment/Payment/Progress | Enroll free, mock paid checkout, progress tree, video position, completion |
| 8 | Messages/Notifications | Conversation, unread count, notification event |
| 9 | Tickets/Audit | Support ticket lifecycle, audit query |
| 10 | Production gates | Rate limit, GraphQL depth/cost, logging, security tests |

Nguồn: `../BA-Documents/08-backend-implementation/Backend-Module-Plan.md`.

---

## 5. Frontend Module Order

| Thứ tự | Module | Mục tiêu |
|---:|---|---|
| 0 | App shell | Router, providers, layout, design tokens |
| 1 | Auth/Profile | Login/register/reset/profile/avatar, route guard |
| 2 | Public catalog | Home/search/course detail/public preview |
| 3 | Instructor authoring | Course studio, section/lesson editor, publish |
| 4 | Learning | Learner dashboard, mock payment checkout, learning player, progress |
| 5 | Messaging/Notification | Inbox, conversation, notification center/badge |
| 6 | Ticket | Create ticket, my tickets, admin ticket workflow |
| 7 | Admin | Users, courses, tickets, audit dashboard |
| 8 | Hardening | Error states, empty states, forbidden states, a11y, responsive QA |

Nguồn: `../BA-Documents/09-frontend-implementation/Frontend-Architecture.md`, `../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md`.

---

## 6. Milestone Tổng Quan

| Milestone | Sprint dự kiến | Output chạy được |
|---|---|---|
| M0 | Sprint 0 | Project boot, env, CI skeleton, GraphQL base, DB connection |
| M1 | Sprint 1 | Auth/profile/admin seed chạy được |
| M2 | Sprint 2-3 | Instructor tạo course/section/lesson và publish; Guest xem catalog |
| M3 | Sprint 4 | Learner enroll free/mock paid checkout, học lesson, lưu progress, hoàn thành course |
| M4 | Sprint 5-6 | Messaging, ticket, notification, admin, audit |
| M5 | Sprint 7-8 | Upload/security hardening, UAT, production readiness evidence |

---

## 7. Nguyên Tắc Chia Task

Mỗi task code nên có đủ các phần sau:

| Phần | Câu hỏi cần trả lời |
|---|---|
| BA reference | Task này trace tới BR/FR/API/UI/Test nào? |
| API contract | Có query/mutation/input/output/error code chưa? |
| Data impact | Có model/index/migration/seed không? |
| Backend work | Resolver/service/guard/validation/job nào? |
| Frontend work | Route/screen/component/state nào? |
| Test | Unit/integration/e2e/negative test nào? |
| Acceptance criteria | Khi nào xem là done? |

---

## 8. Chiến Lược Thực Thi

| Chiến lược | Cách làm |
|---|---|
| Contract-first | Chốt schema/API trước, frontend có thể mock hoặc dùng generated types |
| Vertical slice | Mỗi sprint tạo một luồng end-to-end thay vì code theo lớp rời rạc |
| Modular monolith | Backend chia module rõ, chưa tách microservice |
| Shared conventions | Cùng chuẩn error code, naming, folder, test, env |
| Security từ đầu | Auth, RBAC, CSRF, validation, rate limit không để cuối |
| Test song song | Mỗi feature có test chính và negative path |
| Production-aware | CI, env, logging, health check, upload cleanup cài sớm |

---

## 9. Rủi Ro Khi Bắt Đầu Code

| Rủi ro | Cách giảm |
|---|---|
| Code lệch BA vì tài liệu nhiều | Mọi task sprint phải có BA reference |
| Backend/frontend chờ nhau | Dùng contract-first và mock data |
| Scope MVP bị phình | Dùng MVP scope freeze, P1/P2 chỉ để backlog |
| Upload/video gây trễ | Làm upload spike sớm, chốt provider/mock từ Sprint 0 |
| Auth/RBAC bug | Test negative path ngay từ Sprint 1 |
| UAT dồn cuối | Mỗi milestone demo và UAT mini |
| Production thiếu evidence | Evidence checklist chạy từ Sprint 6 trở đi |

---

## 10. Kết Luận

Kế hoạch code nên bắt đầu bằng Sprint 0 để dựng nền kỹ thuật, sau đó đi theo các vertical slice: Auth -> Course/Catalog -> Authoring/Upload -> Learning/Progress -> Messaging/Ticket/Admin -> Hardening/UAT. Cách này giúp dự án vừa code được nhanh, vừa giữ được khả năng lên production.
