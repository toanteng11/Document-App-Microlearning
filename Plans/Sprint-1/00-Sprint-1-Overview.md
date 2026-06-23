# 00 - Sprint 1 Overview

> **Sprint:** Sprint 1 - Auth, Session & Profile  
> **Milestone:** `M1 - Auth/Profile`  
> **Dựa trên:** Sprint 0 foundation đã hoàn thành và BA MVP hiện tại.  
> **Thời lượng đề xuất:** 1-2 tuần tùy năng lực team.  
> **Trạng thái:** Completed - QA/DevOps gate passed.

---

## 1. Sprint Goal

Cuối Sprint 1, hệ thống phải có một vertical slice thật cho identity:

| Goal              | Mô tả                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Account lifecycle | Guest có thể register/login/forgot/reset password                                              |
| Session lifecycle | User có thể refresh session, logout, đổi mật khẩu                                              |
| Auth context      | Backend resolver biết current user; frontend biết trạng thái `loading/authenticated/anonymous` |
| Profile baseline  | User xem/cập nhật hồ sơ cá nhân                                                                |
| Security baseline | Password hash, refresh token hash, reset token hash, cookie auth, không leak secret/token      |
| Test baseline     | Auth/Profile có positive, negative và security test tối thiểu                                  |

Demo cuối Sprint 1 phải thực hiện được:

1. Register learner mới.
2. Login bằng learner vừa tạo.
3. Refresh session sau khi access token hết hạn hoặc gọi mutation `refreshToken`.
4. Vào `/profile`, xem thông tin user hiện tại.
5. Cập nhật `full_name` và `bio`.
6. Logout, route protected redirect về `/login`.
7. Forgot/reset password bằng mock email flow dev/test.
8. Login bằng password mới.

---

## 2. BA References

| Chủ đề                      | Tài liệu nguồn                                                                |
| --------------------------- | ----------------------------------------------------------------------------- |
| Requirement Auth/Profile    | `../../BA-Documents/01-requirements/Functional-Requirements.md`               |
| User flow Auth/Profile      | `../../BA-Documents/03-user-flows/User-Flow.md`                               |
| API GraphQL                 | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`                    |
| Screen list                 | `../../BA-Documents/05-ui-ux/Screen-List.md`                                  |
| Test cases                  | `../../BA-Documents/06-testing/Test-Cases.md`                                 |
| Backend architecture        | `../../BA-Documents/08-backend-implementation/Backend-Architecture.md`        |
| Auth/session implementation | `../../BA-Documents/08-backend-implementation/Auth-Session-Implementation.md` |
| Mongoose model spec         | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md`         |
| Resolver/service contract   | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`   |
| Authorization matrix        | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md`        |
| Validation spec             | `../../BA-Documents/08-backend-implementation/Validation-Spec.md`             |
| Route map                   | `../../BA-Documents/09-frontend-implementation/Route-Map.md`                  |
| Screen implementation       | `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| Frontend auth flow          | `../../BA-Documents/09-frontend-implementation/Auth-Frontend-Flow.md`         |
| GraphQL client spec         | `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md`        |

---

## 3. Sprint 0 Input

Sprint 1 được phép giả định các nền sau đã có từ Sprint 0:

| Nền tảng                           | Trạng thái                         |
| ---------------------------------- | ---------------------------------- |
| Backend Express server             | Done                               |
| MongoDB connection                 | Done                               |
| Env validation baseline            | Done                               |
| GraphQL endpoint                   | Done                               |
| RequestId/error/log baseline       | Done                               |
| Frontend React/Vite shell          | Done                               |
| Router/layout/provider baseline    | Done                               |
| Apollo Client baseline             | Done                               |
| Design token/global style baseline | Done                               |
| CI skeleton                        | Done                               |
| Mock payment contract/dev demo     | Done, không mở rộng trong Sprint 1 |

Nếu một phần trên bị lỗi khi bắt đầu Sprint 1, sửa như bug foundation trước khi mở thêm auth feature.

---

## 4. Scope In

### 4.1 Backend

| Nhóm           | Scope                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| Models         | `User`, `RefreshToken`, `PasswordResetToken` với indexes đúng BA                                         |
| Auth API       | `register`, `login`, `logout`, `refreshToken`, `forgotPassword`, `resetPassword`, `changePassword`, `me` |
| Profile API    | `getMyProfile`, `updateMyProfile`                                                                        |
| Services       | AuthService, TokenService, PasswordService, ProfileService                                               |
| Guards         | `requireAuth`, `requireRole`, `requireActiveUser` baseline                                               |
| Context        | Parse access token từ HttpOnly cookie, fallback Bearer token cho API test/dev                            |
| Cookie/session | Set/clear access token và refresh token cookie                                                           |
| Reset password | Mock email provider dev/test, reset token one-time, revoke refresh token sau reset                       |
| Seed admin     | Idempotent admin seed bằng env                                                                           |
| Tests          | Unit/integration cho Auth/Profile                                                                        |

### 4.2 Frontend

| Nhóm               | Scope                                                                           |
| ------------------ | ------------------------------------------------------------------------------- |
| Routes             | `/login`, `/register`, `/forgot-password`, `/reset-password?token=`, `/profile` |
| Auth screens       | Login, Register, Forgot Password, Reset Password                                |
| Profile screen     | Profile form với name, email read-only, bio, avatar URL baseline                |
| AuthProvider       | Real `me` boot, login/register/logout actions, state machine                    |
| Route guards       | `publicOnly`, `authRequired`, role guard baseline                               |
| GraphQL operations | Auth/Profile query/mutation documents                                           |
| Error handling     | Field errors, locked account, unauthenticated redirect, safe forgot response    |
| Tests              | Component/unit tests cho auth provider, forms, route guards                     |

### 4.3 QA/DevOps

| Nhóm      | Scope                                                               |
| --------- | ------------------------------------------------------------------- |
| Env       | Auth/session env variables, admin seed env, cookie settings         |
| CI        | Lint/test/build vẫn pass sau Auth/Profile                           |
| Security  | Không leak password/token trong response/log; no localStorage token |
| Test data | Admin, learner, locked user fixtures                                |
| Smoke     | Manual smoke script Auth/Profile                                    |

---

## 5. Scope Out

Không làm trong Sprint 1:

- Course CRUD, section/lesson authoring.
- Enrollment/progress learning flow.
- Message, ticket, notification full module.
- Admin user management UI đầy đủ (`getAllUsers`, role update, lock/unlock) ngoài seed admin.
- Upload REST hoàn chỉnh nếu chưa có foundation. Avatar upload là stretch, không chặn profile baseline.
- Payment provider/ngân hàng thật, webhook, refund, revenue report.
- GraphQL subscription/realtime.
- Production deployment thật. Sprint 1 chỉ giữ CI/env/security baseline.

---

## 6. Key Decisions

| Quyết định       | Chốt cho Sprint 1                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Password hashing | Dùng thư viện hash password có salt, ví dụ `bcryptjs` với cost env; không tự viết hash password                              |
| JWT              | Access token ngắn hạn, refresh token dài hạn; refresh token lưu DB dưới dạng hash                                            |
| Cookie           | Browser dùng HttpOnly cookie; Bearer token chỉ fallback dev/API test                                                         |
| Refresh rotation | Nên bật rotation trong Sprint 1 nếu đủ thời gian; tối thiểu phải revoke được token hiện tại khi logout/reset/change password |
| Forgot password  | `forgotPassword(email)` luôn trả safe success nếu email format hợp lệ                                                        |
| Reset token      | Token raw chỉ gửi qua email mock/dev, DB chỉ lưu hash                                                                        |
| Locked account   | API dùng `FORBIDDEN`; UI hiển thị "Tài khoản đã bị khóa"                                                                     |
| Profile email    | Read-only trong UI; API không cho đổi email trong `updateMyProfile`                                                          |
| Avatar           | `avatar_url` có thể update nếu là URL hợp lệ; upload file thật có thể deferred                                               |

---

## 7. Definition Of Ready

- [x] Sprint 0 backend/frontend foundation chạy được.
- [x] MongoDB Atlas/dev connection sẵn.
- [x] BA API contract đã có Auth/Profile operations.
- [x] BA validation/Auth/Profile screen spec đã có.
- [x] `.env.example` nền tảng đã có JWT/CSRF/email/upload placeholder.
- [x] Team chốt package auth cần cài thêm: `bcryptjs` và `jsonwebtoken`.
- [x] Team chốt refresh rotation bật ngay trong Sprint 1.
- [x] Team chốt cách lấy reset token trong môi trường dev/test qua mock email outbox trong integration tests.

---

## 8. Definition Of Done

Sprint 1 chỉ được xem là hoàn tất khi:

- [x] Backend có đủ 3 model `User`, `RefreshToken`, `PasswordResetToken`.
- [x] GraphQL schema có đủ operation Auth/Profile trong phạm vi Sprint 1.
- [x] Resolver gọi service, không chứa logic nghiệp vụ dày.
- [x] Register/login/logout/refresh/forgot/reset/change password hoạt động.
- [x] `me`, `getMyProfile`, `updateMyProfile` hoạt động với auth guard.
- [x] Password/token hash không bị trả ra API hoặc log.
- [x] User inactive không login/protected operation được.
- [x] Admin seed idempotent, không log password.
- [x] Frontend có đủ 5 routes Auth/Profile.
- [x] AuthProvider thật gọi `me` khi app boot.
- [x] Protected route redirect `/login?next=<path>`.
- [x] Public-only route redirect dashboard khi đã login.
- [x] UI xử lý loading, validation, error, success.
- [x] Backend test pass.
- [x] Frontend test pass.
- [x] Lint/build pass cả Backend và Frontend.

---

## 9. Suggested Implementation Order

| Thứ tự | Nhóm                                      | Lý do                                              |
| -----: | ----------------------------------------- | -------------------------------------------------- |
|      1 | Backend env + dependencies                | Các service auth cần secret/TTL/cost ổn định trước |
|      2 | User/token models                         | DB contract là nền cho service                     |
|      3 | Password/token service                    | Dễ unit test độc lập                               |
|      4 | AuthService register/login/logout/refresh | Tạo session thật trước                             |
|      5 | GraphQL context + guards                  | Protected resolver cần current user                |
|      6 | Profile service/resolvers                 | Dùng auth context đã có                            |
|      7 | Forgot/reset/change password              | Cần token/revoke logic đã có                       |
|      8 | Admin seed                                | Dựa trên User model/password service               |
|      9 | Frontend GraphQL documents                | Khớp schema sau khi backend ổn                     |
|     10 | AuthProvider + route guards               | Là xương sống frontend auth                        |
|     11 | Auth/Profile pages                        | Form UI dùng provider/API thật                     |
|     12 | QA/manual smoke + CI                      | Chốt evidence và report                            |

---

## 10. Sprint 1 Risks

| Risk                                           | Ảnh hưởng                               | Giảm thiểu                                                                            |
| ---------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------- |
| Cookie/CSRF làm local dev khó test             | Frontend login được nhưng mutation fail | Có env dev rõ, viết test cho cookie/header, document cách gọi                         |
| Refresh token rotation phức tạp                | Dễ lỗi logout/refresh                   | Làm tối thiểu revoke current token trước, rotation nâng lên nếu đủ thời gian          |
| Mock email reset password không lấy được token | QA không test reset được                | Dev/test email service lưu reset link ở test helper hoặc log an toàn ngoài production |
| UI guard chạy trước khi `me` xong              | Redirect sai/nhấp nháy màn hình         | AuthProvider có trạng thái `loading`, guard đợi boot xong                             |
| API error code locked account chưa thống nhất  | QA/frontend map sai                     | Sprint 1 chốt `FORBIDDEN` + message/domain locked account                             |
