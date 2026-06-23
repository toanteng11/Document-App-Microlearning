# Auth Frontend Flow

> **Mục đích:** Làm rõ cách frontend xử lý auth, route guard, refresh session và logout với HttpOnly cookie.  
> **Nguồn:** `../08-backend-implementation/Auth-Session-Implementation.md`.

---

## 1. Auth Model

Frontend không đọc JWT trực tiếp. Trạng thái đăng nhập được xác định bằng query `me` hoặc `getMyProfile`.

```text
App boot
  -> query me
  -> success: set currentUser
  -> UNAUTHENTICATED: currentUser = null
```

Current user shape:

```ts
type CurrentUser = {
  _id: string;
  full_name: string;
  email: string;
  roles: Array<"admin" | "instructor" | "learner">;
  avatar_url?: string;
  is_active: boolean;
};
```

---

## 2. Login Flow

```mermaid
sequenceDiagram
    actor User
    participant UI
    participant API

    User->>UI: Nhập email/password
    UI->>API: mutation login
    API-->>UI: Set HttpOnly cookies + AuthPayload
    UI->>UI: Store currentUser from payload
    UI-->>User: Redirect next or dashboard by role
```

Rules:
- Disable submit while loading.
- Wrong credential shows generic error.
- Locked account shows locked message.
- Do not store token in localStorage/sessionStorage.

---

## 3. Register Flow

1. User submits register form.
2. Client validates field rules.
3. Mutation `register`.
4. Backend sets cookies and returns user.
5. UI redirects to learner dashboard or onboarding/home.

Default role:
- New account is learner.

---

## 4. Refresh / Session Expiry

Behavior:

| Scenario | UI response |
|---|---|
| App boot, access cookie valid | User remains logged in |
| Access expired, refresh valid | Apollo receives new access via backend refresh flow if implemented; otherwise call `refreshToken` then retry |
| Refresh expired | Clear auth state, redirect login |
| User locked | Clear auth state and show locked message |

Apollo error handling:
- On `UNAUTHENTICATED`, attempt refresh once if operation is not `refreshToken`.
- If refresh fails, redirect login.
- Avoid infinite retry loops.

---

## 5. Route Guard Flow

```text
ProtectedRoute
  if auth loading -> page skeleton
  if not user -> redirect /login?next=<current>
  if role missing -> 403 page
  else render route
```

Role dashboard:

| Role | Dashboard |
|---|---|
| admin | `/admin` |
| instructor | `/instructor` |
| learner | `/learn` |

Multi-role:
- Show role switcher in profile/user menu if more than one role.
- Default redirect priority: admin, instructor, learner.

---

## 6. Logout Flow

1. User clicks logout.
2. UI calls mutation `logout`.
3. Backend clears/revokes cookies.
4. Apollo cache resets.
5. UI redirects `/login`.

If logout API fails:
- Clear local auth UI state only after safe fallback confirmation.
- Show toast if server cannot revoke session.

---

## 7. Forgot/Reset Password

Forgot:
- Always show safe success copy: “Nếu email tồn tại, hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu.”

Reset:
- Read `token` from URL query.
- Validate new password.
- Call `resetPassword`.
- On success, redirect login.
- On expired token, show clear expired state.

---

## 8. CSRF Handling

If backend enables CSRF:

| Step | Requirement |
|---|---|
| App boot | Fetch or read CSRF token according to backend strategy |
| Mutation | Send CSRF header |
| Upload | Send CSRF header too |
| CSRF fail | Show session expired/security error and ask retry |

Frontend must not silently retry CSRF failures without refreshing token.

---

## 9. Auth UI Checklist

- [ ] No JWT in localStorage/sessionStorage.
- [ ] Route guard handles loading/unauth/forbidden.
- [ ] Login supports `next` redirect.
- [ ] Apollo cache reset on logout.
- [ ] Locked account message handled.
- [ ] Forgot password does not reveal email existence.
- [ ] Multi-role dashboard redirect documented.
