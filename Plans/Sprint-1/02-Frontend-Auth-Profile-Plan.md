# 02 - Frontend Auth & Profile Plan

> **Mục đích:** Phân tích chi tiết frontend Sprint 1 để code màn hình Auth/Profile, AuthProvider thật và route guard dựa trên BA UI/API contract.

---

## 1. Frontend Goal

Frontend Sprint 1 phải đạt:

- Guest có thể vào login/register/forgot/reset.
- Authenticated user có thể vào profile.
- App biết trạng thái auth khi boot.
- Protected routes redirect đúng.
- Public-only routes không cho user đã login quay lại login/register.
- UI form có validation, loading, error, success state rõ.

---

## 2. Current Frontend Baseline

| Thành phần hiện có       | File hiện tại                                 | Sprint 1 cần làm                                    |
| ------------------------ | --------------------------------------------- | --------------------------------------------------- |
| Router                   | `Frontend/src/app/router.tsx`                 | Thêm routes Auth/Profile và guards                  |
| AuthProvider placeholder | `Frontend/src/features/auth/AuthProvider.tsx` | Gọi `me`, quản lý session thật                      |
| Auth context             | `Frontend/src/features/auth/auth-context.ts`  | Mở rộng user/status/actions                         |
| Apollo client            | `Frontend/src/graphql/client.ts`              | Thêm unauthenticated handling, optional CSRF header |
| Error map                | `Frontend/src/graphql/errorMap.ts`            | Map auth/profile error cụ thể                       |
| Shared components        | `Frontend/src/shared/components/*`            | Dùng cho form/loading/error                         |
| Layout                   | `Frontend/src/app/layouts/*`                  | PublicLayout/AppLayout dùng cho Auth/Profile        |

---

## 3. Routes Sprint 1

Source: `../../BA-Documents/09-frontend-implementation/Route-Map.md`.

| Screen                        | Route                    | Layout       | Guard          | API                               |
| ----------------------------- | ------------------------ | ------------ | -------------- | --------------------------------- |
| `SCR-AUTH-01` Login           | `/login`                 | PublicLayout | `publicOnly`   | `login`                           |
| `SCR-AUTH-02` Register        | `/register`              | PublicLayout | `publicOnly`   | `register`                        |
| `SCR-AUTH-03` Forgot Password | `/forgot-password`       | PublicLayout | `publicOnly`   | `forgotPassword`                  |
| `SCR-AUTH-04` Reset Password  | `/reset-password?token=` | PublicLayout | `publicOnly`   | `resetPassword`                   |
| `SCR-CMN-04` Profile          | `/profile`               | AppLayout    | `authRequired` | `getMyProfile`, `updateMyProfile` |

Existing routes to keep working:

| Route                  | Sprint 1 rule                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `/`                    | Public home vẫn chạy                                                                                                           |
| `/dev/health`          | Dev smoke vẫn chạy                                                                                                             |
| `/dev/payment-demo`    | Dev demo vẫn chạy                                                                                                              |
| `/payments/:sessionId` | Khi auth guard có thật, route này nên dùng learner guard theo BA; nếu payment mock chưa dùng auth thật, giữ dev demo tách biệt |
| `/app`                 | Có thể redirect/protect bằng `authRequired` hoặc giữ placeholder protected                                                     |

---

## 4. File/Folder Target

```text
Frontend/src/
├── routes/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── ResetPasswordPage.tsx
│   └── ProfilePage.tsx
├── features/
│   ├── auth/
│   │   ├── AuthProvider.tsx
│   │   ├── auth-context.ts
│   │   ├── useAuth.ts
│   │   ├── guards.tsx
│   │   ├── auth.types.ts
│   │   ├── auth.validation.ts
│   │   └── components/
│   │       ├── AuthCard.tsx
│   │       ├── PasswordField.tsx
│   │       └── FormAlert.tsx
│   └── profile/
│       ├── ProfileForm.tsx
│       ├── profile.validation.ts
│       └── profile.types.ts
├── graphql/
│   ├── fragments/user.ts
│   ├── queries/auth.ts
│   ├── queries/profile.ts
│   ├── mutations/auth.ts
│   └── mutations/profile.ts
└── shared/
    └── lib/
        ├── routeRedirect.ts
        └── formErrors.ts
```

Test target:

```text
Frontend/tests/
├── component/
│   ├── LoginPage.test.tsx
│   ├── RegisterPage.test.tsx
│   ├── ForgotPasswordPage.test.tsx
│   ├── ResetPasswordPage.test.tsx
│   └── ProfilePage.test.tsx
└── unit/
    ├── authValidation.test.ts
    ├── profileValidation.test.ts
    └── routeGuards.test.tsx
```

---

## 5. Auth Context Contract

Update `AuthContextValue` from placeholder to:

```ts
type AuthStatus = "loading" | "authenticated" | "anonymous";

type AuthUser = {
  _id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  roles: Array<"admin" | "instructor" | "learner">;
  bio?: string | null;
  is_active: boolean;
};

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  login(input: {
    email: string;
    password: string;
    next?: string;
  }): Promise<void>;
  register(input: {
    full_name: string;
    email: string;
    password: string;
  }): Promise<void>;
  logout(): Promise<void>;
  refreshSession(): Promise<boolean>;
  refetchMe(): Promise<void>;
};
```

Boot rule:

1. App starts with `status="loading"`.
2. Provider calls `me` using `network-only`.
3. If success, set `authenticated`.
4. If `UNAUTHENTICATED`, set `anonymous`.
5. Any other error shows safe global/app error but should not infinite loop.

---

## 6. Route Guards

### 6.1 publicOnly

Use for `/login`, `/register`, `/forgot-password`, `/reset-password`.

| Auth state    | Behavior                                         |
| ------------- | ------------------------------------------------ |
| loading       | show route-level loading                         |
| anonymous     | render page                                      |
| authenticated | redirect dashboard by role or `next` safe target |

Dashboard priority:

1. admin -> `/admin`
2. instructor -> `/instructor`
3. learner -> `/learn`

If target dashboard route chưa có ở Sprint 1, fallback `/app` hoặc `/profile` until later sprint creates dashboards.

### 6.2 authRequired

Use for `/profile` and optionally `/app`.

| Auth state    | Behavior                              |
| ------------- | ------------------------------------- |
| loading       | show route-level loading              |
| anonymous     | redirect `/login?next=<current path>` |
| authenticated | render page                           |

### 6.3 roleRequired

Baseline function for later sprint:

```ts
roleRequired(["learner" | "instructor" | "admin"]);
```

Sprint 1 only needs guard utility ready; full role screens come later.

---

## 7. GraphQL Documents

### 7.1 User Fragment

```graphql
fragment CurrentUserFields on User {
  _id
  full_name
  email
  avatar_url
  roles
  bio
  is_active
  created_at
  updated_at
}
```

### 7.2 Queries

```graphql
query Me {
  me {
    ...CurrentUserFields
  }
}

query GetMyProfile {
  getMyProfile {
    ...CurrentUserFields
  }
}
```

### 7.3 Mutations

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    user {
      ...CurrentUserFields
    }
    accessToken
  }
}

mutation Login($email: String!, $password: String!) {
  login(email: $email, password: $password) {
    user {
      ...CurrentUserFields
    }
    accessToken
  }
}

mutation Logout {
  logout {
    success
    message
  }
}

mutation ForgotPassword($email: String!) {
  forgotPassword(email: $email) {
    success
    message
  }
}

mutation ResetPassword($token: String!, $newPassword: String!) {
  resetPassword(token: $token, newPassword: $newPassword) {
    success
    message
  }
}

mutation ChangePassword($currentPassword: String!, $newPassword: String!) {
  changePassword(currentPassword: $currentPassword, newPassword: $newPassword) {
    success
    message
  }
}

mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
  updateMyProfile(input: $input) {
    ...CurrentUserFields
  }
}
```

Note:

- Frontend may receive `accessToken`, but browser production must not store it in localStorage/sessionStorage.
- Cookies are sent by Apollo `credentials: "include"`.

---

## 8. Screen Details

### 8.1 Login Page

Fields:

| Field    | Rule                  |
| -------- | --------------------- |
| email    | required, valid email |
| password | required              |

States:

| State               | UI                                                  |
| ------------------- | --------------------------------------------------- |
| loading submit      | Disable submit, keep field values                   |
| invalid credentials | Inline alert, do not say whether email exists       |
| locked account      | Inline alert "Tài khoản đã bị khóa"                 |
| success             | Redirect to `next` if safe, else dashboard fallback |

Links:

- `/forgot-password`
- `/register`

### 8.2 Register Page

Fields:

| Field     | Rule                       |
| --------- | -------------------------- |
| full_name | 2-100 chars                |
| email     | valid email                |
| password  | min 8, has letter + number |

States:

- Duplicate email: field error under email.
- Weak password: field error under password.
- Success: set auth state and redirect.

### 8.3 Forgot Password Page

Fields:

| Field | Rule        |
| ----- | ----------- |
| email | valid email |

Important:

- Always show safe success message after valid email submit.
- Message should not reveal whether email exists.

### 8.4 Reset Password Page

Input source:

- `token` from query string `/reset-password?token=...`

Fields:

| Field           | Rule                              |
| --------------- | --------------------------------- |
| newPassword     | min 8, has letter + number        |
| confirmPassword | equals newPassword, frontend-only |

States:

- Missing token: page-level error with CTA to forgot password.
- Expired/used token: inline/page error with CTA to forgot password.
- Success: CTA to login.

### 8.5 Profile Page

Fields:

| Field      | Rule                                                      |
| ---------- | --------------------------------------------------------- |
| full_name  | editable, 2-100 chars                                     |
| email      | read-only                                                 |
| bio        | editable, max 500 chars                                   |
| avatar_url | editable URL baseline or hidden if avatar upload deferred |

States:

- Initial loading skeleton.
- Dirty form state.
- Save success toast/inline success.
- Server field errors.
- 401 redirect login.
- 403 locked account state.

Avatar:

- Sprint 1 baseline may use `avatar_url` text/preview only.
- Actual `POST /api/upload/avatar` can be moved to upload sprint if not ready.

---

## 9. Validation

Use frontend validation matching `../../BA-Documents/09-frontend-implementation/Form-Validation-Spec.md`.

| Form                  | Field     | Message                                         |
| --------------------- | --------- | ----------------------------------------------- |
| Register              | full_name | `Họ tên cần từ 2 đến 100 ký tự`                 |
| Login/Register/Forgot | email     | `Email không hợp lệ`                            |
| Register/Reset        | password  | `Mật khẩu cần tối thiểu 8 ký tự và gồm chữ, số` |
| Login                 | password  | `Vui lòng nhập mật khẩu`                        |
| Profile               | bio       | `Bio không vượt quá 500 ký tự`                  |

Field error mapping:

```text
if extensions.field exists:
  set field error
else if code is UNAUTHENTICATED:
  redirect login
else if code is FORBIDDEN:
  show forbidden or locked state
else:
  show form alert
```

---

## 10. Apollo/Error Handling

Update `Frontend/src/graphql/errorMap.ts` to cover:

| Code                    | UI behavior                        |
| ----------------------- | ---------------------------------- |
| `BAD_USER_INPUT`        | Field error if field exists        |
| `CONFLICT`              | Email duplicate or domain conflict |
| `UNAUTHENTICATED`       | Redirect login with `next`         |
| `FORBIDDEN`             | Forbidden/locked account state     |
| `RATE_LIMITED`          | Disable retry briefly              |
| `INTERNAL_SERVER_ERROR` | Safe message with requestId        |

Optional Sprint 1:

- Apollo error link can emit auth event when `UNAUTHENTICATED`.
- Mutation retry should not be automatic except refresh flow if implemented carefully.

---

## 11. CSRF Frontend Handling

If backend enables CSRF in Sprint 1:

| Item          | Rule                                                    |
| ------------- | ------------------------------------------------------- |
| CSRF source   | Read non-HttpOnly `csrfToken` cookie or bootstrap value |
| Header        | Send `X-CSRF-Token` for mutations                       |
| Missing token | Show safe error and allow refresh/retry                 |

Do not block AuthProvider design on CSRF if backend chooses staged rollout, but document env state in sprint report.

---

## 12. Frontend Test Plan

| Test ID       | Level          | Scenario                            | Expected                               |
| ------------- | -------------- | ----------------------------------- | -------------------------------------- |
| FE-AUTH-01    | Component      | Login form validates email/password | Field errors shown                     |
| FE-AUTH-02    | Component      | Login success                       | AuthProvider user set, redirect called |
| FE-AUTH-03    | Component      | Login locked account                | Locked message shown                   |
| FE-AUTH-04    | Component      | Register weak password              | Password field error                   |
| FE-AUTH-05    | Component      | Register duplicate email            | Email field error                      |
| FE-AUTH-06    | Component      | Forgot password submit              | Safe success message                   |
| FE-AUTH-07    | Component      | Reset password missing token        | Error + forgot CTA                     |
| FE-AUTH-08    | Component      | Reset password success              | Success + login CTA                    |
| FE-AUTH-09    | Unit/Component | authRequired anonymous              | Redirect `/login?next=`                |
| FE-AUTH-10    | Unit/Component | publicOnly authenticated            | Redirect dashboard fallback            |
| FE-PROFILE-01 | Component      | Profile loads current user          | Fields populated                       |
| FE-PROFILE-02 | Component      | Profile update valid                | Success state/refetch                  |
| FE-PROFILE-03 | Component      | Email is read-only                  | User cannot edit email                 |

---

## 13. Frontend Acceptance Checklist

- [x] Routes match BA route map.
- [x] AuthProvider has real `loading/authenticated/anonymous`.
- [x] No JWT localStorage/sessionStorage.
- [x] `credentials: "include"` remains configured.
- [x] Field validation matches BA messages.
- [x] Server field errors map to fields.
- [x] Forgot password response is safe and generic.
- [x] Reset password handles missing/expired token.
- [x] Profile email is read-only.
- [x] Protected route preserves `next`.
- [x] Public-only route redirects authenticated users.
- [x] Existing home/dev health/payment demo routes still work.
