# 04 - QA, DevOps & Execution Checklist

> **Mục đích:** Xác định các việc QA, DevOps và vận hành cần làm trong Sprint 0 để bảo đảm project foundation có thể chạy, kiểm thử và mở rộng.

---

## 1. QA Goal

QA trong Sprint 0 không kiểm thử business flow. QA cần xác nhận nền kỹ thuật:

- Backend start được.
- Frontend start được.
- Env validation hoạt động.
- API health/ready hoạt động.
- GraphQL bootstrap hoạt động.
- CI skeleton chạy được.
- README local setup đủ rõ.

---

## 2. QA Smoke Test Checklist

| Test ID | Test | Expected | Owner |
|---|---|---|---|
| QA-00-01 | Start backend local | Backend boot không lỗi | Backend/QA |
| QA-00-02 | Start frontend local | Frontend render app shell | Frontend/QA |
| QA-00-03 | Call `GET /health` | 200, `status=ok`, có `requestId` | QA |
| QA-00-04 | Call `GET /ready` with DB connected | 200, database ready | QA |
| QA-00-05 | Call `GET /ready` with DB disconnected | 503 hoặc not-ready an toàn | QA |
| QA-00-06 | Call GraphQL `serverInfo` | GraphQL JSON response | QA |
| QA-00-07 | Missing required env | App fail fast, message không leak secret | QA/Backend |
| QA-00-08 | Frontend GraphQL URL config | Frontend gọi đúng backend URL | QA/Frontend |
| QA-00-09 | Run backend test | Pass | Backend |
| QA-00-10 | Run frontend test | Pass | Frontend |
| QA-00-11 | Run build | Backend/frontend build pass | Dev/QA |

---

## 3. DevOps Goal

DevOps trong Sprint 0 cần tạo nền cho local/dev workflow:

- `.env.example` rõ.
- Không commit secret thật.
- CI skeleton có install/lint/test/build.
- Local run guide có đủ bước.
- Health/ready endpoint phù hợp triển khai sau này.
- Log baseline không leak password/token/URI.

---

## 4. DevOps Tasks

| Task ID | Task | Output | Acceptance Criteria |
|---|---|---|---|
| OPS-00-01 | Tạo backend `.env.example` | `Backend/.env.example` | Đủ biến tối thiểu, không có secret thật |
| OPS-00-02 | Tạo frontend `.env.example` | `Frontend/.env.example` | Chỉ có biến public `VITE_*` |
| OPS-00-03 | Tạo CI skeleton | workflow hoặc CI config | Có install/lint/test/build |
| OPS-00-04 | Tạo local run guide | Backend/Frontend README | Dev mới chạy được local |
| OPS-00-05 | Tạo logging baseline | logger config | Có level, requestId, không log secret |
| OPS-00-06 | Tạo health/ready conventions | Endpoint docs/README | Dùng được cho deployment sau |
| OPS-00-07 | Tạo git/PR convention note | README hoặc Plans | Team biết branch/PR naming |

---

## 5. CI Skeleton Baseline

Pipeline tối thiểu:

| Stage | Backend | Frontend |
|---|---|---|
| Install | Cài dependency bằng lockfile | Cài dependency bằng lockfile |
| Lint | Run lint | Run lint |
| Test | Run unit/smoke test | Run unit/component smoke |
| Build | Build backend | Build frontend |

Chưa cần deploy thật trong Sprint 0.

CI skeleton đã được triển khai tại:

```text
../../.github/workflows/ci.yml
```

Workflow hiện có 2 job:

| Job | Các bước |
|---|---|
| Backend | `npm ci`, `format:check`, `lint`, `test`, `build`, `npm audit` |
| Frontend | `npm ci`, `format:check`, `lint`, `test`, `build`, `npm audit` |

---

## 6. Local Setup Checklist

Backend README cần có:

- [x] Node.js version.
- [x] Package manager.
- [x] Cách tạo `.env`.
- [x] Cách cấu hình MongoDB Atlas hoặc MongoDB local.
- [x] Cách chạy backend dev.
- [x] Cách gọi `/health`, `/ready`, `/graphql`.
- [x] Cách chạy test/build/lint.

Frontend README cần có:

- [x] Node.js version.
- [x] Package manager.
- [x] Cách tạo `.env`.
- [x] Cách chạy frontend dev.
- [x] Cách đổi GraphQL URL.
- [x] Cách chạy test/build/lint.

---

## 6.1. Git & PR Convention

| Hạng mục | Quy ước Sprint 0 |
|---|---|
| Branch feature | `feature/<module>-<short-name>` |
| Branch fix | `fix/<short-name>` |
| PR title | `feat(module): short description` hoặc `fix(module): short description` |
| Required local check | Backend/frontend `format:check`, `lint`, `test`, `build`, `npm audit` |
| Review focus | Contract, env safety, test coverage, no secret in code |
| Secret rule | Không commit `.env`, token, password, MongoDB URI thật |

---

## 7. Suggested Execution By Day

| Ngày | Trọng tâm | Output |
|---|---|---|
| Day 1 | Chốt stack và init project | Backend/Frontend packages, package manager, README draft |
| Day 2 | Backend foundation | Express server, env validation, requestId, error base |
| Day 3 | DB + GraphQL | Mongo connection, health/ready, GraphQL bootstrap |
| Day 4 | Frontend foundation | React shell, router, providers, Apollo config, tokens |
| Day 5 | QA/CI/docs | Smoke tests, CI skeleton, README hoàn thiện, demo |

---

## 8. Demo Script

Cuối Sprint 0 demo:

1. Mở `Backend/README.md`, chạy backend local.
2. Gọi `/health`, thấy `status=ok`.
3. Gọi `/ready`, thấy database check.
4. Gọi `/graphql` với `serverInfo`.
5. Mở `Frontend/README.md`, chạy frontend local.
6. Mở frontend app shell.
7. Kiểm tra frontend gọi đúng GraphQL URL hoặc dev smoke page.
8. Chạy lint/test/build cho backend/frontend.
9. Mở CI skeleton.
10. Kiểm tra `.env.example` không có secret thật.

---

## 9. Sprint 0 Exit Criteria

- [x] Backend package chạy local.
- [x] Frontend package chạy local.
- [x] MongoDB dev Atlas kết nối được.
- [x] `/health`, `/ready`, `/graphql` pass smoke.
- [x] `.env.example` backend/frontend đầy đủ.
- [x] CI skeleton có install/lint/test/build/audit.
- [x] Backend README và Frontend README có local setup.
- [x] RequestId và error baseline hoạt động.
- [x] Frontend router/providers/Apollo skeleton hoạt động.
- [x] Không có business feature thật ngoài scope; mock paid-course checkout chỉ là contract/dev demo theo BA update.
- [x] Sprint 1 blockers được ghi lại ở các README/skeleton module liên quan.

---

## 9.1. Implementation Status Checklist

| ID | Công việc | Trạng thái | Evidence |
|---|---|---|---|
| QA-00-01 | Start backend local | Done | `npm run dev`, `/ready` connected |
| QA-00-02 | Start frontend local | Done | Vite app shell ở `http://127.0.0.1:5173/` |
| QA-00-03 | Call `GET /health` | Done | Backend integration test |
| QA-00-04 | Call `GET /ready` with DB connected | Done | Atlas smoke check |
| QA-00-05 | Call `GET /ready` with DB disconnected | Done | Backend integration test |
| QA-00-06 | Call GraphQL `serverInfo` | Done | Backend integration test |
| QA-00-07 | Missing required env | Done | Backend unit test `parseEnv` |
| QA-00-08 | Frontend GraphQL URL config | Done | Frontend unit test `graphqlConfig` |
| QA-00-09 | Run backend test | Done | `npm run test` |
| QA-00-10 | Run frontend test | Done | `npm run test` |
| QA-00-11 | Run build | Done | Backend/frontend `npm run build` |
| OPS-00-01 | Backend `.env.example` | Done | `Backend/.env.example` |
| OPS-00-02 | Frontend `.env.example` | Done | `Frontend/.env.example` |
| OPS-00-03 | CI skeleton | Done | `.github/workflows/ci.yml` |
| OPS-00-04 | Local run guide | Done | Backend/Frontend README |
| OPS-00-05 | Logging baseline | Done | Pino logger with redaction |
| OPS-00-06 | Health/ready conventions | Done | `/health`, `/ready` |
| OPS-00-07 | Git/PR convention note | Done | Section 6.1 in this file |

---

## 10. Risks & Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| Chưa chốt package manager | CI và lockfile lệch | Chốt ngay Day 1 |
| Không có MongoDB local | `/ready` và integration smoke fail | Dùng container hoặc Mongo local |
| CI chưa có remote repo | Không chạy được trên platform | Vẫn tạo skeleton, chạy scripts local |
| Env validation quá lỏng | Lỗi dev/staging về sau | Validate bắt buộc từ Sprint 0 |
| Frontend/backend CORS lỗi | Sprint 1 auth bị chậm | Test credentials/CORS ngay Sprint 0 |

---

## 11. Kết Luận

Sprint 0 pass khi nền kỹ thuật có thể chạy, test và kiểm tra được. Đây là điều kiện để team bước vào Sprint 1 với auth/session/profile mà không bị phân tâm bởi setup rời rạc.
