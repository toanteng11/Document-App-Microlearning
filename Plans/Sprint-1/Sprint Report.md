# Sprint 1 Report

> **Sprint:** Sprint 1 - Auth, Session & Profile  
> **Trạng thái hiện tại:** Sprint 1 completed and ready for Sprint 2 planning  
> **Mục đích file:** Ghi lại những gì đã làm, chưa làm, lý do, biện pháp và evidence khi kết thúc Sprint 1.

---

## 1. Sprint Goal

| Goal                         | Result        | Note                                                    |
| ---------------------------- | ------------- | ------------------------------------------------------- |
| Register/login/logout        | Done backend  | GraphQL + integration tests                             |
| Refresh token/session        | Done backend  | Refresh rotation + logout tests                         |
| Forgot/reset/change password | Done backend  | Safe forgot + one-time reset tests                      |
| Profile view/update          | Done backend  | `me`, `getMyProfile`, `updateMyProfile`                 |
| AuthProvider + route guards  | Done frontend | AuthProvider real, publicOnly/authRequired/roleRequired |
| Backend/frontend tests       | Done          | Backend 21 tests pass, Frontend 15 tests pass           |
| Security checklist           | Done baseline | HttpOnly cookie flow, no JWT storage in frontend        |

---

## 2. Completed Work

| ID               | Work                                   | Evidence                                                                                                              |
| ---------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| BE-01-01..18     | Backend Auth/Profile implementation    | `Backend/src/models/*`, `Backend/src/modules/auth/*`, `Backend/src/modules/users/profile.service.ts`, backend tests   |
| DB/API-01-01..05 | Sprint 1 database/API backend contract | GraphQL schema/resolvers, Mongoose indexes and contract tests implemented                                             |
| OPS-01-01..02    | Backend env and README setup           | `Backend/.env.example`, `Backend/README.md`                                                                           |
| FE-01-01..14     | Frontend Auth/Profile implementation   | AuthProvider, guards, routes `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`, frontend tests |
| QA-01-06..07     | Manual smoke and security review       | Local backend/frontend smoke pass; no critical security finding                                                       |
| OPS-01-03..05    | CI-style gate and sprint closure docs  | Backend/frontend quality gates pass; deferred items documented                                                        |

---

## 3. Incomplete / Deferred Work

| Item                     | Reason                                    | Impact                                                | Mitigation / Next Sprint                                           |
| ------------------------ | ----------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------ |
| Avatar upload full flow  | Optional stretch if upload REST not ready | Profile avatar may only support `avatar_url` baseline | Move to upload/media sprint or implement after Auth/Profile stable |
| Admin user management UI | Out of Sprint 1 scope                     | Admin cannot manage users yet                         | Planned for Admin sprint                                           |
| Full CSRF enforcement    | Depends backend rollout decision          | Cookie mutation may need staged enforcement           | Record env state and add security task if deferred                 |

---

## 4. Test Evidence

| Area            | Command / Evidence                            | Result                                                             |
| --------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| Backend format  | `cd Backend && npm run format:check`          | Passed                                                             |
| Backend lint    | `cd Backend && npm run lint`                  | Passed                                                             |
| Backend test    | `cd Backend && npm run test`                  | Passed: 4 files / 21 tests                                         |
| Backend build   | `cd Backend && npm run build`                 | Passed                                                             |
| Frontend format | `cd Frontend && npm run format:check`         | Passed                                                             |
| Frontend lint   | `cd Frontend && npm run lint`                 | Passed                                                             |
| Frontend test   | `cd Frontend && npm run test`                 | Passed: 7 files / 15 tests                                         |
| Frontend build  | `cd Frontend && npm run build`                | Passed with Vite chunk-size warning                                |
| Manual smoke    | Local Auth/Profile + payment regression smoke | Passed against `http://localhost:4000` and `http://127.0.0.1:5173` |

---

## 5. Known Issues

| Issue                                                | Severity | Owner    | Follow-up                                                                  |
| ---------------------------------------------------- | -------- | -------- | -------------------------------------------------------------------------- |
| Vite production bundle slightly above 500 kB warning | Low      | Frontend | Non-blocking for Sprint 1; consider route-level lazy loading in Sprint 2/3 |

---

## 6. BA/API Deviations

| Deviation                               | Reason                                                                       | Approved? | Follow-up                           |
| --------------------------------------- | ---------------------------------------------------------------------------- | --------- | ----------------------------------- |
| None for Sprint 1 Auth/Profile contract | Implementation uses `forgotPassword` and documented Sprint 1 operation names | Yes       | Keep BA/API docs as source of truth |

Rules:

- Any operation rename must be reflected in BA before code is considered stable.
- `forgotPassword` remains the official reset-request operation unless BA changes.
- Avatar upload can be deferred without breaking Sprint 1 if profile baseline works.

---

## 7. Security Notes

| Check                              | Result             | Note                                                                                      |
| ---------------------------------- | ------------------ | ----------------------------------------------------------------------------------------- |
| Password hash only                 | Passed backend     | `password_hash` select false                                                              |
| Refresh/reset token hash only      | Passed backend     | DB stores token hash only                                                                 |
| No JWT localStorage/sessionStorage | Passed baseline    | Frontend ignores `accessToken` storage and uses cookies/Apollo credentials                |
| Forgot password safe response      | Passed backend     | Same safe success response                                                                |
| Locked account behavior            | Passed backend     | `FORBIDDEN` + `domainCode=ACCOUNT_LOCKED`                                                 |
| No secret/token/password in logs   | Passed backend     | Seed/logs do not print password/raw token                                                 |
| CSRF enforcement                   | Deferred hardening | `CSRF_ENABLED=false` in local dev; backend guard is implemented and can be enabled by env |

---

## 8. Manual Smoke Evidence

| Check                                                 | Result |
| ----------------------------------------------------- | ------ |
| Backend `/health` and `/ready`                        | Passed |
| Frontend home/register/profile routes                 | Passed |
| GraphQL `serverInfo`                                  | Passed |
| Register learner and auth cookies                     | Passed |
| `me` with authenticated session                       | Passed |
| `updateMyProfile`                                     | Passed |
| Logout and protected query after logout               | Passed |
| Wrong password login                                  | Passed |
| Correct password login                                | Passed |
| `forgotPassword` safe response existing/missing email | Passed |
| Invalid reset token returns `BAD_USER_INPUT`          | Passed |
| Payment demo regression create/confirm session        | Passed |

---

## 9. Recommendation For Sprint 2

Sprint 2 should start only after Auth/Profile is stable. Recommended next scope after Sprint 1:

1. Catalog public browsing and course detail foundation.
2. Instructor course draft creation if backend auth/role guard is stable.
3. Or Admin user list if team wants to harden RBAC before course authoring.
