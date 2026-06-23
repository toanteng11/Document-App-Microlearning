# 05 - Sprint 0 Task Board

> **Mục đích:** Tổng hợp task Sprint 0 thành bảng theo owner để dễ đưa vào Jira, GitHub Projects, Notion hoặc task board nội bộ.  
> **Trạng thái cập nhật:** Sprint 0 foundation đã hoàn thành theo scope M0. Các business feature Auth/Profile được ghi nhận là backlog Sprint 1, không tính là lỗi thiếu của Sprint 0. Sau BA update, mock paid-course checkout được thêm ở mức contract/dev demo để code không lệch tài liệu.  
> **Ngày rà soát:** 2026-06-23.

---

## 1. Status Legend

| Status | Ý nghĩa |
|---|---|
| `Done` | Đã có code/tài liệu/evidence tương ứng trong repo |
| `Deferred to Sprint 1` | Chưa làm vì thuộc phạm vi Sprint 1, không phải carry-over của Sprint 0 |
| `Blocked` | Không thể hoàn thành nếu không có quyết định hoặc tài nguyên bên ngoài |
| `Not Started` | Chưa bắt đầu dù thuộc scope hiện tại |

---

## 2. Backend Tasks

| ID | Task | Priority | Owner | Status | Evidence |
|---|---|---|---|---|---|
| BE-00-01 | Khởi tạo backend package, TypeScript, scripts | High | Backend | Done | `Backend/package.json`, `Backend/tsconfig.json` |
| BE-00-02 | Tạo Express app và HTTP server | High | Backend | Done | `Backend/src/server.ts`, `Backend/src/app/createApp.ts` |
| BE-00-03 | Tạo env validation và `.env.example` | High | Backend | Done | `Backend/src/config/env.ts`, `Backend/.env.example` |
| BE-00-04 | Tạo MongoDB connection module | High | Backend | Done | `Backend/src/config/db.ts` |
| BE-00-05 | Tạo CORS/cookie config local | High | Backend | Done | `Backend/src/config/cors.ts`, `Backend/src/config/cookies.ts` |
| BE-00-06 | Tạo requestId middleware | Medium | Backend | Done | `Backend/src/middlewares/requestId.middleware.ts` |
| BE-00-07 | Tạo error classes/error mapper | High | Backend | Done | `Backend/src/shared/errors/`, `Backend/src/middlewares/error.middleware.ts` |
| BE-00-08 | Tạo `GET /health` | High | Backend | Done | `Backend/src/app/routes.ts`, backend integration test |
| BE-00-09 | Tạo `GET /ready` | High | Backend | Done | `Backend/src/app/routes.ts`, backend integration test |
| BE-00-10 | Tạo GraphQL endpoint bootstrap | High | Backend | Done | `Backend/src/graphql/schema.ts`, `Backend/src/graphql/typeDefs/index.ts` |
| BE-00-11 | Tạo GraphQL context skeleton | Medium | Backend | Done | `Backend/src/graphql/context.ts` |
| BE-00-12 | Tạo module folder skeleton | Medium | Backend | Done | `Backend/src/modules/*/README.md` |
| BE-00-13 | Tạo service abstraction shell | Medium | Backend | Done | `Backend/src/services/*.service.ts` |
| BE-00-14 | Tạo migration/seed convention | Medium | Backend | Done | `Backend/src/db/migrations/`, `Backend/src/db/seeds/` |
| BE-00-15 | Tạo Backend README local setup | High | Backend | Done | `Backend/README.md` |
| BE-00-16 | BA sync: mock payment session GraphQL contract/dev service | Medium | Backend | Done | `Backend/src/modules/payments/`, `Backend/src/graphql/typeDefs/index.ts`, `Backend/tests/integration/graphql.test.ts` |

---

## 3. Frontend Tasks

| ID | Task | Priority | Owner | Status | Evidence |
|---|---|---|---|---|---|
| FE-00-01 | Khởi tạo frontend package, React/Vite/TypeScript | High | Frontend | Done | `Frontend/package.json`, `Frontend/vite.config.ts` |
| FE-00-02 | Tạo app shell | High | Frontend | Done | `Frontend/src/app/App.tsx`, `Frontend/src/main.tsx` |
| FE-00-03 | Tạo router base | High | Frontend | Done | `Frontend/src/app/router.tsx` |
| FE-00-04 | Tạo layout skeleton | Medium | Frontend | Done | `Frontend/src/app/layouts/` |
| FE-00-05 | Tạo providers skeleton | High | Frontend | Done | `Frontend/src/app/providers.tsx`, `Frontend/src/features/auth/AuthProvider.tsx` |
| FE-00-06 | Tạo Apollo Client config | High | Frontend | Done | `Frontend/src/graphql/client.ts` |
| FE-00-07 | Tạo GraphQL error map skeleton | Medium | Frontend | Done | `Frontend/src/graphql/errorMap.ts` |
| FE-00-08 | Tạo frontend `.env.example` | High | Frontend | Done | `Frontend/.env.example` |
| FE-00-09 | Tạo design token/global style baseline | Medium | Frontend | Done | `Frontend/src/shared/styles/` |
| FE-00-10 | Tạo shared component placeholders | Low | Frontend | Done | `Frontend/src/shared/components/` |
| FE-00-11 | Tạo API connectivity smoke utility/page | Medium | Frontend | Done | `Frontend/src/routes/DevHealthPage.tsx`, `serverInfo` query |
| FE-00-12 | Tạo Frontend README local setup | High | Frontend | Done | `Frontend/README.md` |
| FE-00-13 | BA sync: mock payment demo route and checkout screen | Medium | Frontend | Done | `Frontend/src/routes/MockPaymentDemoPage.tsx`, `Frontend/src/routes/PaymentCheckoutPage.tsx` |

---

## 4. Database, GraphQL & API Tasks

| ID | Task | Priority | Owner | Status | Evidence |
|---|---|---|---|---|---|
| DB-00-01 | Chốt local/dev MongoDB strategy | High | Backend/DevOps | Done | MongoDB Atlas dev được dùng trong `.env`; `.env.example` dùng placeholder an toàn |
| DB-00-02 | Tạo model folder convention | Medium | Backend | Done | `Backend/src/models/README.md` |
| DB-00-03 | Tạo migration/seed folder convention | Medium | Backend | Done | `Backend/src/db/README.md`, `Backend/src/db/migrations/README.md`, `Backend/src/db/seeds/README.md` |
| DB-00-04 | Tạo test DB convention | Medium | Backend/QA | Done | `Backend/tests/README.md`, `Backend/tests/fixtures/README.md` |
| API-00-01 | Chốt `/health` response shape | High | Backend/QA | Done | `GET /health`, backend integration test |
| API-00-02 | Chốt `/ready` response shape | High | Backend/QA | Done | `GET /ready`, backend integration test |
| API-00-03 | Chốt GraphQL `serverInfo` bootstrap | Medium | Backend/Frontend | Done | `serverInfo` query, frontend dev health page |
| API-00-04 | Chốt error envelope baseline | High | Backend/Frontend/QA | Done | GraphQL `extensions.code`, HTTP error `requestId`, frontend error map |
| API-00-05 | BA sync: `createPaymentSession`, `getPaymentSession`, `confirmPaymentSession` mock contract | Medium | Backend/Frontend/QA | Done | Backend GraphQL integration test, frontend payment session operations |

---

## 5. QA Tasks

| ID | Task | Priority | Owner | Status | Evidence |
|---|---|---|---|---|---|
| QA-00-01 | Smoke test backend start | High | QA | Done | Backend boot log và `/ready` connected |
| QA-00-02 | Smoke test frontend start | High | QA | Done | Vite app shell chạy local |
| QA-00-03 | Test `/health` | High | QA | Done | `Backend/tests/integration/health.test.ts` |
| QA-00-04 | Test `/ready` DB connected/disconnected | High | QA | Done | Atlas smoke check và integration test disconnected |
| QA-00-05 | Test GraphQL bootstrap query | High | QA | Done | `Backend/tests/integration/graphql.test.ts` |
| QA-00-06 | Test env validation missing required env | Medium | QA | Done | `Backend/tests/unit/env.test.ts` |
| QA-00-07 | Test frontend GraphQL URL config | Medium | QA | Done | `Frontend/tests/unit/graphqlConfig.test.ts` |
| QA-00-08 | Verify no secret in `.env.example` | High | QA/DevOps | Done | Backend/frontend `.env.example` chỉ dùng placeholder |

---

## 6. DevOps Tasks

| ID | Task | Priority | Owner | Status | Evidence |
|---|---|---|---|---|---|
| OPS-00-01 | Chốt package manager và lockfile | High | Tech Lead | Done | npm, `package-lock.json` ở Backend/Frontend |
| OPS-00-02 | Tạo CI skeleton | High | DevOps | Done | `.github/workflows/ci.yml` |
| OPS-00-03 | Chốt branch/PR convention | Medium | Tech Lead | Done | `04-QA-DevOps-Execution-Checklist.md` |
| OPS-00-04 | Tạo local setup guide review | High | DevOps/QA | Done | `Backend/README.md`, `Frontend/README.md` |
| OPS-00-05 | Kiểm tra logging không leak secret | Medium | DevOps | Done | Pino logger redaction, không log full MongoDB URI |
| OPS-00-06 | Chuẩn bị Sprint 1 env needs | Medium | DevOps/Backend | Done | JWT/CSRF/email/upload env placeholder trong `Backend/.env.example` |

---

## 7. Sprint 1 Backlog Chưa Triển Khai

Các mục dưới đây là chức năng của Sprint 1 theo roadmap Auth/Session/Profile. Chúng **chưa hoàn thành vì chưa thuộc scope Sprint 0**, không phải blocker của Sprint 0.

| ID | Thành phần/chức năng | Status | Lý do chưa làm | Biện pháp Sprint 1 |
|---|---|---|---|---|
| S1-BE-01 | `User`, `RefreshToken`, `PasswordResetToken` Mongoose models | Deferred to Sprint 1 | Sprint 0 chỉ tạo model convention | Tạo model, index, soft status, token expiry |
| S1-BE-02 | Auth GraphQL schema/resolvers: `register`, `login`, `logout`, `refreshToken`, `requestPasswordReset`, `resetPassword`, `changePassword`, `me` | Deferred to Sprint 1 | Sprint 0 chỉ có `serverInfo` bootstrap | Implement contract-first từ `GraphQL-Schema-Final.md` |
| S1-BE-03 | Auth service thật: hash password, issue token, revoke refresh token | Deferred to Sprint 1 | Sprint 0 chưa có business service | Tạo `AuthService`, `TokenService`, test duplicate/wrong password/locked user |
| S1-BE-04 | Cookie/CSRF/session handling thật | Deferred to Sprint 1 | Sprint 0 chỉ cấu hình cookie baseline | Bật HttpOnly cookie, refresh cookie, CSRF cho mutation nhạy cảm |
| S1-BE-05 | Profile API: `getMyProfile`, `updateMyProfile` | Deferred to Sprint 1 | Cần User model/auth context thật | Implement profile resolver/service/validation |
| S1-BE-06 | Admin seed thật | Deferred to Sprint 1 | Sprint 0 mới có seed convention/script placeholder | Hoàn thiện `seed:admin`, validate idempotent và không log password |
| S1-FE-01 | Auth screens: login/register/forgot/reset/change password | Deferred to Sprint 1 | Sprint 0 chỉ có app shell | Tạo route, form, validation, loading/error states |
| S1-FE-02 | AuthProvider thật và route guard | Deferred to Sprint 1 | Chưa có `me` API thật | Gọi `me`/`getMyProfile`, protect `/app`, xử lý redirect |
| S1-FE-03 | Profile screen và avatar upload UI | Deferred to Sprint 1 | Cần profile API/upload endpoint | Tạo profile form, avatar upload flow, optimistic/refetch strategy |
| S1-QA-01 | Auth/RBAC negative tests | Deferred to Sprint 1 | Chưa có protected operation thật | Test unauthenticated/forbidden/locked/expired token |
| S1-OPS-01 | Secret management thật cho staging/prod | Deferred to later Sprint 1/7 | Sprint 0 dùng local/dev placeholder | Chốt secret store, rotation rule, staging env trước deploy |

---

## 8. Suggested Priority Order Cho Sprint 1

1. Tạo `Plans/Sprint-1/` và chốt Sprint Goal Auth/Session/Profile.
2. Implement User/Auth models, index và seed admin.
3. Implement auth service, token/cookie/CSRF baseline.
4. Implement GraphQL auth/profile operations.
5. Implement frontend auth screens, AuthProvider thật và route guards.
6. Implement profile screen và avatar flow.
7. Bổ sung integration/component/e2e smoke tests cho auth/profile.

---

## 9. Sprint 0 Carry-Over Result

| Nhóm bắt buộc của Sprint 0 | Carry-over sang Sprint 1? | Ghi chú |
|---|---|---|
| Backend boot | No | Đã chạy được |
| Frontend boot | No | Đã chạy được |
| Env validation | No | Đã có test |
| MongoDB connection | No | Atlas dev connected |
| Health/ready | No | Đã có route và test |
| GraphQL bootstrap | No | `serverInfo` hoạt động |
| CI skeleton | No | Đã có workflow |

---

## 10. Kết Luận

Sprint 0 đã đạt mục tiêu foundation. Dự án có thể chuyển sang lập kế hoạch chi tiết Sprint 1. Công việc Sprint 1 cần tập trung vào Auth/Session/Profile theo vertical slice, thay vì tiếp tục mở rộng foundation ngoài nhu cầu.
