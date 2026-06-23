# 05 - Sprint 1 Task Board

> **Mục đích:** Task board chi tiết cho Sprint 1, có thể đưa vào Jira/GitHub Projects/Notion để code theo từng owner.
> **Trạng thái ban đầu:** Ready for Sprint 1 planning, chưa đánh dấu Done cho đến khi có code/evidence.

---

## 1. Status Legend

| Status        | Ý nghĩa                              |
| ------------- | ------------------------------------ |
| `Ready`       | Đủ thông tin để bắt đầu code         |
| `In Progress` | Đang code/test                       |
| `Blocked`     | Thiếu quyết định hoặc dependency     |
| `Done`        | Đã code/test/evidence pass           |
| `Deferred`    | Chủ động chuyển sprint sau, có lý do |

---

## 2. Backend Tasks

| ID       | Task                                   | Priority | Dependency                   | Status | Acceptance Criteria                                       |
| -------- | -------------------------------------- | -------- | ---------------------------- | ------ | --------------------------------------------------------- |
| BE-01-01 | Add Sprint 1 auth env validation       | High     | Sprint 0 env                 | Done   | `env.ts` validates token TTL, bcrypt cost, admin seed env |
| BE-01-02 | Add auth dependencies                  | High     | BE-01-01                     | Done   | Password hash + JWT library installed, build pass         |
| BE-01-03 | Implement `User` model                 | High     | BE-01-02                     | Done   | Fields/indexes/select false match BA                      |
| BE-01-04 | Implement `RefreshToken` model         | High     | BE-01-02                     | Done   | Hash only, expiry/revoked indexes                         |
| BE-01-05 | Implement `PasswordResetToken` model   | High     | BE-01-02                     | Done   | Hash only, expiry/used indexes                            |
| BE-01-06 | Implement PasswordService              | High     | BE-01-02                     | Done   | Hash/verify/policy tests pass                             |
| BE-01-07 | Implement TokenService                 | High     | BE-01-04                     | Done   | Issue/verify/hash/revoke works                            |
| BE-01-08 | Implement AuthService register/login   | High     | BE-01-03, BE-01-06, BE-01-07 | Done   | Register/login integration tests pass                     |
| BE-01-09 | Implement logout/refresh token         | High     | BE-01-07, BE-01-08           | Done   | Revoke/refresh cookies work                               |
| BE-01-10 | Implement forgot/reset password        | High     | BE-01-05, BE-01-06, BE-01-07 | Done   | Safe forgot, one-time reset, revoke sessions              |
| BE-01-11 | Implement change password              | Medium   | BE-01-06, BE-01-07           | Done   | Current password verified, sessions revoked/cleared       |
| BE-01-12 | Update GraphQL context auth parsing    | High     | BE-01-07                     | Done   | `context.user` set from cookie/Bearer                     |
| BE-01-13 | Implement auth guards                  | High     | BE-01-12                     | Done   | Missing/inactive/wrong role errors consistent             |
| BE-01-14 | Add Auth/Profile schema/resolvers      | High     | BE-01-08..13                 | Done   | 10 operations exist and call services                     |
| BE-01-15 | Implement ProfileService               | High     | BE-01-03, BE-01-13           | Done   | `getMyProfile`, `updateMyProfile` pass tests              |
| BE-01-16 | Implement admin seed                   | Medium   | BE-01-03, BE-01-06           | Done   | Idempotent seed, no password log                          |
| BE-01-17 | Backend auth/profile integration tests | High     | BE-01-14, BE-01-15           | Done   | Positive/negative tests cover BA cases                    |
| BE-01-18 | Regression tests Sprint 0/payment mock | Medium   | BE-01-17                     | Done   | Existing health/ready/serverInfo/payment tests pass       |

---

## 3. Frontend Tasks

| ID       | Task                                               | Priority | Dependency            | Status | Acceptance Criteria                                                      |
| -------- | -------------------------------------------------- | -------- | --------------------- | ------ | ------------------------------------------------------------------------ |
| FE-01-01 | Create User fragment and Auth/Profile GraphQL docs | High     | API contract          | Done   | Operation names match BA                                                 |
| FE-01-02 | Expand auth context types                          | High     | FE-01-01              | Done   | User/status/actions typed                                                |
| FE-01-03 | Implement real AuthProvider boot `me`              | High     | FE-01-01, BE auth API | Done   | loading/authenticated/anonymous works                                    |
| FE-01-04 | Implement login/register/logout actions            | High     | FE-01-03              | Done   | Mutations update auth state                                              |
| FE-01-05 | Implement route guards                             | High     | FE-01-03              | Done   | publicOnly/authRequired/roleRequired baseline                            |
| FE-01-06 | Add auth routes to router                          | High     | FE-01-05              | Done   | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/profile` |
| FE-01-07 | Build Login page                                   | High     | FE-01-04              | Done   | Validation, loading, credential/locked errors                            |
| FE-01-08 | Build Register page                                | High     | FE-01-04              | Done   | Validation, duplicate email mapping                                      |
| FE-01-09 | Build Forgot Password page                         | Medium   | FE-01-01              | Done   | Safe success message                                                     |
| FE-01-10 | Build Reset Password page                          | Medium   | FE-01-01              | Done   | Token from query, success/error states                                   |
| FE-01-11 | Build Profile page/form                            | High     | FE-01-01, FE-01-05    | Done   | Read-only email, update name/bio                                         |
| FE-01-12 | Update error mapping                               | High     | FE-01-07..11          | Done   | Field errors and auth redirect consistent                                |
| FE-01-13 | Add component/unit tests                           | High     | FE-01-07..12          | Done   | Auth/Profile test suite pass                                             |
| FE-01-14 | Regression test existing routes                    | Medium   | FE-01-13              | Done   | Home/dev health/payment demo not broken                                  |

---

## 4. Database & API Tasks

| ID        | Task                                       | Priority | Dependency | Status | Acceptance Criteria                        |
| --------- | ------------------------------------------ | -------- | ---------- | ------ | ------------------------------------------ |
| DB-01-01  | Define users indexes                       | High     | BE-01-03   | Done   | Unique email and query indexes exist       |
| DB-01-02  | Define refresh token indexes               | High     | BE-01-04   | Done   | Unique hash, user/revoked, TTL             |
| DB-01-03  | Define reset token indexes                 | High     | BE-01-05   | Done   | Unique hash, user/used, TTL                |
| API-01-01 | Add AuthPayload/RefreshTokenPayload schema | High     | BE-01-14   | Done   | Schema builds                              |
| API-01-02 | Add Auth mutations                         | High     | BE-01-14   | Done   | 7 auth mutations callable                  |
| API-01-03 | Add Profile query/mutation                 | High     | BE-01-15   | Done   | 3 profile/current user operations callable |
| API-01-04 | Verify error envelope                      | High     | BE-01-17   | Done   | `extensions.code`, field/requestId present |
| API-01-05 | Verify cookie behavior                     | High     | BE-01-17   | Done   | Set/clear cookie tests pass                |

---

## 5. QA Tasks

| ID       | Task                              | Priority | Dependency     | Status | Acceptance Criteria                                 |
| -------- | --------------------------------- | -------- | -------------- | ------ | --------------------------------------------------- |
| QA-01-01 | Prepare auth/profile fixtures     | High     | BE models      | Done   | admin, learner, locked user ready                   |
| QA-01-02 | Write backend auth test matrix    | High     | BE-01-17       | Done   | `TC-AUTH-01..10` mapped                             |
| QA-01-03 | Write backend profile test matrix | High     | BE-01-15       | Done   | `TC-PROFILE-01..03` mapped                          |
| QA-01-04 | Write frontend auth form tests    | High     | FE-01-07..10   | Done   | Validation/error tests pass                         |
| QA-01-05 | Write frontend profile tests      | Medium   | FE-01-11       | Done   | Profile states pass                                 |
| QA-01-06 | Manual smoke Auth/Profile         | High     | BE/FE complete | Done   | Smoke pass against local backend/frontend           |
| QA-01-07 | Security review checklist         | High     | BE/FE complete | Done   | No critical finding; CSRF hardening staged/deferred |
| QA-01-08 | Regression Sprint 0               | Medium   | BE/FE complete | Done   | Existing backend/frontend tests pass                |

---

## 6. DevOps Tasks

| ID        | Task                             | Priority | Dependency   | Status | Acceptance Criteria                   |
| --------- | -------------------------------- | -------- | ------------ | ------ | ------------------------------------- |
| OPS-01-01 | Update Backend `.env.example`    | High     | BE-01-01     | Done   | No real secret, auth env documented   |
| OPS-01-02 | Update README local auth setup   | Medium   | BE/FE env    | Done   | Dev can seed admin and run auth flow  |
| OPS-01-03 | Validate CI still runs both apps | High     | Tests added  | Done   | Backend/frontend lint/test/build pass |
| OPS-01-04 | Secret/logging check             | High     | BE complete  | Done   | No password/token secret in logs      |
| OPS-01-05 | Document deferred items          | Medium   | Sprint close | Done   | Sprint Report updated                 |

---

## 7. Suggested Daily Build Order

| Day/Batch | Output                                            |
| --------- | ------------------------------------------------- |
| Batch 1   | Env, dependencies, models, password/token service |
| Batch 2   | Register/login/logout/refresh + backend tests     |
| Batch 3   | Forgot/reset/change password + admin seed         |
| Batch 4   | Profile API + GraphQL context/guards cleanup      |
| Batch 5   | Frontend AuthProvider, routes, login/register     |
| Batch 6   | Forgot/reset/profile UI + tests                   |
| Batch 7   | Regression, smoke, Sprint Report                  |

---

## 8. Sprint 1 Final Negative Checks

| Check                                                      | Status | Evidence                                          |
| ---------------------------------------------------------- | ------ | ------------------------------------------------- |
| Auth screens calling mock data while backend API is ready  | Passed | AuthProvider uses GraphQL operations              |
| Backend returning password/token fields                    | Passed | Contract tests verify no exposed hash fields      |
| JWT stored in browser localStorage/sessionStorage          | Passed | Code search and Apollo cookie flow verified       |
| Forgot password revealing email existence                  | Passed | Existing/missing email safe-response test         |
| Profile update allowing email/role/is_active changes       | Passed | GraphQL input contract rejects unsupported fields |
| Route guard redirect loop                                  | Passed | Route guard tests pass                            |
| Broken Sprint 0 health/ready/serverInfo/payment mock tests | Passed | Backend integration tests and manual smoke pass   |
