# Auth & Session Implementation

> **Mục đích:** Chốt cách triển khai authentication/session để backend không tự suy diễn token/cookie/revoke.  
> **Nguồn:** `../07-production-readiness/Security-Requirements.md`, `../04-api-system/API-Contract-GraphQL.md`.

---

## 1. Token Strategy

| Token | Transport | TTL | Storage server-side | Ghi chú |
|---|---|---:|---|---|
| Access token | HttpOnly cookie, Bearer fallback cho API test | 15-60 phút | Không lưu DB | JWT signed |
| Refresh token | HttpOnly cookie | 7 ngày | Hash trong `refresh_tokens` | Revoke/rotate được |
| Reset password token | Email link | 15 phút | Hash trong `password_reset_tokens` | One-time |

Recommendation:
- MVP có thể dùng access token TTL 1 giờ như FR hiện có.
- Production nên dùng access token ngắn hơn nếu refresh rotation ổn định.

---

## 2. Cookie Policy

| Cookie | Required attributes |
|---|---|
| `accessToken` | `HttpOnly`, `Secure` in prod, `SameSite=Lax` or `Strict`, `Path=/` |
| `refreshToken` | `HttpOnly`, `Secure` in prod, `SameSite=Lax` or `Strict`, `Path=/graphql` or auth routes |
| `csrfToken` | Not HttpOnly if double-submit strategy is used |

CSRF:
- Nếu frontend dùng cookie auth cho GraphQL mutation, triển khai CSRF double-submit token hoặc equivalent CSRF protection.
- Bearer token mode chỉ dùng cho API test/dev, không là mode chính trong browser production.

---

## 3. Auth Context

Mỗi request:

1. Parse access token từ cookie hoặc Authorization header.
2. Verify signature/expiry.
3. Load minimal user if token valid.
4. Reject protected operation if user inactive.
5. Attach `context.user`.

`context.user`:

```json
{
  "_id": "665...",
  "roles": ["learner"],
  "is_active": true
}
```

---

## 4. Refresh Token Flow

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant API
    participant DB

    User->>Client: Session đang hết hạn
    Client->>API: mutation refreshToken (refresh cookie)
    API->>DB: Find token_hash active
    DB-->>API: Refresh token record
    API->>DB: Revoke old token / create replacement
    API-->>Client: New access token cookie + payload
```

Rules:

| Rule | Behavior |
|---|---|
| Refresh token expired | Clear cookies, return `UNAUTHENTICATED` |
| Refresh token revoked | Clear cookies, return `UNAUTHENTICATED` |
| User inactive | Revoke tokens, return `FORBIDDEN` |
| Reuse detected | Revoke token family if rotation implemented |

---

## 5. Password Policy

| Rule | Specification |
|---|---|
| Minimum length | 8 chars |
| Complexity | At least letter + number |
| Storage | `password_hash`, never plain text |
| Hashing | bcrypt/argon2, configurable cost |
| Change password | Verify current password |
| Reset password | One-time reset token in `password_reset_tokens`, 15 minutes |
| After password change/reset | Revoke all refresh tokens for user |

---

## 6. Register/Login Error Policy

| Scenario | Client message | Error code |
|---|---|---|
| Register duplicate email | Email đã được sử dụng | `CONFLICT` |
| Login wrong email/password | Email hoặc mật khẩu không đúng | `UNAUTHENTICATED` |
| Login inactive account | Tài khoản đã bị khóa | `FORBIDDEN` or `ACCOUNT_LOCKED` domain code |
| Reset token expired/used | Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn | `BAD_USER_INPUT` |

Security:
- `forgotPassword` always returns success-like message to avoid email enumeration.

---

## 7. Auth Middleware / Guards

| Guard | Purpose |
|---|---|
| `requireAuth(context)` | User must login |
| `requireRole(context, roles)` | User must have at least one role |
| `requireActiveUser(context)` | User must not be locked |
| `optionalAuth(context)` | Populate user if token exists, do not throw |

---

## 8. Session Revocation

| Event | Required action |
|---|---|
| Logout | Revoke current refresh token |
| Change password | Revoke all refresh tokens for user |
| Reset password | Revoke all refresh tokens for user |
| User locked | Revoke all refresh tokens for user |
| Suspicious refresh reuse | Revoke token family |

---

## 9. Seed Admin

Production admin creation must not rely on public register.

Options:

| Option | Rule |
|---|---|
| CLI seed | Creates admin from env variables once |
| Manual DB migration | Allowed only with audit/process |
| Invite flow | Future enhancement |

Seed env:

```text
ADMIN_EMAIL
ADMIN_PASSWORD
ADMIN_FULL_NAME
```

The seed should fail if admin already exists unless explicitly configured.
