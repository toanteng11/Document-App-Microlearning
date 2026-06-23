# 02 - Pre-Sprint Preparation

> **Mục đích:** Liệt kê những việc cần chuẩn bị và quyết định cần chốt trước khi phân tích chi tiết từng sprint.

---

## 1. Các Quyết Định Cần Chốt Trước Sprint 0

| Nhóm | Quyết định cần chốt | Khuyến nghị baseline |
|---|---|---|
| Runtime | Node.js version | Node.js LTS |
| Language | JavaScript hay TypeScript | TypeScript cho backend và frontend |
| Backend framework | Express + Apollo/Yoga hay framework khác | Express + GraphQL server đơn giản, dễ kiểm soát |
| Database ODM | Mongoose hay driver thuần | Mongoose theo tài liệu hiện có |
| Frontend | React setup | React + Vite + TypeScript |
| GraphQL client | Apollo/urql | Apollo Client theo tài liệu frontend |
| Form | React Hook Form/Zod/Yup/local | React Hook Form + schema validation nếu dùng TS |
| Test backend | Jest/Vitest | Vitest hoặc Jest, chốt một |
| Test frontend | Vitest + Testing Library | Vitest + React Testing Library |
| E2E | Playwright/Cypress | Playwright |
| Styling | CSS variables/Tailwind-compatible | CSS variables trước, Tailwind nếu muốn tăng tốc |
| Upload provider | Local mock/S3/Cloudinary | Local/mock Sprint 0, abstraction để đổi provider |
| Email provider | Mock/SMTP/provider thật | Mock Sprint 0, provider thật sau |
| CI/CD | GitHub Actions/GitLab CI | Chốt theo nơi lưu repo |

---

## 2. Project Setup Cần Có

| Hạng mục | Output mong muốn |
|---|---|
| Backend folder | `Backend/` có package, src, tests, env example |
| Frontend folder | `Frontend/` có package, src, tests, env example |
| Shared contract | GraphQL schema file hoặc typeDefs source rõ |
| Env validation | App fail fast khi thiếu env bắt buộc |
| Lint/format | ESLint/Prettier hoặc tool tương đương |
| Test command | `test`, `test:unit`, `test:integration` nếu có |
| Dev command | Backend và frontend chạy local rõ |
| CI skeleton | install, lint, test, build |
| Seed script | Tạo admin seed và demo data tối thiểu |
| README dev | Cách chạy local, env, test, seed |

---

## 3. Environment Cần Chuẩn Bị

| Environment | Cần trước khi code | Ghi chú |
|---|---|---|
| Local | Bắt buộc | Mongo local/container, local storage mock |
| Dev | Nên có sau Sprint 0 | Dùng để tích hợp frontend/backend |
| Staging | Trước Sprint 7/8 | UAT, smoke, production-like |
| Production | Sau MVP hardening | Chưa cần ở giai đoạn phân tích sprint đầu |

Nguồn: `../BA-Documents/11-deployment-cloud-architecture/Deployment-Environments.md`.

---

## 4. MVP Scope Freeze

Trước khi đi vào sprint chi tiết, cần freeze phạm vi MVP:

| Module | MVP? | Ghi chú |
|---|---|---|
| Auth/profile | Có | Sprint 1 |
| Course/catalog | Có | Sprint 2 |
| Section/lesson authoring | Có | Sprint 3 |
| Upload avatar/thumbnail/video | Có | Sprint 1/3/7 tùy mức độ |
| Enrollment/progress | Có | Sprint 4 |
| Messaging | Có | Sprint 5 |
| Support ticket | Có | Sprint 5 |
| Notification | Có | Sprint 5 |
| Admin/audit | Có | Sprint 6 |
| Security/observability/UAT | Có | Sprint 7/8 |
| Payment provider thật | Không | P2 |
| Quiz/certificate | Không | P1/P2 |
| Review/rating | Không | P1 |
| Realtime subscription | Không | P2 |
| Native mobile | Không | Future |

---

## 5. Backlog Chuẩn Bị Trước Khi Tách Sprint

| Epic | Cần chuẩn bị |
|---|---|
| Foundation | Repo, env, architecture, CI, health check |
| Auth | User model, auth mutations, cookie/CSRF, profile UI |
| Course | Course model, catalog query, course card/detail, instructor CRUD |
| Content | Section/lesson model, editor UI, publish rule |
| Upload | Storage abstraction, REST upload route, upload UI state |
| Learning | Enrollment/progress model, learner dashboard, learning player |
| Communication | Message model/API/UI, notification event/badge |
| Ticket | Ticket model/API/UI/admin workflow |
| Admin | User/course/ticket/audit screens and guards |
| Hardening | Security, rate limit, observability, backup, UAT evidence |

---

## 6. Team Working Agreement

| Quy ước | Nội dung |
|---|---|
| Source of truth | BA docs trong `BA-Documents/`, sprint plans trong `Plans/` |
| Task naming | `[Module] Verb + object`, ví dụ `[Auth] Implement login mutation` |
| PR naming | `feat(auth): implement login mutation` |
| Commit style | Conventional commits nếu team đồng ý |
| Review focus | Contract, security, tests, UI states, performance |
| Demo cadence | Demo cuối mỗi sprint, UAT mini sau milestone lớn |

---

## 7. Checklist Trước Khi Tạo Sprint Files

- [ ] Chốt stack kỹ thuật chính.
- [ ] Chốt MVP scope freeze.
- [ ] Chốt repo/package structure.
- [ ] Chốt test runner và CI tool.
- [ ] Chốt upload/email provider strategy cho local/dev.
- [ ] Chốt branch/PR/review convention.
- [ ] Chốt template sprint.
- [ ] Chốt cách đánh ID task/epic nếu dùng Jira/Notion/GitHub Projects.

---

## 8. Kết Luận

Không nên bắt đầu viết chi tiết Sprint 0-8 khi các quyết định nền còn mơ hồ. Sau khi hoàn tất checklist trên, từng sprint có thể được phân tích rất rõ: mục tiêu, task backend/frontend/database/API/test, BA references, acceptance criteria và rủi ro.
