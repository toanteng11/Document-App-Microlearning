# Sprint 0 - Setup & Architecture

> **Mục đích:** Tổ chức toàn bộ phân tích và kế hoạch triển khai Sprint 0 trong một thư mục riêng, giúp team chuẩn bị nền code trước khi bắt đầu Sprint 1 Auth/Profile.  
> **Trạng thái:** Ready for execution planning.  
> **Thời lượng đề xuất:** 1 tuần.

---

## 1. Tài Liệu Trong Sprint 0

| File | Mục đích |
|---|---|
| `00-Sprint-0-Overview.md` | Tổng quan mục tiêu, phạm vi, quyết định kỹ thuật và output cần có |
| `01-Backend-Foundation-Plan.md` | Phân tích backend cần làm: app boot, config, DB, GraphQL, middleware, logging |
| `02-Frontend-Foundation-Plan.md` | Phân tích frontend cần làm: React/Vite shell, router, providers, Apollo, design tokens |
| `03-Database-GraphQL-API-Plan.md` | Phân tích database, GraphQL bootstrap, health/ready endpoints và API contract nền |
| `04-QA-DevOps-Execution-Checklist.md` | Kế hoạch QA, CI/CD, env, local setup, demo script và exit criteria |
| `05-Sprint-0-Task-Board.md` | Bảng task tổng hợp cho Backend, Frontend, DB/API, QA và DevOps |
| `Sprint Report.md` | Báo cáo kết quả Sprint 0, phần đã xong, phần chưa làm vì thuộc Sprint 1, lý do và biện pháp |

---

## 2. Sprint 0 Dùng Để Làm Gì

Sprint 0 không tạo business feature thật. Sau BA update, mock paid-course checkout được thêm ở mức contract/dev demo để frontend-backend không lệch tài liệu; Sprint này vẫn chủ yếu tạo nền kỹ thuật để các sprint sau code nhanh và ít phải sửa lại:

- `Backend/` chạy được local.
- `Frontend/` chạy được local.
- MongoDB local/dev kết nối được.
- `GET /health`, `GET /ready`, `POST /graphql` hoạt động.
- `.env.example` rõ cho backend/frontend.
- Lint/test/build script có sẵn.
- CI skeleton có sẵn.
- Folder structure đúng với BA architecture.

---

## 3. BA References Chính

| Nhóm | Tài liệu nguồn |
|---|---|
| Roadmap | `../../BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| Backend | `../../BA-Documents/08-backend-implementation/Backend-Architecture.md`, `../../BA-Documents/08-backend-implementation/Backend-Module-Plan.md` |
| Frontend | `../../BA-Documents/09-frontend-implementation/Frontend-Architecture.md`, `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md` |
| API | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md` |
| Database | `../../BA-Documents/02-data-model/Collection-Schema-Design.md`, `../../BA-Documents/02-data-model/Database-Migration-Seed-Strategy.md` |
| Environment | `../../BA-Documents/07-production-readiness/Environment-Config-Matrix.md` |
| CI/CD | `../../BA-Documents/11-deployment-cloud-architecture/CI-CD-Pipeline.md` |

---

## 4. Cách Đọc Nhanh

| Vai trò | Nên đọc |
|---|---|
| Tech Lead | Tất cả file trong thư mục này |
| Backend Developer | `00-Sprint-0-Overview.md`, `01-Backend-Foundation-Plan.md`, `03-Database-GraphQL-API-Plan.md`, `05-Sprint-0-Task-Board.md` |
| Frontend Developer | `00-Sprint-0-Overview.md`, `02-Frontend-Foundation-Plan.md`, `05-Sprint-0-Task-Board.md` |
| QA | `04-QA-DevOps-Execution-Checklist.md`, `05-Sprint-0-Task-Board.md` |
| DevOps | `03-Database-GraphQL-API-Plan.md`, `04-QA-DevOps-Execution-Checklist.md` |

---

## 5. Kết Luận

Khi toàn bộ checklist Sprint 0 pass, dự án sẵn sàng bước sang Sprint 1 để triển khai Auth, Session và Profile mà không phải quay lại dựng nền kỹ thuật.
