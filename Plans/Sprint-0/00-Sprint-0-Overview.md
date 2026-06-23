# 00 - Sprint 0 Overview

> **Sprint:** Sprint 0 - Setup & Architecture Foundation  
> **Mục tiêu:** Dựng nền kỹ thuật tối thiểu để dự án bắt đầu code theo contract-first và vertical slice.  
> **Milestone:** `M0 - BA/SA baseline`, chuẩn bị cho `M1 - Auth/Profile`.  
> **Thời lượng đề xuất:** 1 tuần.

---

## 1. Sprint Goal

| Mục tiêu | Mô tả |
|---|---|
| Project foundation | Tạo cấu trúc `Backend/` và `Frontend/`, package scripts, README local setup |
| Technical baseline | Backend chạy được, frontend chạy được, MongoDB kết nối được, GraphQL boot được |
| Development workflow | Lint, format, test runner, CI skeleton, branch/PR convention |
| Sprint 1 readiness | Auth/Profile có thể bắt đầu ngay sau Sprint 0 |

Cuối Sprint 0 phải demo được:

1. Backend local chạy được.
2. Frontend local chạy được.
3. `GET /health` trả `ok`.
4. `GET /ready` phản ánh trạng thái MongoDB.
5. `POST /graphql` nhận query bootstrap.
6. CI skeleton chạy lint/test/build cơ bản.

---

## 2. Scope In

| Nhóm | Công việc |
|---|---|
| Backend | Express/GraphQL app bootstrap, config/env validation, MongoDB connection, requestId, error base |
| Frontend | React/Vite shell, router base, provider skeleton, Apollo Client config, design token baseline |
| Database | Local MongoDB strategy, DB connection config, migration/seed convention |
| API | Health/ready endpoint, GraphQL endpoint bootstrap, error envelope baseline |
| QA | Smoke test backend/frontend, env validation test, GraphQL smoke |
| DevOps | `.env.example`, CI skeleton, local run guide, logging baseline |

---

## 3. Scope Out

Không làm trong Sprint 0:

- Auth/register/login thật.
- Course, lesson, enrollment, progress, message, ticket, admin feature.
- Upload file thật.
- Full Mongoose schema cho 13 collections.
- Production/staging deployment thật.
- Payment, quiz, review, realtime, moderation queue.
- UI hoàn chỉnh theo design system.

---

## 4. Technical Decisions Baseline

| Nhóm | Quyết định đề xuất | Lý do |
|---|---|---|
| Language | TypeScript cho Backend và Frontend | Giảm lỗi contract, dễ maintain khi GraphQL lớn |
| Backend runtime | Node.js LTS | Ổn định cho production |
| Backend framework | Express + GraphQL server | Khớp BA architecture, dễ kiểm soát middleware |
| Database | MongoDB + Mongoose | Khớp data model hiện có |
| Frontend | React + Vite + TypeScript | Nhanh, hiện đại, phù hợp SPA |
| GraphQL client | Apollo Client | Khớp frontend spec |
| Test | Vitest hoặc Jest, chốt trong Sprint 0 | Cần một test runner thống nhất |
| E2E future | Playwright | Để Sprint 7/8 mở rộng smoke/e2e |
| Styling | CSS variables/design tokens baseline | Chưa khóa vào framework UI nặng |
| Upload provider | Local/mock abstraction | Sprint 0 chỉ dựng service boundary |
| Email provider | Mock/log provider | Chuẩn bị cho forgot password ở Sprint 1 |

---

## 5. Expected Repository Structure

```text
BA microlearning-app/
├── BA-Documents/
├── Plans/
│   └── Sprint-0/
├── Backend/
│   ├── src/
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── README.md
└── Frontend/
    ├── src/
    ├── tests/
    ├── .env.example
    ├── package.json
    └── README.md
```

---

## 6. Definition Of Ready Cho Sprint 0

- [ ] Team đồng ý Sprint 0 chỉ làm nền kỹ thuật.
- [ ] Chốt package manager: npm/pnpm/yarn.
- [ ] Chốt TypeScript hay JavaScript.
- [ ] Chốt GraphQL server library.
- [ ] Chốt test runner.
- [ ] Có MongoDB local hoặc container.
- [ ] Có quy ước branch/PR tối thiểu.

---

## 7. Definition Of Done Cho Sprint 0

- [ ] Backend boot local.
- [ ] Frontend boot local.
- [ ] Backend có `.env.example` và env validation.
- [ ] Frontend có `.env.example`.
- [ ] MongoDB connection module chạy được.
- [ ] `/health`, `/ready`, `/graphql` hoạt động.
- [ ] Error response có `code` và `requestId`.
- [ ] Frontend có router/providers/Apollo skeleton.
- [ ] Lint/test/build script có sẵn.
- [ ] CI skeleton có sẵn.
- [ ] README local setup có trong `Backend/` và `Frontend/`.
- [ ] Không có business feature ngoài scope.

---

## 8. Sprint 0 Output

| Output | Người dùng |
|---|---|
| Backend skeleton | Backend dev, QA, DevOps |
| Frontend skeleton | Frontend dev, QA |
| Env/config baseline | Backend, Frontend, DevOps |
| Health/ready/GraphQL bootstrap | Backend, QA, DevOps |
| CI skeleton | Tech Lead, DevOps |
| README local setup | Toàn team |

---

## 9. Kết Luận

Sprint 0 là sprint tạo đường ray kỹ thuật. Làm tốt Sprint 0 sẽ giúp Sprint 1 triển khai Auth/Profile nhanh hơn, ít lỗi cấu hình hơn và giảm nguy cơ phải refactor nền trong các sprint sau.
