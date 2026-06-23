# Sprint Report - Sprint 0

> **Sprint:** Sprint 0 - Setup & Architecture Foundation  
> **Ngày báo cáo:** 2026-06-23  
> **Kết luận:** Sprint 0 đã hoàn thành phần foundation. Có thể chuyển sang lập kế hoạch và triển khai Sprint 1 Auth/Session/Profile.

---

## 1. Tài Liệu Đã Rà Soát

| Nhóm | Tài liệu |
|---|---|
| Sprint 0 | `00-Sprint-0-Overview.md`, `01-Backend-Foundation-Plan.md`, `02-Frontend-Foundation-Plan.md`, `03-Database-GraphQL-API-Plan.md`, `04-QA-DevOps-Execution-Checklist.md`, `05-Sprint-0-Task-Board.md` |
| Code planning | `Plans/00-Code-Planning-Overview.md`, `Plans/03-Epic-Backlog-Map.md` |
| Roadmap | `BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| Backend reference | `BA-Documents/08-backend-implementation/Backend-Architecture.md`, `Backend-Module-Plan.md`, `Auth-Session-Implementation.md`, `GraphQL-Schema-Final.md` |
| Frontend reference | `BA-Documents/09-frontend-implementation/Frontend-Architecture.md`, `Auth-Frontend-Flow.md`, `Route-Map.md`, `Screen-Implementation-Spec.md` |
| Deployment reference | `BA-Documents/11-deployment-cloud-architecture/CI-CD-Pipeline.md`, `Deployment-Environments.md`, `Database-Deployment.md` |

---

## 2. Tóm Tắt Trạng Thái

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Sprint 0 foundation | Done | Backend, Frontend, DB connection, GraphQL bootstrap, QA/CI baseline đã có |
| Sprint 0 carry-over | None | Không có task nền bắt buộc nào phải chuyển sang Sprint 1 |
| Sprint 1 business features | Not Started | Chưa triển khai vì chưa bắt đầu Sprint 1 |
| Blocker hiện tại | None | Không có blocker kỹ thuật ở foundation |
| Go/No-Go cho Sprint 1 | Go | Nên tạo `Plans/Sprint-1/` trước khi code auth/profile |

---

## 3. Những Gì Đã Thực Hiện Được

### 3.1 Backend

- Đã khởi tạo backend TypeScript với scripts `dev`, `build`, `test`, `lint`, `format:check`.
- Đã tạo Express app, HTTP server và xử lý lỗi port đang dùng.
- Đã tạo env validation bằng Zod và `.env.example` an toàn, không chứa secret thật.
- Đã tạo MongoDB/Mongoose connection module, connect/disconnect rõ ràng.
- Đã tạo CORS, cookie config, requestId middleware và error middleware.
- Đã có `GET /health`, `GET /ready`, `POST /graphql`.
- Đã có GraphQL bootstrap với `serverInfo`.
- Đã có module skeleton theo domain BA: auth, users, courses, lessons, upload, enrollments, progress, messages, tickets, notifications, audit.
- Đã có service shell cho email, storage, audit, notification.
- Đã có convention cho model, migration, seed, fixture và test DB.

### 3.2 Frontend

- Đã khởi tạo React/Vite/TypeScript với scripts `dev`, `build`, `test`, `lint`, `format:check`.
- Đã tạo app shell, router base và layout skeleton cho public/app/learner/instructor/admin.
- Đã tạo provider skeleton, Apollo Client config và AuthProvider placeholder.
- Đã tạo GraphQL error map baseline.
- Đã tạo design tokens/global styles và shared components cơ bản.
- Đã tạo dev health page để kiểm tra GraphQL `serverInfo`.
- Đã có feature folder skeleton cho auth, catalog, learner, instructor, admin, messaging, tickets, notifications, profile.

### 3.3 Database, GraphQL, API

- Đã chọn MongoDB Atlas dev làm database hiện tại.
- Đã có placeholder an toàn trong `.env.example` để tránh commit credential thật.
- Đã có health/ready contract và GraphQL bootstrap contract.
- Đã có error baseline với `code` và `requestId`.
- Đã có frontend config đọc `VITE_GRAPHQL_URL`, không hard-code endpoint trong UI.

### 3.4 QA & DevOps

- Đã có backend unit/integration tests cho env, health, ready, GraphQL.
- Đã có frontend unit/component tests cho app render, error map và GraphQL config.
- Đã có GitHub Actions CI skeleton cho Backend và Frontend.
- CI chạy các bước install, format check, lint, test, build và audit.
- Đã có README local setup cho Backend và Frontend.

---

## 4. Những Gì Chưa Thực Hiện Được

Các mục dưới đây **không phải thiếu sót của Sprint 0**. Chúng là phạm vi Sprint 1 hoặc sprint sau theo roadmap.

| Nhóm | Chức năng/thành phần chưa làm | Lý do | Biện pháp |
|---|---|---|---|
| Backend model | `User`, `RefreshToken`, `PasswordResetToken` | Sprint 0 chỉ tạo convention model | Làm đầu Sprint 1, kèm index và test |
| Backend auth | `register`, `login`, `logout`, `refreshToken`, reset/change password | Thuộc Sprint 1 Auth | Implement theo `GraphQL-Schema-Final.md` và `Auth-Session-Implementation.md` |
| Backend session | Hash password, issue/revoke token, HttpOnly cookie, CSRF thật | Cần User/Auth model trước | Tách `AuthService`, `TokenService`, cookie helper và negative tests |
| Backend profile | `me`, `getMyProfile`, `updateMyProfile` | Cần auth context thật | Implement sau khi auth resolver chạy |
| Backend seed | Admin seed thật | Sprint 0 mới có script placeholder | Hoàn thiện `seed:admin`, idempotent, không log password |
| Upload | Avatar upload endpoint thật | Thuộc Profile/Upload slice | Có thể làm sau profile API hoặc làm spike nhỏ trong Sprint 1 |
| Frontend auth | Login/register/forgot/reset/change password screens | Sprint 0 chỉ dựng app shell | Tạo form, validation, GraphQL mutation, error states |
| Frontend guard | AuthProvider thật, protected route, redirect next | Cần `me` API thật | Gọi `me`/`getMyProfile`, xử lý loading/unauthenticated |
| Frontend profile | Profile screen, avatar UI | Cần profile API/upload endpoint | Tạo profile form, avatar flow và component tests |
| QA | Auth/RBAC negative tests | Chưa có protected operation thật | Thêm integration tests và frontend component tests trong Sprint 1 |
| DevOps | Staging/prod secret store và deploy thật | Ngoài scope Sprint 0 | Chốt ở sprint hardening/deployment, nhưng chuẩn bị env names từ Sprint 1 |

---

## 5. Lý Do Chưa Làm

| Lý do | Giải thích |
|---|---|
| Đúng scope Sprint 0 | Sprint 0 được định nghĩa là foundation; mock paid-course checkout chỉ là contract/dev demo theo BA update, chưa phải payment provider thật |
| Tránh làm nửa vời | Auth/profile cần model, token, cookie, CSRF, resolver, UI và test đi cùng nhau |
| Giữ vertical slice | Sprint 1 nên triển khai Auth/Profile end-to-end thay vì rải logic trước |
| Bảo vệ production readiness | Không tạo auth tạm bợ thiếu negative tests hoặc thiếu session security |

---

## 6. Evidence Kiểm Tra

| Nhóm | Evidence |
|---|---|
| Backend scripts | `npm run format:check`, `npm run lint`, `npm run test`, `npm run build`, `npm audit` |
| Frontend scripts | `npm run format:check`, `npm run lint`, `npm run test`, `npm run build`, `npm audit` |
| Runtime smoke | Backend `/health`, `/ready`, GraphQL `serverInfo`; frontend app shell và dev health page |
| CI | `.github/workflows/ci.yml` |
| Env safety | `Backend/.env.example`, `Frontend/.env.example`; file `.env` thật không được đưa vào tài liệu/report |

---

## 7. Sprint 1 Đề Xuất

| Thứ tự | Việc cần làm | Output |
|---:|---|---|
| 1 | Tạo `Plans/Sprint-1/` | Sprint goal, task board, acceptance criteria |
| 2 | Tạo User/Auth models | User, RefreshToken, PasswordResetToken, indexes |
| 3 | Implement auth backend | Register/login/logout/refresh/reset/change password |
| 4 | Implement auth context/guard | `requireAuth`, `optionalAuth`, current user in GraphQL context |
| 5 | Implement profile backend | `me`, `getMyProfile`, `updateMyProfile` |
| 6 | Implement frontend auth | Login/register/reset UI, route guard, AuthProvider thật |
| 7 | Implement frontend profile | Profile form, avatar flow nếu scope cho phép |
| 8 | QA Sprint 1 | Integration tests, component tests, negative auth/RBAC tests |

---

## 8. Kết Luận

Sprint 0 đã đủ chặt để bắt đầu Sprint 1. Không nên mở rộng thêm foundation nếu chưa có nhu cầu thực tế. Bước tiếp theo tốt nhất là tạo folder `Plans/Sprint-1/`, phân tích Auth/Session/Profile thành backlog rõ ràng, sau đó code theo contract-first và vertical slice.
