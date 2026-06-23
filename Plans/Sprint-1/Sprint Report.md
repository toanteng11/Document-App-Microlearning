# Sprint 1 Report

> **Sprint:** Sprint 1 - Auth, Session & Profile  
> **Trạng thái hiện tại:** Backend và Frontend Sprint 1 completed  
> **Mục đích file:** Ghi lại những gì đã làm, chưa làm, lý do, biện pháp và evidence khi kết thúc Sprint 1.

---

## 1. Sprint Goal

| Goal | Result | Note |
|---|---|---|
| Register/login/logout | Done backend | GraphQL + integration tests |
| Refresh token/session | Done backend | Refresh rotation + logout tests |
| Forgot/reset/change password | Done backend | Safe forgot + one-time reset tests |
| Profile view/update | Done backend | `me`, `getMyProfile`, `updateMyProfile` |
| AuthProvider + route guards | Done frontend | AuthProvider real, publicOnly/authRequired/roleRequired |
| Backend/frontend tests | Done | Backend 15 tests pass, Frontend 15 tests pass |
| Security checklist | Done baseline | HttpOnly cookie flow, no JWT storage in frontend |

---

## 2. Completed Work

| ID | Work | Evidence |
|---|---|---|
| BE-01-01..18 | Backend Auth/Profile implementation | `Backend/src/models/*`, `Backend/src/modules/auth/*`, `Backend/src/modules/users/profile.service.ts`, backend tests |
| DB/API-01-01..05 | Sprint 1 database/API backend contract | GraphQL schema/resolvers and Mongoose indexes implemented |
| OPS-01-01..02 | Backend env and README setup | `Backend/.env.example`, `Backend/README.md` |
| FE-01-01..14 | Frontend Auth/Profile implementation | AuthProvider, guards, routes `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile`, frontend tests |

---

## 3. Incomplete / Deferred Work

| Item | Reason | Impact | Mitigation / Next Sprint |
|---|---|---|---|
| Avatar upload full flow | Optional stretch if upload REST not ready | Profile avatar may only support `avatar_url` baseline | Move to upload/media sprint or implement after Auth/Profile stable |
| Admin user management UI | Out of Sprint 1 scope | Admin cannot manage users yet | Planned for Admin sprint |
| Full CSRF enforcement | Depends backend rollout decision | Cookie mutation may need staged enforcement | Record env state and add security task if deferred |

---

## 4. Test Evidence

| Area | Command / Evidence | Result |
|---|---|---|
| Backend format | `cd Backend && npm run format:check` | Passed |
| Backend lint | `cd Backend && npm run lint` | Passed |
| Backend test | `cd Backend && npm run test` | Passed: 4 files / 15 tests |
| Backend build | `cd Backend && npm run build` | Passed |
| Frontend format | `cd Frontend && npm run format:check` | Passed |
| Frontend lint | `cd Frontend && npm run lint` | Passed |
| Frontend test | `cd Frontend && npm run test` | Passed: 7 files / 15 tests |
| Frontend build | `cd Frontend && npm run build` | Passed with Vite chunk-size warning |
| Manual smoke | Auth/Profile smoke script | Pending |

---

## 5. Known Issues

| Issue | Severity | Owner | Follow-up |
|---|---|---|---|
|  |  |  |  |

---

## 6. BA/API Deviations

| Deviation | Reason | Approved? | Follow-up |
|---|---|---|---|
|  |  |  |  |

Rules:

- Any operation rename must be reflected in BA before code is considered stable.
- `forgotPassword` remains the official reset-request operation unless BA changes.
- Avatar upload can be deferred without breaking Sprint 1 if profile baseline works.

---

## 7. Security Notes

| Check | Result | Note |
|---|---|---|
| Password hash only | Passed backend | `password_hash` select false |
| Refresh/reset token hash only | Passed backend | DB stores token hash only |
| No JWT localStorage/sessionStorage | Passed baseline | Frontend ignores `accessToken` storage and uses cookies/Apollo credentials |
| Forgot password safe response | Passed backend | Same safe success response |
| Locked account behavior | Passed backend | `FORBIDDEN` + `domainCode=ACCOUNT_LOCKED` |
| No secret/token/password in logs | Passed backend | Seed/logs do not print password/raw token |

---

## 8. Recommendation For Sprint 2

Sprint 2 should start only after Auth/Profile is stable. Recommended next scope after Sprint 1:

1. Catalog public browsing and course detail foundation.
2. Instructor course draft creation if backend auth/role guard is stable.
3. Or Admin user list if team wants to harden RBAC before course authoring.
