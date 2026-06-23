# 03 - Epic & Backlog Map

> **Mục đích:** Chuyển tài liệu BA thành bản đồ Epic/Feature/Backlog tổng quan trước khi chia chi tiết từng sprint.

---

## 1. Epic Tổng Quan

| Epic ID | Epic | Mục tiêu | Sprint dự kiến |
|---|---|---|---|
| EPIC-00 | Foundation & Architecture | Dựng nền kỹ thuật, env, CI, GraphQL, DB | Sprint 0 |
| EPIC-01 | Auth, Session & Profile | Đăng ký, đăng nhập, refresh/logout, profile, avatar | Sprint 1 |
| EPIC-02 | Course Catalog | Catalog public, search/filter, course detail | Sprint 2 |
| EPIC-03 | Course Authoring | Instructor tạo course, section, lesson, publish | Sprint 2-3 |
| EPIC-04 | Upload & Media | Avatar, thumbnail, video upload, asset tracking | Sprint 1/3/7 |
| EPIC-05 | Enrollment, Payment Session & Learning | Enroll free course, mock paid checkout, học lesson, lưu progress | Sprint 4 |
| EPIC-06 | Messaging & Notification | Learner-Instructor message, unread, notification | Sprint 5 |
| EPIC-07 | Support Ticket | Learner tạo ticket, Admin xử lý ticket | Sprint 5 |
| EPIC-08 | Admin & Audit | User/course/ticket management, audit log | Sprint 6 |
| EPIC-09 | Security & Production Hardening | Rate limit, GraphQL depth/cost, logging, UAT, evidence | Sprint 7-8 |
| EPIC-10 | Deployment & Cloud Readiness | Env, CI/CD, database deployment, monitoring readiness | Sprint 7-8 |

---

## 2. Epic Mapping Với BA Documents

| Epic | BA references |
|---|---|
| EPIC-00 | `../BA-Documents/08-backend-implementation/Backend-Architecture.md`, `../BA-Documents/09-frontend-implementation/Frontend-Architecture.md`, `../BA-Documents/11-deployment-cloud-architecture/CI-CD-Pipeline.md` |
| EPIC-01 | `../BA-Documents/08-backend-implementation/Auth-Session-Implementation.md`, `../BA-Documents/09-frontend-implementation/Auth-Frontend-Flow.md`, `../BA-Documents/08-backend-implementation/Authorization-Matrix.md` |
| EPIC-02 | `../BA-Documents/04-api-system/API-Contract-GraphQL.md`, `../BA-Documents/05-ui-ux/Screen-List.md`, `../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| EPIC-03 | `../BA-Documents/02-data-model/Collection-Schema-Design.md`, `../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`, `../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| EPIC-04 | `../BA-Documents/08-backend-implementation/Upload-Implementation-Spec.md`, `../BA-Documents/09-frontend-implementation/Upload-UX-Spec.md`, `../BA-Documents/11-deployment-cloud-architecture/Cloud-Infrastructure.md` |
| EPIC-05 | `../BA-Documents/03-user-flows/User-Flow.md`, `../BA-Documents/04-api-system/Sequence-Diagram.md`, `../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md` |
| EPIC-06 | `../BA-Documents/04-api-system/API-Examples.md`, `../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md`, `../BA-Documents/06-testing/Test-Cases.md` |
| EPIC-07 | `../BA-Documents/04-api-system/State-Diagram.md`, `../BA-Documents/06-testing/Test-Cases.md`, `../BA-Documents/07-production-readiness/UAT-Acceptance-Criteria.md` |
| EPIC-08 | `../BA-Documents/08-backend-implementation/Authorization-Matrix.md`, `../BA-Documents/07-production-readiness/Security-Requirements.md`, `../BA-Documents/07-production-readiness/Traceability-Matrix.md` |
| EPIC-09 | `../BA-Documents/07-production-readiness/Production-NFR-SLO.md`, `../BA-Documents/07-production-readiness/Production-Evidence-Checklist.md`, `../BA-Documents/07-production-readiness/Observability-Incident-Response.md` |
| EPIC-10 | `../BA-Documents/11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md`, `../BA-Documents/11-deployment-cloud-architecture/Deployment-Environments.md`, `../BA-Documents/11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md` |

---

## 3. Feature Breakdown Theo Epic

### EPIC-00 - Foundation & Architecture

| Feature | Output |
|---|---|
| Project skeleton | Backend/Frontend package structure |
| Env config | `.env.example`, env validation |
| DB connection | Mongo connect/disconnect, health check |
| GraphQL base | `/graphql`, context, error format |
| CI skeleton | lint/test/build workflow |
| Dev documentation | README local setup |

### EPIC-01 - Auth, Session & Profile

| Feature | Output |
|---|---|
| Register/login/logout | Auth mutation + UI |
| Refresh token | Cookie/session handling |
| Forgot/reset password | Token flow, email mock |
| Profile | View/update profile |
| Avatar upload | Upload endpoint + profile avatar UI |
| Admin seed | Initial admin account |

### EPIC-02 - Course Catalog

| Feature | Output |
|---|---|
| Published course list | Public catalog |
| Search/filter/pagination | Query + UI controls |
| Course detail | Detail page, preview, enroll CTA |
| Course card | Shared UI component |

### EPIC-03 - Course Authoring

| Feature | Output |
|---|---|
| Course CRUD | Instructor course management |
| Section CRUD/reorder | Course structure |
| Lesson CRUD/reorder | Video/flashcard/article lessons |
| Publish/archive | Business rule enforcement |
| Course studio | Instructor authoring UI |

### EPIC-04 - Upload & Media

| Feature | Output |
|---|---|
| Storage abstraction | Local/mock + provider-ready service |
| Avatar upload | User avatar |
| Thumbnail upload | Course thumbnail |
| Video upload | Lesson video shell |
| Upload asset tracking | `upload_assets` lifecycle |
| Orphan cleanup | Cleanup job baseline |

### EPIC-05 - Enrollment, Payment Session & Learning

| Feature | Output |
|---|---|
| Enroll free course | Enrollment mutation |
| Mock paid checkout | Payment session, countdown, confirm paid, enrollment active |
| Learning dashboard | My courses/progress |
| Learning player | Lesson view by type |
| Video position | Resume playback |
| Mark complete | Progress calculation |
| Completion notification | Notification event |

### EPIC-06 - Messaging & Notification

| Feature | Output |
|---|---|
| Conversation list | Inbox |
| Send/read message | Messaging flow |
| Unread count | Badge/polling |
| Notification list | Notification center |
| Mark notification read | Read state |

### EPIC-07 - Support Ticket

| Feature | Output |
|---|---|
| Create ticket | Learner/support form |
| My tickets | User ticket list/detail |
| Admin ticket queue | Admin manage tickets |
| Status transition | open -> in_progress -> resolved -> closed |

### EPIC-08 - Admin & Audit

| Feature | Output |
|---|---|
| Admin user list | Search/filter/lock/role |
| Admin course list | Archive/visibility management |
| Admin ticket management | Ticket workflow |
| Audit logging | Security/destructive action logs |
| Audit viewer | Admin audit screen |

### EPIC-09 - Security & Production Hardening

| Feature | Output |
|---|---|
| RBAC tests | Negative authorization coverage |
| CSRF protection | Mutation/upload protection |
| Rate limit | Auth/upload/GraphQL limits |
| GraphQL depth/cost | Abuse protection |
| Structured logging | requestId, operation, error code |
| UAT/evidence | Go/No-Go readiness |

### EPIC-10 - Deployment & Cloud Readiness

| Feature | Output |
|---|---|
| Environment strategy | Local/dev/staging/prod config |
| CI/CD pipeline | Build/test/deploy gates |
| Database deployment | Migration/index/backup plan |
| Monitoring baseline | Logs/metrics/alerts |
| Backup/restore drill | Evidence before production |

---

## 4. Dependency Map

```mermaid
flowchart TD
    E00["EPIC-00 Foundation"] --> E01["EPIC-01 Auth"]
    E00 --> E02["EPIC-02 Catalog"]
    E01 --> E03["EPIC-03 Authoring"]
    E01 --> E04["EPIC-04 Upload"]
    E02 --> E05["EPIC-05 Learning"]
    E03 --> E05
    E05 --> E06["EPIC-06 Messaging"]
    E01 --> E07["EPIC-07 Ticket"]
    E01 --> E08["EPIC-08 Admin/Audit"]
    E04 --> E09["EPIC-09 Hardening"]
    E06 --> E09
    E08 --> E09
    E09 --> E10["EPIC-10 Deployment Readiness"]
```

---

## 5. Backlog Item Format

Khi tách sprint chi tiết, mỗi backlog item nên dùng format:

| Trường | Nội dung |
|---|---|
| ID | `EPIC-XX-STORY-YY` |
| Title | Mô tả ngắn theo hành động |
| BA Reference | Link tài liệu BA liên quan |
| Scope | Backend/Frontend/DB/API/Test/Ops |
| Acceptance Criteria | Điều kiện pass |
| Dependencies | Task/module phụ thuộc |
| Risks | Rủi ro kỹ thuật/nghiệp vụ |
| Estimate | S/M/L hoặc story point |
| Owner | Backend/Frontend/QA/DevOps |

---

## 6. Kết Luận

Epic map này là cầu nối giữa bộ BA và sprint planning. Khi phân tích từng sprint, ta chỉ cần lấy epic liên quan, tách thành story/task nhỏ hơn, gắn BA reference và định nghĩa acceptance criteria rõ ràng.
