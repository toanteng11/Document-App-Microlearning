# 05 - Sprint 0 Task Board

> **Mục đích:** Tổng hợp task Sprint 0 thành bảng theo owner để dễ đưa vào Jira, GitHub Projects, Notion hoặc task board nội bộ.

---

## 1. Backend Tasks

| ID | Task | Priority | Owner | Status |
|---|---|---|---|---|
| BE-00-01 | Khởi tạo backend package, TypeScript, scripts | High | Backend | Todo |
| BE-00-02 | Tạo Express app và HTTP server | High | Backend | Todo |
| BE-00-03 | Tạo env validation và `.env.example` | High | Backend | Todo |
| BE-00-04 | Tạo MongoDB connection module | High | Backend | Todo |
| BE-00-05 | Tạo CORS/cookie config local | High | Backend | Todo |
| BE-00-06 | Tạo requestId middleware | Medium | Backend | Todo |
| BE-00-07 | Tạo error classes/error mapper | High | Backend | Todo |
| BE-00-08 | Tạo `GET /health` | High | Backend | Todo |
| BE-00-09 | Tạo `GET /ready` | High | Backend | Todo |
| BE-00-10 | Tạo GraphQL endpoint bootstrap | High | Backend | Todo |
| BE-00-11 | Tạo GraphQL context skeleton | Medium | Backend | Todo |
| BE-00-12 | Tạo module folder skeleton | Medium | Backend | Todo |
| BE-00-13 | Tạo service abstraction shell | Medium | Backend | Todo |
| BE-00-14 | Tạo migration/seed convention | Medium | Backend | Todo |
| BE-00-15 | Tạo Backend README local setup | High | Backend | Todo |

---

## 2. Frontend Tasks

| ID | Task | Priority | Owner | Status |
|---|---|---|---|---|
| FE-00-01 | Khởi tạo frontend package, React/Vite/TypeScript | High | Frontend | Todo |
| FE-00-02 | Tạo app shell | High | Frontend | Todo |
| FE-00-03 | Tạo router base | High | Frontend | Todo |
| FE-00-04 | Tạo layout skeleton | Medium | Frontend | Todo |
| FE-00-05 | Tạo providers skeleton | High | Frontend | Todo |
| FE-00-06 | Tạo Apollo Client config | High | Frontend | Todo |
| FE-00-07 | Tạo GraphQL error map skeleton | Medium | Frontend | Todo |
| FE-00-08 | Tạo frontend `.env.example` | High | Frontend | Todo |
| FE-00-09 | Tạo design token/global style baseline | Medium | Frontend | Todo |
| FE-00-10 | Tạo shared component placeholders | Low | Frontend | Todo |
| FE-00-11 | Tạo API connectivity smoke utility/page | Medium | Frontend | Todo |
| FE-00-12 | Tạo Frontend README local setup | High | Frontend | Todo |

---

## 3. Database, GraphQL & API Tasks

| ID | Task | Priority | Owner | Status |
|---|---|---|---|---|
| DB-00-01 | Chốt local MongoDB strategy | High | Backend/DevOps | Todo |
| DB-00-02 | Tạo model folder convention | Medium | Backend | Todo |
| DB-00-03 | Tạo migration/seed folder convention | Medium | Backend | Todo |
| DB-00-04 | Tạo test DB convention | Medium | Backend/QA | Todo |
| API-00-01 | Chốt `/health` response shape | High | Backend/QA | Todo |
| API-00-02 | Chốt `/ready` response shape | High | Backend/QA | Todo |
| API-00-03 | Chốt GraphQL `serverInfo` bootstrap | Medium | Backend/Frontend | Todo |
| API-00-04 | Chốt error envelope baseline | High | Backend/Frontend/QA | Todo |

---

## 4. QA Tasks

| ID | Task | Priority | Owner | Status |
|---|---|---|---|---|
| QA-00-01 | Smoke test backend start | High | QA | Todo |
| QA-00-02 | Smoke test frontend start | High | QA | Todo |
| QA-00-03 | Test `/health` | High | QA | Todo |
| QA-00-04 | Test `/ready` DB connected/disconnected | High | QA | Todo |
| QA-00-05 | Test GraphQL bootstrap query | High | QA | Todo |
| QA-00-06 | Test env validation missing required env | Medium | QA | Todo |
| QA-00-07 | Test frontend GraphQL URL config | Medium | QA | Todo |
| QA-00-08 | Verify no secret in `.env.example` | High | QA/DevOps | Todo |

---

## 5. DevOps Tasks

| ID | Task | Priority | Owner | Status |
|---|---|---|---|---|
| OPS-00-01 | Chốt package manager và lockfile | High | Tech Lead | Todo |
| OPS-00-02 | Tạo CI skeleton | High | DevOps | Todo |
| OPS-00-03 | Chốt branch/PR convention | Medium | Tech Lead | Todo |
| OPS-00-04 | Tạo local setup guide review | High | DevOps/QA | Todo |
| OPS-00-05 | Kiểm tra logging không leak secret | Medium | DevOps | Todo |
| OPS-00-06 | Chuẩn bị Sprint 1 env needs | Medium | DevOps/Backend | Todo |

---

## 6. Suggested Priority Order

1. Chốt package manager, TypeScript, GraphQL server, test runner.
2. Init Backend/Frontend packages.
3. Tạo env examples và config validation.
4. Tạo backend app, DB connection, health/ready.
5. Tạo GraphQL bootstrap.
6. Tạo frontend shell, router, providers, Apollo.
7. Tạo CI skeleton.
8. Chạy smoke test và hoàn thiện README.

---

## 7. Sprint 0 Carry-Over Rules

Task không nên carry-over sang Sprint 1 nếu thuộc các nhóm sau:

- Backend boot.
- Frontend boot.
- Env validation.
- MongoDB connection.
- Health/ready.
- GraphQL bootstrap.
- CI skeleton.

Nếu một task trong nhóm này chưa xong, Sprint 1 Auth/Profile sẽ có rủi ro cao và cần dừng lại để hoàn thiện nền.

---

## 8. Kết Luận

Task board này là bản có thể copy sang công cụ quản lý công việc. Khi bắt đầu triển khai thật, chỉ cần thêm estimate, assignee cụ thể và ngày hoàn thành.
