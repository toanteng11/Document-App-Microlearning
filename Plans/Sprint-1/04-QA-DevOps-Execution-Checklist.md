# 04 - QA & DevOps Execution Checklist

> **Mục đích:** Checklist kiểm thử, bảo mật, env, CI và smoke test để Sprint 1 có evidence rõ ràng trước khi chuyển sang Sprint 2.

---

## 1. QA Gate

Sprint 1 phải pass các nhóm test:

| Gate                  | Test case BA                               |
| --------------------- | ------------------------------------------ |
| Auth/session          | `TC-AUTH-01..10`                           |
| Profile baseline      | `TC-PROFILE-01..03`                        |
| Security auth missing | `TC-SEC-01`                                |
| UI form/error         | `TC-UI-01`, `TC-UI-03`, `TC-UI-04` partial |
| Ops health still pass | `TC-OPS-01..02` unchanged from Sprint 0    |

`TC-PROFILE-04` avatar upload là stretch nếu upload REST chưa được implement hoàn chỉnh.

---

## 2. Backend Test Checklist

| ID       | Command/Area                       | Expected                                      |
| -------- | ---------------------------------- | --------------------------------------------- |
| QA-BE-01 | Unit password service              | Hash differs from raw password, compare works |
| QA-BE-02 | Unit token service                 | Sign/verify/hash/revoke helper works          |
| QA-BE-03 | Integration register               | Creates learner, sets cookies                 |
| QA-BE-04 | Integration duplicate register     | `CONFLICT`, field `email`                     |
| QA-BE-05 | Integration login valid            | AuthPayload, cookies                          |
| QA-BE-06 | Integration login invalid          | Generic `UNAUTHENTICATED`                     |
| QA-BE-07 | Integration inactive login         | `FORBIDDEN` locked message/domain             |
| QA-BE-08 | Integration refresh valid          | New access token                              |
| QA-BE-09 | Integration logout                 | Token revoked, cookie clear header            |
| QA-BE-10 | Integration forgot safe            | Same response for known/unknown email         |
| QA-BE-11 | Integration reset valid            | Password changes, reset token used            |
| QA-BE-12 | Integration reset reused/expired   | `BAD_USER_INPUT`                              |
| QA-BE-13 | Integration profile get/update     | Auth required, email unchanged                |
| QA-BE-14 | Regression health/ready/serverInfo | Sprint 0 endpoints still pass                 |
| QA-BE-15 | Regression payment mock            | Existing payment mock GraphQL test still pass |

Recommended command:

```powershell
cd Backend
npm run lint
npm run test
npm run build
```

---

## 3. Frontend Test Checklist

| ID       | Area                            | Expected                                          |
| -------- | ------------------------------- | ------------------------------------------------- |
| QA-FE-01 | AuthProvider boot anonymous     | `me` unauthenticated -> anonymous                 |
| QA-FE-02 | AuthProvider boot authenticated | `me` success -> authenticated user                |
| QA-FE-03 | Login form                      | Validation + server error mapping                 |
| QA-FE-04 | Register form                   | Validation + duplicate email                      |
| QA-FE-05 | Forgot form                     | Safe success message                              |
| QA-FE-06 | Reset form                      | Missing token and success states                  |
| QA-FE-07 | Profile form                    | Read-only email, update name/bio                  |
| QA-FE-08 | authRequired guard              | Anonymous -> `/login?next=`                       |
| QA-FE-09 | publicOnly guard                | Authenticated -> dashboard fallback               |
| QA-FE-10 | Responsive smoke                | Auth/Profile no overlap at 320px, tablet, desktop |
| QA-FE-11 | Regression dev health/home      | Sprint 0 routes still work                        |

Recommended command:

```powershell
cd Frontend
npm run lint
npm run test
npm run build
```

---

## 4. Manual Smoke Script

Run against local backend/frontend after implementation:

| Step | Action                           | Expected                                           |
| ---: | -------------------------------- | -------------------------------------------------- |
|    1 | Start backend                    | `/health` 200, `/ready` DB connected               |
|    2 | Start frontend                   | Home renders                                       |
|    3 | Open `/register`                 | Register form renders                              |
|    4 | Register learner                 | Redirect authenticated fallback, user exists in DB |
|    5 | Logout                           | Cookies cleared, protected route redirects login   |
|    6 | Login with wrong password        | Generic credential error                           |
|    7 | Login with correct password      | Authenticated                                      |
|    8 | Open `/profile`                  | Current profile data displayed                     |
|    9 | Update name/bio                  | Save success and data persists after refresh       |
|   10 | Forgot password                  | Safe success message                               |
|   11 | Use dev/test reset token         | Reset password success                             |
|   12 | Login with old password          | Fails                                              |
|   13 | Login with new password          | Success                                            |
|   14 | Run existing `/dev/payment-demo` | No regression from Sprint 0 mock                   |

---

## 5. Security Checklist

| Check            | Must pass                                                     |
| ---------------- | ------------------------------------------------------------- |
| Password storage | DB stores hash only                                           |
| Token storage    | DB stores refresh/reset token hash only                       |
| API response     | No `password_hash`, token hash, raw reset token               |
| Logs             | No password, raw token, full MongoDB URI                      |
| Browser storage  | No JWT in localStorage/sessionStorage                         |
| Cookies          | Auth cookies HttpOnly; secure true outside local              |
| Forgot password  | Same response for existing/non-existing email                 |
| Locked account   | Cannot login or use protected operation                       |
| Reset token      | One-time, expires, revokes refresh tokens                     |
| CSRF             | If enabled, mutations with cookie auth require `X-CSRF-Token` |

---

## 6. DevOps/Env Checklist

| Item                    | Required                                                      |
| ----------------------- | ------------------------------------------------------------- |
| Backend `.env.example`  | Contains auth/session/admin seed placeholders, no real secret |
| Frontend `.env.example` | No secret, GraphQL URL public only                            |
| MongoDB Atlas           | Dev database configured, IP access correct                    |
| Admin seed              | `npm run seed:admin` documented and idempotent                |
| CI                      | Backend lint/test/build, Frontend lint/test/build             |
| Node version            | Compatible with existing `engines >=20`                       |
| Secret length           | JWT/CSRF/reset secrets min 16 chars or stronger               |
| Production toggle       | Introspection/secure cookies/rate limits environment-aware    |

---

## 7. Evidence To Save In Sprint Report

| Evidence              | Where to record                              |
| --------------------- | -------------------------------------------- |
| Backend test summary  | `Sprint Report.md`                           |
| Frontend test summary | `Sprint Report.md`                           |
| Manual smoke result   | `Sprint Report.md`                           |
| Known deferred items  | `Sprint Report.md`                           |
| Any BA/API deviation  | `Sprint Report.md` with reason and follow-up |
| Security notes        | `Sprint Report.md`                           |

---

## 8. Execution Evidence

| Evidence        | Result                                                                           |
| --------------- | -------------------------------------------------------------------------------- |
| Backend format  | Passed: `cd Backend && npm run format:check`                                     |
| Backend lint    | Passed: `cd Backend && npm run lint`                                             |
| Backend test    | Passed: `4 files / 21 tests`                                                     |
| Backend build   | Passed: `cd Backend && npm run build`                                            |
| Frontend format | Passed: `cd Frontend && npm run format:check`                                    |
| Frontend lint   | Passed: `cd Frontend && npm run lint`                                            |
| Frontend test   | Passed: `7 files / 15 tests`                                                     |
| Frontend build  | Passed, with non-blocking Vite chunk-size warning                                |
| Manual smoke    | Passed against `http://localhost:4000` and `http://127.0.0.1:5173`               |
| Security review | Passed baseline; CSRF remains staged by env and documented as deferred hardening |

Manual smoke covered:

- `/health`, `/ready`, frontend home/register/profile routes.
- `serverInfo`.
- `register` with auth cookies.
- `me`.
- `updateMyProfile`.
- `logout`.
- wrong-password login.
- valid login.
- `forgotPassword` safe response for existing and missing email.
- invalid reset-token error path.
- payment demo regression via `createPaymentSession` and `confirmPaymentSession`.

Successful reset using a real reset token is covered by backend integration tests because the mock
email outbox is in-process test memory and intentionally has no public endpoint in the running dev
server.

---

## 9. Exit Criteria

Sprint 1 can close only when:

- [x] No failing lint/test/build in Backend.
- [x] No failing lint/test/build in Frontend.
- [x] Manual smoke Auth/Profile passes.
- [x] Sprint 0 foundation regression passes.
- [x] Security checklist has no critical open item.
- [x] Any deferred item is documented with reason, impact and next sprint recommendation.
