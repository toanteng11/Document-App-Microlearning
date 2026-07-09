# Plans - Microlearning App

> **Mục đích:** Chuyển bộ tài liệu BA trong `BA-Documents/` thành kế hoạch phát triển có thể dùng để code theo sprint.  
> **Vai trò thư mục:** `BA-Documents/` là source of truth về nghiệp vụ/kỹ thuật; `Plans/` là nơi lập kế hoạch thực thi, chia epic, task, sprint và checklist triển khai.

---

## 1. Cách Sử Dụng Thư Mục Plans

| File                             | Mục đích                                                                                                                      |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `00-Code-Planning-Overview.md`   | Bức tranh tổng quan kế hoạch code MVP, thứ tự module, milestone và luồng triển khai                                           |
| `01-Development-Methodology.md`  | Phương pháp code hiệu quả: contract-first, vertical slice, modular monolith, security-first, test strategy                    |
| `02-Pre-Sprint-Preparation.md`   | Những quyết định và chuẩn bị cần chốt trước khi phân tích từng sprint                                                         |
| `03-Epic-Backlog-Map.md`         | Map từ BA document sang Epic/Feature/Backlog để sau này tách task sprint                                                      |
| `04-Sprint-Planning-Template.md` | Mẫu chuẩn dùng cho từng sprint khi bắt đầu phân tích chi tiết                                                                 |
| `Sprint-0/`                      | Thư mục chi tiết Sprint 0: overview, backend, frontend, database/API, QA/DevOps và task board                                 |
| `Sprint-1/`                      | Thư mục chi tiết Sprint 1: Auth, Session, Profile, database/API contract, QA/DevOps và task board                             |
| `Sprint-2/`                      | Thư mục chi tiết Sprint 2: Course Catalog, Course Core, instructor draft/edit, database/API contract, QA/DevOps và task board |
| `Sprint-3/`                      | Thu muc chi tiet Sprint 3: Section/Lesson content tree, publish success, QA/DevOps va handoff Sprint 4                        |
| `Sprint-4/`                      | Thu muc chi tiet Sprint 4: Learner enrollment, payment demo, learning player, progress, database/API va task board            |
| `Sprint-5/`                      | Thu muc chi tiet Sprint 5: Messaging, support tickets, notifications, database/API, QA/DevOps va task board                  |
| `Sprint-6/`                      | Thu muc chi tiet Sprint 6: Admin dashboard, users, courses, audit logs, database/API, QA/DevOps va task board                |
| `Sprint-7/`                      | Thu muc chi tiet Sprint 7: Upload security, GraphQL/rate-limit/CSRF hardening, observability, cleanup jobs va task board    |
| `Sprint-8/`                      | Thu muc chi tiet Sprint 8: UAT, performance, production evidence, release smoke, rollback va Go/No-Go readiness             |

---

## 2. Nguyên Tắc Quản Lý Plans

| Nguyên tắc          | Cách áp dụng                                                                                                                                               |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BA là nguồn sự thật | Mọi sprint/task phải trỏ về tài liệu trong `BA-Documents/`                                                                                                 |
| MVP trước           | Mock paid-course checkout thuộc MVP khi BA đã mở scope; payment provider/ngân hàng thật, realtime, advanced quiz, review vẫn là future/P1-P2 nếu chưa chốt |
| Vertical slice      | Ưu tiên task tạo ra luồng chạy được từ UI -> API -> Service -> DB -> Test                                                                                  |
| Contract-first      | GraphQL schema, validation, error code, screen state phải rõ trước khi code sâu                                                                            |
| Production-aware    | Security, env, CI/CD, logging, backup không để tới cuối                                                                                                    |
| Evidence-driven     | Mỗi sprint cần output kiểm thử hoặc bằng chứng hoàn thành                                                                                                  |

---

## 3. Cấu Trúc Kế Hoạch Đề Xuất Tiếp Theo

Sau bộ tài liệu tổng quan này, nên tạo thêm từng file sprint:

```text
Plans/
├── README.md
├── 00-Code-Planning-Overview.md
├── 01-Development-Methodology.md
├── 02-Pre-Sprint-Preparation.md
├── 03-Epic-Backlog-Map.md
├── 04-Sprint-Planning-Template.md
├── Sprint-0/
│   ├── README.md
│   ├── 00-Sprint-0-Overview.md
│   ├── 01-Backend-Foundation-Plan.md
│   ├── 02-Frontend-Foundation-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   └── 05-Sprint-0-Task-Board.md
├── Sprint-1/
│   ├── README.md
│   ├── 00-Sprint-1-Overview.md
│   ├── 01-Backend-Auth-Profile-Plan.md
│   ├── 02-Frontend-Auth-Profile-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-1-Task-Board.md
│   └── Sprint Report.md
├── Sprint-2/
│   ├── README.md
│   ├── 00-Sprint-2-Overview.md
│   ├── 01-Backend-Course-Catalog-Authoring-Plan.md
│   ├── 02-Frontend-Catalog-Course-Studio-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-2-Task-Board.md
│   └── Sprint Report.md
├── Sprint-3/
│   ├── README.md
│   ├── 00-Sprint-3-Overview.md
│   ├── 01-Backend-Section-Lesson-Content-Plan.md
│   ├── 02-Frontend-Course-Studio-Content-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-3-Task-Board.md
│   ├── Sprint Report.md
│   └── Sprint-4-Handoff.md
├── Sprint-4/
│   ├── README.md
│   ├── 00-Sprint-4-Overview.md
│   ├── 01-Backend-Enrollment-Payment-Progress-Plan.md
│   ├── 02-Frontend-Learner-Learning-Payment-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-4-Task-Board.md
│   └── Sprint Report.md
├── Sprint-5/
│   ├── README.md
│   ├── 00-Sprint-5-Overview.md
│   ├── 01-Backend-Messaging-Support-Notifications-Plan.md
│   ├── 02-Frontend-Messaging-Support-Notifications-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-5-Task-Board.md
│   ├── 06-Sprint-5-Manual-Smoke-Guide.md
│   └── Sprint Report.md
├── Sprint-6/
│   ├── README.md
│   ├── 00-Sprint-6-Overview.md
│   ├── 01-Backend-Admin-Audit-Plan.md
│   ├── 02-Frontend-Admin-Audit-Plan.md
│   ├── 03-Database-GraphQL-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-6-Task-Board.md
│   ├── 06-Sprint-6-Manual-Smoke-Guide.md
│   └── Sprint Report.md
├── Sprint-7/
│   ├── README.md
│   ├── 00-Sprint-7-Overview.md
│   ├── 01-Backend-Upload-Security-Observability-Plan.md
│   ├── 02-Frontend-Upload-UX-Security-Plan.md
│   ├── 03-Database-GraphQL-REST-API-Plan.md
│   ├── 04-QA-DevOps-Execution-Checklist.md
│   ├── 05-Sprint-7-Task-Board.md
│   ├── 06-Sprint-7-Manual-Smoke-Guide.md
│   └── Sprint Report.md
└── Sprint-8/
```

Sprint 8 da duoc tach thanh ke hoach chi tiet theo BA hien tai, tap trung vao UAT, evidence pack, release smoke, rollback va Go/No-Go readiness.

---

## 4. Đọc Theo Vai Trò

| Vai trò            | Nên đọc                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product Owner / BA | `00-Code-Planning-Overview.md`, `03-Epic-Backlog-Map.md`                                                                                                                                      |
| Tech Lead          | Tất cả file trong `Plans/`                                                                                                                                                                    |
| Backend Developer  | `00-Code-Planning-Overview.md`, `01-Development-Methodology.md`, `03-Epic-Backlog-Map.md`, `Sprint-2/01-Backend-Course-Catalog-Authoring-Plan.md`, `Sprint-2/03-Database-GraphQL-API-Plan.md` |
| Frontend Developer | `00-Code-Planning-Overview.md`, `01-Development-Methodology.md`, `03-Epic-Backlog-Map.md`, `Sprint-2/02-Frontend-Catalog-Course-Studio-Plan.md`, `Sprint-2/03-Database-GraphQL-API-Plan.md`   |
| QA                 | `02-Pre-Sprint-Preparation.md`, `03-Epic-Backlog-Map.md`, `04-Sprint-Planning-Template.md`, `Sprint-2/04-QA-DevOps-Execution-Checklist.md`, `Sprint-2/05-Sprint-2-Task-Board.md`              |
| DevOps             | `02-Pre-Sprint-Preparation.md`, `Sprint-2/04-QA-DevOps-Execution-Checklist.md`, các tài liệu deployment trong `../BA-Documents/11-deployment-cloud-architecture/`                             |

---

## 5. Kết Luận

Thư mục `Plans/` là lớp chuyển đổi từ tài liệu BA sang hành động phát triển. Khi bắt đầu phân tích từng sprint, mỗi sprint phải có mục tiêu, phạm vi, BA references, task backend/frontend/database/API/test, rủi ro và exit criteria rõ ràng.
