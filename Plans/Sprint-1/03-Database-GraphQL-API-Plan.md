# 03 - Database, GraphQL & API Plan

> **Mục đích:** Khóa contract database và GraphQL cho Sprint 1 để backend/frontend/QA code cùng một nguồn sự thật.

---

## 1. Sprint 1 API Scope

Sprint 1 chỉ implement nhóm Auth/Profile:

| Operation         | Type     | Access         | Status   |
| ----------------- | -------- | -------------- | -------- |
| `register`        | Mutation | Public         | Sprint 1 |
| `login`           | Mutation | Public         | Sprint 1 |
| `logout`          | Mutation | Auth           | Sprint 1 |
| `refreshToken`    | Mutation | Refresh cookie | Sprint 1 |
| `forgotPassword`  | Mutation | Public         | Sprint 1 |
| `resetPassword`   | Mutation | Public         | Sprint 1 |
| `changePassword`  | Mutation | Auth           | Sprint 1 |
| `me`              | Query    | Auth           | Sprint 1 |
| `getMyProfile`    | Query    | Auth           | Sprint 1 |
| `updateMyProfile` | Mutation | Auth           | Sprint 1 |

Do not implement `requestPasswordReset`; BA contract uses `forgotPassword`.

---

## 2. Database Collections Sprint 1

### 2.1 `users`

| Field           | Type     | Required | Rule                                               |
| --------------- | -------- | -------: | -------------------------------------------------- |
| `_id`           | ObjectId |      Yes | MongoDB generated                                  |
| `full_name`     | String   |      Yes | trim, 2-100 chars                                  |
| `email`         | String   |      Yes | lowercase, trim, unique                            |
| `password_hash` | String   |      Yes | `select: false`                                    |
| `avatar_url`    | String   |       No | URL                                                |
| `roles`         | String[] |      Yes | enum `admin/instructor/learner`, default `learner` |
| `bio`           | String   |       No | max 500 chars                                      |
| `is_active`     | Boolean  |      Yes | default true                                       |
| `created_at`    | Date     |      Yes | auto                                               |
| `updated_at`    | Date     |      Yes | auto                                               |

Indexes:

```text
email unique
roles
is_active
created_at desc
```

### 2.2 `refresh_tokens`

| Field           | Type     | Required | Rule                    |
| --------------- | -------- | -------: | ----------------------- |
| `_id`           | ObjectId |      Yes | MongoDB generated       |
| `user_id`       | ObjectId |      Yes | ref users               |
| `token_hash`    | String   |      Yes | unique, `select: false` |
| `expires_at`    | Date     |      Yes | TTL/index               |
| `revoked_at`    | Date     |       No | null means active       |
| `replaced_by`   | ObjectId |       No | refresh rotation trace  |
| `created_by_ip` | String   |       No | audit                   |
| `user_agent`    | String   |       No | audit                   |
| `created_at`    | Date     |      Yes | auto                    |

Indexes:

```text
token_hash unique
user_id + revoked_at
expires_at TTL
```

### 2.3 `password_reset_tokens`

| Field             | Type     | Required | Rule                     |
| ----------------- | -------- | -------: | ------------------------ |
| `_id`             | ObjectId |      Yes | MongoDB generated        |
| `user_id`         | ObjectId |      Yes | ref users                |
| `token_hash`      | String   |      Yes | unique, `select: false`  |
| `expires_at`      | Date     |      Yes | default now + 15 minutes |
| `used_at`         | Date     |       No | null means unused        |
| `requested_by_ip` | String   |       No | audit                    |
| `user_agent`      | String   |       No | audit                    |
| `created_at`      | Date     |      Yes | auto                     |

Indexes:

```text
token_hash unique
user_id + used_at + created_at desc
expires_at TTL
```

---

## 3. GraphQL Types

Required schema subset:

```graphql
enum Role {
  admin
  instructor
  learner
}

type User {
  _id: ID!
  full_name: String!
  email: String!
  avatar_url: String
  roles: [Role!]!
  bio: String
  is_active: Boolean!
  created_at: Date!
  updated_at: Date
}

type AuthPayload {
  user: User!
  accessToken: String!
}

type RefreshTokenPayload {
  accessToken: String!
}

type SuccessResponse {
  success: Boolean!
  message: String
}
```

No GraphQL type exposes `password_hash`, refresh token hash or reset token hash.

---

## 4. GraphQL Inputs

```graphql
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
```

Profile update must ignore or reject any field not in `UpdateMyProfileInput`.

---

## 5. Operation Contracts

| Operation         | Args                             | Return                 | Success side effect                                        | Main errors                             |
| ----------------- | -------------------------------- | ---------------------- | ---------------------------------------------------------- | --------------------------------------- |
| `register`        | `input`                          | `AuthPayload!`         | user created, cookies set, refresh token saved             | `BAD_USER_INPUT`, `CONFLICT`            |
| `login`           | `email`, `password`              | `AuthPayload!`         | cookies set, refresh token saved                           | `UNAUTHENTICATED`, `FORBIDDEN`          |
| `logout`          | none                             | `SuccessResponse!`     | refresh token revoked, cookies cleared                     | normally success even if token missing  |
| `refreshToken`    | none                             | `RefreshTokenPayload!` | new access token, optional refresh rotation                | `UNAUTHENTICATED`, `FORBIDDEN`          |
| `forgotPassword`  | `email`                          | `SuccessResponse!`     | reset token created if user exists                         | `BAD_USER_INPUT` only for invalid email |
| `resetPassword`   | `token`, `newPassword`           | `SuccessResponse!`     | password updated, reset token used, refresh tokens revoked | `BAD_USER_INPUT`                        |
| `changePassword`  | `currentPassword`, `newPassword` | `SuccessResponse!`     | password updated, sessions revoked/cleared                 | `UNAUTHENTICATED`, `BAD_USER_INPUT`     |
| `me`              | none                             | `User!`                | none                                                       | `UNAUTHENTICATED`, `FORBIDDEN`          |
| `getMyProfile`    | none                             | `User!`                | none                                                       | `UNAUTHENTICATED`, `FORBIDDEN`          |
| `updateMyProfile` | `input`                          | `User!`                | user updated                                               | `UNAUTHENTICATED`, `BAD_USER_INPUT`     |

---

## 6. Validation Matrix

| Operation/Input        | Field             | Rule                    | Error                                     |
| ---------------------- | ----------------- | ----------------------- | ----------------------------------------- |
| `RegisterInput`        | `full_name`       | 2-100 chars             | `BAD_USER_INPUT`, field `full_name`       |
| `RegisterInput`        | `email`           | valid email             | `BAD_USER_INPUT`, field `email`           |
| `RegisterInput`        | `password`        | min 8, letter + number  | `BAD_USER_INPUT`, field `password`        |
| `login`                | `email`           | valid email             | `BAD_USER_INPUT`, field `email`           |
| `login`                | `password`        | required                | `BAD_USER_INPUT`, field `password`        |
| `forgotPassword`       | `email`           | valid email             | `BAD_USER_INPUT`, field `email`           |
| `resetPassword`        | `token`           | required                | `BAD_USER_INPUT`, field `token`           |
| `resetPassword`        | `newPassword`     | min 8, letter + number  | `BAD_USER_INPUT`, field `newPassword`     |
| `changePassword`       | `currentPassword` | required                | `BAD_USER_INPUT`, field `currentPassword` |
| `changePassword`       | `newPassword`     | min 8, letter + number  | `BAD_USER_INPUT`, field `newPassword`     |
| `UpdateMyProfileInput` | `full_name`       | optional, 2-100 chars   | `BAD_USER_INPUT`, field `full_name`       |
| `UpdateMyProfileInput` | `bio`             | optional, max 500 chars | `BAD_USER_INPUT`, field `bio`             |
| `UpdateMyProfileInput` | `avatar_url`      | optional, valid URL     | `BAD_USER_INPUT`, field `avatar_url`      |

---

## 7. Error Contract

| Code                    | Sprint 1 usage                                         |
| ----------------------- | ------------------------------------------------------ |
| `BAD_USER_INPUT`        | Validation, weak password, invalid/expired reset token |
| `UNAUTHENTICATED`       | Missing/invalid auth, wrong login credentials          |
| `FORBIDDEN`             | Inactive/locked user or insufficient role              |
| `CONFLICT`              | Duplicate email                                        |
| `RATE_LIMITED`          | If rate limit middleware is enabled                    |
| `INTERNAL_SERVER_ERROR` | Unexpected error, safe message only                    |

Locked account:

```json
{
  "extensions": {
    "code": "FORBIDDEN",
    "domainCode": "ACCOUNT_LOCKED",
    "field": null
  }
}
```

`domainCode` is optional but useful for frontend/QA; `code` remains aligned with BA error catalogue.

---

## 8. Cookie & Header Contract

### 8.1 Request

```http
POST /graphql
Content-Type: application/json
Cookie: accessToken=<jwt>; refreshToken=<jwt>; csrfToken=<token>
X-CSRF-Token: <token>
X-Request-Id: <client-id>
```

### 8.2 Cookie Rules

| Cookie         |             HttpOnly | Purpose                         |
| -------------- | -------------------: | ------------------------------- |
| `accessToken`  |                  Yes | Short-lived auth                |
| `refreshToken` |                  Yes | Refresh session                 |
| `csrfToken`    | No, if double-submit | Frontend reads and sends header |

Cookie config:

| Env                | Secure | SameSite                       |
| ------------------ | -----: | ------------------------------ |
| local dev          |  false | lax                            |
| staging/prod HTTPS |   true | lax or strict based deployment |

---

## 9. Request/Response Examples

### 9.1 Register

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    user {
      _id
      full_name
      email
      roles
      is_active
    }
    accessToken
  }
}
```

Variables:

```json
{
  "input": {
    "full_name": "Learner One",
    "email": "learner@example.test",
    "password": "Password123"
  }
}
```

Expected:

- `data.register.user.roles = ["learner"]`
- Response sets auth cookies.
- No `password_hash`.

### 9.2 Forgot Password Safe Response

```graphql
mutation ForgotPassword($email: String!) {
  forgotPassword(email: $email) {
    success
    message
  }
}
```

Expected message should be generic:

```text
Nếu email hợp lệ, hướng dẫn đặt lại mật khẩu đã được gửi.
```

This response is the same for existing and non-existing email.

### 9.3 Update Profile

```graphql
mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
  updateMyProfile(input: $input) {
    _id
    full_name
    email
    bio
    avatar_url
  }
}
```

Variables:

```json
{
  "input": {
    "full_name": "Learner Updated",
    "bio": "Learning in short focused lessons"
  }
}
```

Expected:

- Email unchanged.
- Returns updated user.

---

## 10. Authorization Matrix Sprint 1

| Operation         | Guard             | Ownership/Rule                    |
| ----------------- | ----------------- | --------------------------------- |
| `register`        | Public            | Creates learner only              |
| `login`           | Public            | Blocks inactive user              |
| `logout`          | Auth/cookie-aware | Current session                   |
| `refreshToken`    | Refresh cookie    | Active refresh token              |
| `forgotPassword`  | Public            | Safe response always              |
| `resetPassword`   | Public            | Valid one-time token              |
| `changePassword`  | Auth              | Current user only                 |
| `me`              | Auth              | Current user                      |
| `getMyProfile`    | Auth              | Current user                      |
| `updateMyProfile` | Auth              | Current user, allowed fields only |

---

## 11. Traceability Matrix

| Sprint 1 Item                    | BA Requirement/Test                |
| -------------------------------- | ---------------------------------- |
| Register                         | `FR-001`, `TC-AUTH-01..03`         |
| Login                            | `FR-002`, `TC-AUTH-04..05`         |
| Logout                           | `FR-003`, `TC-AUTH-06`             |
| Refresh token                    | `FR-004`, `TC-AUTH-07..08`         |
| Forgot password                  | `FR-005`, `TC-AUTH-09`             |
| Reset password                   | `FR-006`, `TC-AUTH-10`             |
| Change password                  | Auth/session service contract      |
| Profile view                     | `FR-008`, `TC-PROFILE-01`          |
| Profile update                   | `FR-009`, `TC-PROFILE-02..03`      |
| Avatar baseline                  | `FR-010`, deferred/upload optional |
| Protected operation missing auth | `TC-SEC-01`                        |

---

## 12. Acceptance Checklist

- [x] All Sprint 1 operations exist in schema.
- [x] Backend and frontend use same operation names.
- [x] `forgotPassword` is the only password reset request operation.
- [x] DB indexes are defined.
- [x] Token hashes are never selected or returned.
- [x] Field validation returns `extensions.field` where possible.
- [x] Cookie contract documented in code comments/tests where non-obvious.
- [x] GraphQL tests cover success and negative paths.
- [x] Frontend form tests cover field validation and server error mapping.

---

## 13. Implementation Evidence

| Evidence                            | File / Command                                                                                | Result                                                                                             |
| ----------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| GraphQL Sprint 1 operation contract | `Backend/tests/integration/graphql.test.ts`                                                   | Introspection verifies `me`, `getMyProfile`, Auth/Profile mutations and no `requestPasswordReset`  |
| Sensitive field hiding              | `Backend/tests/integration/graphql.test.ts`, `Backend/tests/integration/auth-profile.test.ts` | No GraphQL `password_hash`, no public refresh/reset token types, secret hashes are `select: false` |
| Database index contract             | `Backend/tests/integration/auth-profile.test.ts`                                              | `users`, `refresh_tokens`, `password_reset_tokens` indexes verified                                |
| Field-aware validation              | `Backend/tests/integration/auth-profile.test.ts`                                              | Login, register, reset token, avatar URL validation return `extensions.field`                      |
| Safe forgot password                | `Backend/tests/integration/auth-profile.test.ts`                                              | Existing and missing emails return same safe response; missing email sends no email                |
| Protected operation guard           | `Backend/tests/integration/auth-profile.test.ts`                                              | Missing auth on `me` and `updateMyProfile` returns `UNAUTHENTICATED`                               |
| Backend quality gate                | `cd Backend && npm run format:check && npm run lint && npm run test && npm run build`         | Passed, `21` backend tests                                                                         |
| Frontend contract gate              | `cd Frontend && npm run format:check && npm run lint && npm run test && npm run build`        | Passed previously for Sprint 1 Auth/Profile, `15` frontend tests                                   |
