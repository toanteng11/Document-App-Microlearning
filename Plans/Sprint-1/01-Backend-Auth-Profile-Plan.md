# 01 - Backend Auth & Profile Plan

> **Mục đích:** Phân tích chi tiết backend Sprint 1 để code Auth/Session/Profile dựa trên Sprint 0 foundation và BA contract.

---

## 1. Backend Goal

Backend Sprint 1 phải biến GraphQL bootstrap thành API auth/profile thật:

- Có user model thật.
- Có session bằng access token + refresh token.
- Có token revoke/expiry baseline.
- Có current user trong GraphQL context.
- Có resolver Auth/Profile đúng contract.
- Có seed admin để chuẩn bị sprint admin sau này.

---

## 2. Current Backend Baseline

| Thành phần hiện có     | File hiện tại                                                                     | Sprint 1 cần làm                                        |
| ---------------------- | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Env validation         | `Backend/src/config/env.ts`                                                       | Thêm auth TTL, admin seed, password hash cost nếu thiếu |
| Cookie config          | `Backend/src/config/cookies.ts`                                                   | Hoàn thiện tên cookie, maxAge, secure/sameSite          |
| GraphQL context        | `Backend/src/graphql/context.ts`                                                  | Parse token, set `context.user`                         |
| TypeDefs/resolvers     | `Backend/src/graphql/typeDefs/index.ts`, `Backend/src/graphql/resolvers/index.ts` | Thêm Auth/Profile schema/resolver                       |
| Auth module folder     | `Backend/src/modules/auth/README.md`                                              | Tạo service/helper thật                                 |
| Users module folder    | `Backend/src/modules/users/README.md`                                             | Tạo profile service/resolver helper                     |
| Seed admin placeholder | `Backend/src/db/seeds/seed-admin.ts`                                              | Implement idempotent seed                               |
| Error classes          | `Backend/src/shared/errors/app-error.ts`                                          | Dùng nhất quán cho Auth/Profile                         |

---

## 3. Dependencies Cần Chốt/Cài Thêm

| Dependency                                    | Mục đích                         | Ghi chú                                                |
| --------------------------------------------- | -------------------------------- | ------------------------------------------------------ |
| `bcryptjs` hoặc tương đương                   | Hash/compare password            | Không tự viết password hash                            |
| `jsonwebtoken` hoặc tương đương               | Sign/verify access + refresh JWT | Nếu chọn `jose`, cần kiểm tra module CommonJS hiện tại |
| `@types/jsonwebtoken` nếu dùng `jsonwebtoken` | TypeScript type                  | Dev dependency                                         |

Không lưu password dạng plain text trong bất kỳ env, fixture, log hoặc response nào. Riêng `ADMIN_PASSWORD` trong `.env` local/staging là secret, không commit vào git.

---

## 4. Environment Variables Sprint 1

Thêm hoặc rà soát các biến sau trong `Backend/.env.example` và `Backend/src/config/env.ts`:

```text
JWT_ACCESS_TTL_MINUTES=15
JWT_REFRESH_TTL_DAYS=30
REFRESH_TOKEN_ROTATION_ENABLED=true
BCRYPT_COST=12

PASSWORD_RESET_TTL_MINUTES=15

ACCESS_TOKEN_COOKIE_NAME=accessToken
REFRESH_TOKEN_COOKIE_NAME=refreshToken
CSRF_COOKIE_NAME=csrfToken
CSRF_ENABLED=true

ADMIN_EMAIL=admin@example.test
ADMIN_PASSWORD=replace-with-local-secret
ADMIN_FULL_NAME=System Admin
```

Validation rules:

| Env                          | Rule                                  |
| ---------------------------- | ------------------------------------- |
| `JWT_ACCESS_TTL_MINUTES`     | integer 1-60                          |
| `JWT_REFRESH_TTL_DAYS`       | integer 1-90                          |
| `BCRYPT_COST`                | integer 10-14 cho production baseline |
| `PASSWORD_RESET_TTL_MINUTES` | integer 5-60, BA mặc định 15          |
| `ADMIN_EMAIL`                | email hợp lệ                          |
| `ADMIN_PASSWORD`             | min 12 chars, có chữ và số            |

---

## 5. File/Folder Target

Ưu tiên giữ pattern hiện có. Nếu chưa muốn modularize GraphQL ngay, có thể update `typeDefs/index.ts` và `resolvers/index.ts` trực tiếp; nếu modularize thì vẫn phải compose về 2 file hiện tại.

```text
Backend/src/
├── models/
│   ├── User.model.ts
│   ├── RefreshToken.model.ts
│   └── PasswordResetToken.model.ts
├── modules/
│   ├── auth/
│   │   ├── auth.service.ts
│   │   ├── token.service.ts
│   │   ├── password.service.ts
│   │   ├── reset-token.service.ts
│   │   ├── auth.guards.ts
│   │   ├── auth.validation.ts
│   │   └── auth.types.ts
│   └── users/
│       ├── profile.service.ts
│       └── profile.validation.ts
├── graphql/
│   ├── context.ts
│   ├── typeDefs/index.ts
│   └── resolvers/index.ts
└── db/
    └── seeds/seed-admin.ts
```

Test target:

```text
Backend/tests/
├── unit/
│   ├── auth.service.test.ts
│   ├── password.service.test.ts
│   └── profile.validation.test.ts
└── integration/
    ├── auth.graphql.test.ts
    └── profile.graphql.test.ts
```

---

## 6. Model Implementation

### 6.1 User Model

Source: `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md`.

| Field                      | Rule                                                   |
| -------------------------- | ------------------------------------------------------ |
| `full_name`                | required, trim, 2-100 chars                            |
| `email`                    | required, lowercase, trim, unique                      |
| `password_hash`            | required, `select: false`                              |
| `avatar_url`               | optional URL string                                    |
| `roles`                    | enum `admin/instructor/learner`, default `["learner"]` |
| `bio`                      | optional, max 500 chars                                |
| `is_active`                | default true                                           |
| `created_at`, `updated_at` | timestamps                                             |

Indexes:

```text
unique email
roles
is_active
created_at desc
```

Rules:

- Hash password in service, not in resolver.
- Never expose `password_hash`.
- `email` cannot be updated through `updateMyProfile`.
- A user may have multiple roles, but register creates learner only.

### 6.2 RefreshToken Model

| Field           | Rule                                 |
| --------------- | ------------------------------------ |
| `user_id`       | ObjectId ref User                    |
| `token_hash`    | required, unique, `select: false`    |
| `expires_at`    | required, TTL/index                  |
| `revoked_at`    | optional                             |
| `replaced_by`   | optional ObjectId for rotation trace |
| `created_by_ip` | optional                             |
| `user_agent`    | optional                             |
| `created_at`    | timestamp                            |

Rules:

- Store hash of refresh token, not raw token.
- Logout sets `revoked_at`.
- Password reset/change revokes all active refresh tokens for current user.
- Refresh operation rejects expired/revoked token.

### 6.3 PasswordResetToken Model

| Field             | Rule                              |
| ----------------- | --------------------------------- |
| `user_id`         | ObjectId ref User                 |
| `token_hash`      | required, unique, `select: false` |
| `expires_at`      | required, 15 minutes default      |
| `used_at`         | optional                          |
| `requested_by_ip` | optional                          |
| `user_agent`      | optional                          |
| `created_at`      | timestamp                         |

Rules:

- Raw reset token appears only in email/mock email, never DB.
- `resetPassword` marks `used_at`.
- Used/expired token cannot be reused.

---

## 7. Auth Services

### 7.1 PasswordService

Interface:

```ts
hashPassword(password: string): Promise<string>
verifyPassword(password: string, hash: string): Promise<boolean>
validatePasswordPolicy(password: string): void
```

Policy:

| Rule                                 | Error                                        |
| ------------------------------------ | -------------------------------------------- |
| min 8 chars                          | `BAD_USER_INPUT`, field `password`           |
| contains letter and number           | `BAD_USER_INPUT`, field `password`           |
| new password equals current password | Prefer `BAD_USER_INPUT`, field `newPassword` |

### 7.2 TokenService

Interface:

```ts
issueAccessToken(user): string
issueRefreshToken(user, context): Promise<{ rawToken: string; recordId: string }>
verifyAccessToken(rawToken): AccessTokenClaims
verifyRefreshToken(rawToken): RefreshTokenClaims
hashToken(rawToken): string
revokeRefreshToken(rawToken): Promise<void>
revokeAllRefreshTokens(userId): Promise<void>
```

Claims tối thiểu:

| Claim         |   Access |   Refresh |
| ------------- | -------: | --------: |
| `sub` user id |      Yes |       Yes |
| `roles`       |      Yes |  Optional |
| `type`        | `access` | `refresh` |
| `iat`, `exp`  |      Yes |       Yes |

### 7.3 AuthService.register

Contract:

```graphql
register(input: RegisterInput!): AuthPayload!
```

Steps:

1. Validate `full_name`, `email`, `password`.
2. Normalize email lowercase.
3. Check duplicate email.
4. Hash password.
5. Create user with role `learner`, `is_active=true`.
6. Issue access token.
7. Create refresh token record and set refresh cookie.
8. Set access cookie.
9. Return `{ user, accessToken }`.

Errors:

| Condition       | Error                            |
| --------------- | -------------------------------- |
| Duplicate email | `CONFLICT`, field `email`        |
| Invalid input   | `BAD_USER_INPUT`, field-specific |

### 7.4 AuthService.login

Contract:

```graphql
login(email: String!, password: String!): AuthPayload!
```

Steps:

1. Validate email/password presence.
2. Load user by normalized email with `password_hash`.
3. If not found or password wrong, throw generic `UNAUTHENTICATED`.
4. If `is_active=false`, throw `FORBIDDEN` with locked account message.
5. Issue access + refresh token.
6. Store refresh token hash and set cookies.
7. Return `{ user, accessToken }`.

Do not reveal whether email exists.

### 7.5 AuthService.refreshToken

Contract:

```graphql
refreshToken: RefreshTokenPayload!
```

Steps:

1. Read refresh token cookie. Bearer fallback is not used for refresh.
2. Hash raw token and find active token record.
3. Reject expired/revoked token.
4. Load active user.
5. If rotation enabled, create new refresh token, revoke old token and link `replaced_by`.
6. Issue new access token.
7. Set updated cookies.
8. Return `{ accessToken }`.

### 7.6 AuthService.logout

Contract:

```graphql
logout: SuccessResponse!
```

Rules:

- Requires auth when user context is available.
- If refresh token cookie is missing, still clear cookies and return success.
- If refresh token already revoked, still return success.

### 7.7 AuthService.forgotPassword

Contract:

```graphql
forgotPassword(email: String!): SuccessResponse!
```

Rules:

- Validate email format.
- Always return safe success if email format is valid.
- If active user exists, create reset token hash and send email through `email.service`.
- Do not return raw token in GraphQL response.
- Dev/test can expose reset link through mock email sink or test helper, never production logs.

### 7.8 AuthService.resetPassword

Contract:

```graphql
resetPassword(token: String!, newPassword: String!): SuccessResponse!
```

Steps:

1. Hash incoming token.
2. Find reset token record.
3. Reject not found, expired, or used.
4. Validate new password policy.
5. Update `users.password_hash`.
6. Mark reset token `used_at`.
7. Revoke all refresh tokens for user.
8. Clear cookies if current browser has old auth cookies.
9. Return success.

Prefer MongoDB transaction if replica set/Atlas supports it.

### 7.9 AuthService.changePassword

Contract:

```graphql
changePassword(currentPassword: String!, newPassword: String!): SuccessResponse!
```

Rules:

- Requires auth.
- Verify current password.
- Validate new password.
- Update password hash.
- Revoke all refresh tokens except optionally current newly issued token. Simpler Sprint 1 rule: revoke all and require login again.
- Clear cookies if forcing re-login.

---

## 8. GraphQL Context & Guards

### 8.1 Context User

Update `Backend/src/graphql/context.ts`:

```ts
type AuthContextUser = {
  _id: string;
  email: string;
  roles: Role[];
  is_active: boolean;
};
```

Context parse order:

1. Access token cookie.
2. `Authorization: Bearer <token>` only for API test/dev.
3. Anonymous if missing.

If access token invalid/expired:

- Do not crash context creation.
- Set user null and let resolver guard return `UNAUTHENTICATED`.

### 8.2 Guards

Create `Backend/src/modules/auth/auth.guards.ts`:

```ts
requireAuth(context): AuthContextUser
requireActiveUser(user): void
requireRole(user, role): void
requireAnyRole(user, roles): void
```

Rules:

| Guard         | Error                      |
| ------------- | -------------------------- |
| Missing user  | `UNAUTHENTICATED`          |
| Inactive user | `FORBIDDEN` locked account |
| Missing role  | `FORBIDDEN`                |

---

## 9. Profile Service

### 9.1 getMyProfile

Contract:

```graphql
getMyProfile: User!
```

Rules:

- Requires auth.
- Return current active user.
- Do not return sensitive fields.

### 9.2 updateMyProfile

Contract:

```graphql
updateMyProfile(input: UpdateMyProfileInput!): User!
```

Allowed fields:

| Field        | Rule                    |
| ------------ | ----------------------- |
| `full_name`  | optional, 2-100 chars   |
| `bio`        | optional, max 500 chars |
| `avatar_url` | optional, valid URL     |

Forbidden:

- `email`
- `roles`
- `is_active`
- `password_hash`

---

## 10. GraphQL Schema Changes

Add/confirm in typeDefs:

```graphql
type AuthPayload {
  user: User!
  accessToken: String!
}

type RefreshTokenPayload {
  accessToken: String!
}

input RegisterInput {
  full_name: String!
  email: String!
  password: String!
}

input UpdateMyProfileInput {
  full_name: String
  bio: String
  avatar_url: String
}

type Query {
  me: User!
  getMyProfile: User!
}

type Mutation {
  register(input: RegisterInput!): AuthPayload!
  login(email: String!, password: String!): AuthPayload!
  logout: SuccessResponse!
  refreshToken: RefreshTokenPayload!
  forgotPassword(email: String!): SuccessResponse!
  resetPassword(token: String!, newPassword: String!): SuccessResponse!
  changePassword(
    currentPassword: String!
    newPassword: String!
  ): SuccessResponse!
  updateMyProfile(input: UpdateMyProfileInput!): User!
}
```

Do not add `requestPasswordReset` unless BA API contract is changed.

---

## 11. Admin Seed

Implement `Backend/src/db/seeds/seed-admin.ts`.

Input env:

```text
ADMIN_EMAIL
ADMIN_PASSWORD
ADMIN_FULL_NAME
```

Rules:

- Idempotent by email.
- If admin exists, do not overwrite password by default.
- If user exists without `admin` role, add `admin` role only with explicit safe behavior documented.
- Do not log plain password.
- Fail fast if password policy is weak.
- Script connects DB, performs seed, disconnects.

Acceptance:

```powershell
npm run seed:admin
```

Expected:

- Creates or confirms admin user.
- Logs safe summary only: email, action, no password.

---

## 12. Backend Test Plan

| Test ID       | Level       | Scenario                               | Expected                                              |
| ------------- | ----------- | -------------------------------------- | ----------------------------------------------------- |
| BE-AUTH-01    | Integration | Register valid learner                 | User created, role learner, no password hash returned |
| BE-AUTH-02    | Integration | Register duplicate email               | `CONFLICT`, field `email`                             |
| BE-AUTH-03    | Integration | Register weak password                 | `BAD_USER_INPUT`, field `password`                    |
| BE-AUTH-04    | Integration | Login valid                            | AuthPayload + cookies set                             |
| BE-AUTH-05    | Integration | Login wrong password                   | `UNAUTHENTICATED`, no user leak                       |
| BE-AUTH-06    | Integration | Login inactive user                    | `FORBIDDEN`, locked account message                   |
| BE-AUTH-07    | Integration | `me` without auth                      | `UNAUTHENTICATED`                                     |
| BE-AUTH-08    | Integration | `me` with auth                         | Returns current user                                  |
| BE-AUTH-09    | Integration | Refresh token valid                    | New access token returned                             |
| BE-AUTH-10    | Integration | Logout                                 | Refresh token revoked, cookies cleared                |
| BE-AUTH-11    | Integration | Forgot password existing email         | Safe success, reset token hash created                |
| BE-AUTH-12    | Integration | Forgot password unknown email          | Safe success, no user leak                            |
| BE-AUTH-13    | Integration | Reset password valid token             | Password changed, token used, refresh revoked         |
| BE-AUTH-14    | Integration | Reset password reused token            | `BAD_USER_INPUT`                                      |
| BE-AUTH-15    | Integration | Change password wrong current password | `UNAUTHENTICATED` or `BAD_USER_INPUT` safe message    |
| BE-PROFILE-01 | Integration | Get my profile                         | Current user returned                                 |
| BE-PROFILE-02 | Integration | Update name/bio                        | User updated                                          |
| BE-PROFILE-03 | Integration | Attempt update email                   | Ignored or `BAD_USER_INPUT`, email unchanged          |
| BE-SEED-01    | Unit/Script | Run seed admin twice                   | One admin user, no duplicate                          |

Map to BA test cases:

- `TC-AUTH-01..10`
- `TC-PROFILE-01..03`
- `TC-SEC-01`
- `TC-OPS-03` partial for token expiry cleanup design, not full job if out of scope

---

## 13. Backend Acceptance Checklist

- [x] Models have indexes matching BA.
- [x] Password hash uses approved dependency and cost env.
- [x] Refresh/reset tokens stored as hash only.
- [x] Sensitive fields use `select: false`.
- [x] Resolver remains thin.
- [x] Service owns validation + business rules.
- [x] Cookies are HttpOnly and environment-aware.
- [x] Auth context never throws raw JWT errors to client.
- [x] `forgotPassword` does not reveal email existence.
- [x] `resetPassword` one-time token enforced.
- [x] `changePassword` revokes/clears sessions according to documented rule.
- [x] `me/getMyProfile/updateMyProfile` require auth.
- [x] Existing `serverInfo`, health, ready and payment mock dev demo still pass.
