# Tài Liệu BA - Microlearning App

> **Bộ hồ sơ Business Analysis** cho hệ thống Microlearning Platform.  
> Công nghệ định hướng: React + Node.js + GraphQL + MongoDB.  
> Phạm vi: Web App MVP, có baseline để nâng lên production.

---

## 1. Cấu Trúc Thư Mục

```text
docs/
├── README.md
├── 00-overview/
│   └── Problem-context.md
├── 01-requirements/
│   ├── Business-Rules.md
│   ├── Functional-Requirements.md
│   ├── Non-Functional-Requirements.md
│   └── Use-Case-Diagram.md
├── 02-data-model/
│   ├── Collection-Schema-Design.md
│   ├── Database-Implementation-Spec.md
│   ├── Database-Indexes-And-Queries.md
│   ├── Database-Migration-Seed-Strategy.md
│   ├── Database-Sample-Documents.md
│   ├── Payment-Session-MVP.md
│   └── Document-Schema-Diagram.md
├── 03-user-flows/
│   ├── User-Journey.md
│   └── User-Flow.md
├── 04-api-system/
│   ├── Api-Groups.md
│   ├── API-Contract-GraphQL.md
│   ├── API-Examples.md
│   ├── API-Traceability-Matrix.md
│   ├── State-Diagram.md
│   └── Sequence-Diagram.md
├── 05-ui-ux/
│   ├── Screen-List.md
│   ├── Wireframe-Notes.md
│   └── uiuix-design/
│       ├── index.html
│       └── UI-Design-Report.md
├── 06-testing/
│   └── Test-Cases.md
├── 07-production-readiness/
│   ├── Traceability-Matrix.md
│   ├── Security-Requirements.md
│   ├── Privacy-Compliance.md
│   ├── Production-NFR-SLO.md
│   ├── Environment-Config-Matrix.md
│   ├── Observability-Incident-Response.md
│   ├── Release-Deployment-Requirements.md
│   ├── Data-Retention-Backup-Recovery.md
│   ├── Content-Moderation-Policy.md
│   ├── Production-Evidence-Checklist.md
│   └── UAT-Acceptance-Criteria.md
├── 08-backend-implementation/
│   ├── Backend-Architecture.md
│   ├── Backend-Module-Plan.md
│   ├── Mongoose-Model-Spec.md
│   ├── GraphQL-Schema-Final.md
│   ├── Resolver-Service-Contract.md
│   ├── Auth-Session-Implementation.md
│   ├── Authorization-Matrix.md
│   ├── Validation-Spec.md
│   ├── Upload-Implementation-Spec.md
│   └── Backend-Test-Plan.md
├── 09-frontend-implementation/
│   ├── Frontend-Architecture.md
│   ├── Route-Map.md
│   ├── Component-Spec.md
│   ├── Design-Tokens-Implementation.md
│   ├── GraphQL-Client-Spec.md
│   ├── Screen-Implementation-Spec.md
│   ├── Form-Validation-Spec.md
│   ├── Auth-Frontend-Flow.md
│   ├── Upload-UX-Spec.md
│   └── Frontend-Test-Plan.md
├── 10-delivery-planning/
│   └── Implementation-Roadmap.md
├── 11-deployment-cloud-architecture/
│   ├── Deployment-Cloud-Architecture.md
│   ├── Deployment-Environments.md
│   ├── Cloud-Infrastructure.md
│   ├── Database-Deployment.md
│   ├── CI-CD-Pipeline.md
│   ├── Security-Backup-Architecture.md
│   └── Monitoring-Logging-Runbook.md
└── 99-reference/
    ├── Glossary.md
    └── ADR-Decision-Log.md
```

---

## 2. Nguyên Tắc Sắp Xếp

| Nhóm | Vai trò |
|---|---|
| `00-overview` | Bối cảnh, phạm vi, vấn đề, mục tiêu sản phẩm |
| `01-requirements` | Yêu cầu nghiệp vụ, yêu cầu chức năng/phi chức năng, use case |
| `02-data-model` | Thiết kế dữ liệu, collection, ERD, index/query, migration/seed, sample document |
| `03-user-flows` | Hành trình người dùng và luồng thao tác nghiệp vụ |
| `04-api-system` | API groups, GraphQL contract, examples, traceability, sequence, state lifecycle |
| `05-ui-ux` | Screen list, wireframe, design report, HTML UI preview |
| `06-testing` | Test cases, acceptance coverage |
| `07-production-readiness` | Traceability, security, privacy, SLO, release, backup, incident, UAT |
| `08-backend-implementation` | Kiến trúc backend, model, schema, resolver/service, auth, validation, upload, test plan |
| `09-frontend-implementation` | Kiến trúc frontend, routes, component, tokens, GraphQL client, screen spec, form, auth, upload, test |
| `10-delivery-planning` | Roadmap triển khai, milestone, sprint plan, Definition of Ready/Done |
| `11-deployment-cloud-architecture` | Deployment environment, cloud infrastructure, database deployment, CI/CD, security/backup, monitoring/logging |
| `99-reference` | Thuật ngữ, tài liệu tham chiếu, phụ lục |

Quy tắc đặt tài liệu mới:

| Loại tài liệu | Đặt vào |
|---|---|
| Bối cảnh, scope, stakeholder | `00-overview/` |
| BR, FR, NFR, use case | `01-requirements/` |
| Database, schema, ERD, index, migration, sample data | `02-data-model/` |
| Journey, flow, process | `03-user-flows/` |
| API, state, sequence, integration | `04-api-system/` |
| UI, UX, prototype, design system | `05-ui-ux/` |
| Test case, UAT, QA checklist | `06-testing/` |
| Production readiness, security, privacy, SLO, release | `07-production-readiness/` |
| Backend implementation spec | `08-backend-implementation/` |
| Frontend implementation spec | `09-frontend-implementation/` |
| Delivery roadmap, milestone, sprint plan | `10-delivery-planning/` |
| Deployment, cloud architecture, CI/CD, monitoring | `11-deployment-cloud-architecture/` |
| Glossary, appendix, nguồn tham khảo | `99-reference/` |

---

## 3. Danh Mục Tài Liệu

### 00 - Overview

| # | Tài liệu | Nội dung |
|---|---|---|
| 1 | [Problem-context.md](./00-overview/Problem-context.md) | Product overview, problem context, scope MVP/P1/P2, actor, decision log, metric và rủi ro |

### 01 - Requirements

| # | Tài liệu | Nội dung |
|---|---|---|
| 2 | [Business-Rules.md](./01-requirements/Business-Rules.md) | 143 business rules bao phủ MVP, production baseline, moderation, privacy, payment backlog và system jobs |
| 3 | [Functional-Requirements.md](./01-requirements/Functional-Requirements.md) | 106 functional requirements theo mã FR và mức ưu tiên MUST/SHOULD/COULD |
| 4 | [Non-Functional-Requirements.md](./01-requirements/Non-Functional-Requirements.md) | 63 NFR về hiệu năng, bảo mật, khả dụng, mở rộng, UX, bảo trì, tuân thủ và observability |
| 5 | [Use-Case-Diagram.md](./01-requirements/Use-Case-Diagram.md) | 80 use case theo actor và module, có phân biệt MVP/P1/P2 |

### 02 - Data Model

| # | Tài liệu | Nội dung |
|---|---|---|
| 6 | [Collection-Schema-Design.md](./02-data-model/Collection-Schema-Design.md) | 14 MongoDB collections, field, enum, lifecycle và ràng buộc dữ liệu |
| 7 | [Database-Implementation-Spec.md](./02-data-model/Database-Implementation-Spec.md) | Quyết định triển khai database, service-owned fields, transaction, cascade/archive rules |
| 8 | [Database-Indexes-And-Queries.md](./02-data-model/Database-Indexes-And-Queries.md) | Index catalogue và mapping API/screen sang query pattern |
| 9 | [Database-Migration-Seed-Strategy.md](./02-data-model/Database-Migration-Seed-Strategy.md) | Migration versioning, seed admin/demo data, rollback và deployment flow |
| 10 | [Database-Sample-Documents.md](./02-data-model/Database-Sample-Documents.md) | JSON sample document cho 14 collection |
| 10.1 | [Payment-Session-MVP.md](./02-data-model/Payment-Session-MVP.md) | Đặc tả payment session mô phỏng cho paid course MVP |
| 11 | [Document-Schema-Diagram.md](./02-data-model/Document-Schema-Diagram.md) | ER diagram, quan hệ collection và quan hệ polymorphic |

### 03 - User Flows

| # | Tài liệu | Nội dung |
|---|---|---|
| 12 | [User-Journey.md](./03-user-flows/User-Journey.md) | Hành trình Guest, Learner, Instructor, Admin và System |
| 13 | [User-Flow.md](./03-user-flows/User-Flow.md) | 14 luồng nghiệp vụ MVP/P1/P2 bằng Mermaid, có mapping API/UI/data |

### 04 - API & System

| # | Tài liệu | Nội dung |
|---|---|---|
| 14 | [Api-Groups.md](./04-api-system/Api-Groups.md) | 71 API theo 11 nhóm module, có phase, guard, side effect và future backlog |
| 15 | [API-Contract-GraphQL.md](./04-api-system/API-Contract-GraphQL.md) | GraphQL contract, input/output, error code, security, CSRF, upload REST, operational endpoints |
| 16 | [API-Examples.md](./04-api-system/API-Examples.md) | Ví dụ request/response/error cho auth, course, upload, enrollment, progress, message, ticket, admin |
| 17 | [API-Traceability-Matrix.md](./04-api-system/API-Traceability-Matrix.md) | Ma trận nối API với BR/FR/UI/collection/test/coverage |
| 18 | [State-Diagram.md](./04-api-system/State-Diagram.md) | Vòng đời Course, Enrollment, Ticket, User, Progress, Upload, Notification, Token, Audit |
| 19 | [Sequence-Diagram.md](./04-api-system/Sequence-Diagram.md) | 10 sequence diagram cho nghiệp vụ API phức tạp |

### 05 - UI/UX

| # | Tài liệu | Nội dung |
|---|---|---|
| 20 | [Screen-List.md](./05-ui-ux/Screen-List.md) | 38 màn hình theo actor |
| 21 | [Wireframe-Notes.md](./05-ui-ux/Wireframe-Notes.md) | Wireframe ASCII của các màn hình chính |
| 22 | [UI-Design-Report.md](./05-ui-ux/uiuix-design/UI-Design-Report.md) | Báo cáo UI/UX Profile 2, actor matrix, color, typography, component states |
| 23 | [index.html](./05-ui-ux/uiuix-design/index.html) | Prototype HTML tĩnh có thể mở trực tiếp trên trình duyệt |

### 06 - Testing

| # | Tài liệu | Nội dung |
|---|---|---|
| 24 | [Test-Cases.md](./06-testing/Test-Cases.md) | 115 test cases bao phủ MVP, production gate và future backlog |

### 07 - Production Readiness

| # | Tài liệu | Nội dung |
|---|---|---|
| 25 | [Traceability-Matrix.md](./07-production-readiness/Traceability-Matrix.md) | Ma trận nối BR/FR/API/UI/Test/UAT để kiểm soát coverage |
| 26 | [Security-Requirements.md](./07-production-readiness/Security-Requirements.md) | Yêu cầu bảo mật production cho auth, RBAC, GraphQL, upload, audit |
| 27 | [Privacy-Compliance.md](./07-production-readiness/Privacy-Compliance.md) | Data inventory, privacy requirement, retention, compliance checklist |
| 28 | [Production-NFR-SLO.md](./07-production-readiness/Production-NFR-SLO.md) | SLO, performance, scalability, reliability và go/no-go |
| 29 | [Environment-Config-Matrix.md](./07-production-readiness/Environment-Config-Matrix.md) | Environment, backend/frontend env vars, secret classification và provider matrix |
| 30 | [Observability-Incident-Response.md](./07-production-readiness/Observability-Incident-Response.md) | Logging, metrics, alert, severity, runbook và postmortem |
| 31 | [Release-Deployment-Requirements.md](./07-production-readiness/Release-Deployment-Requirements.md) | Environment, release gate, migration, rollback, feature flag |
| 32 | [Data-Retention-Backup-Recovery.md](./07-production-readiness/Data-Retention-Backup-Recovery.md) | Retention, backup, RPO/RTO, restore drill và cleanup |
| 33 | [Content-Moderation-Policy.md](./07-production-readiness/Content-Moderation-Policy.md) | Policy kiểm duyệt nội dung, workflow, audit và evidence |
| 34 | [Production-Evidence-Checklist.md](./07-production-readiness/Production-Evidence-Checklist.md) | Evidence pack, Go/No-Go board, release evidence và retention evidence |
| 35 | [UAT-Acceptance-Criteria.md](./07-production-readiness/UAT-Acceptance-Criteria.md) | UAT scenario, entry/exit criteria, test ref và sign-off |

### 08 - Backend Implementation

| # | Tài liệu | Nội dung |
|---|---|---|
| 36 | [Backend-Architecture.md](./08-backend-implementation/Backend-Architecture.md) | Kiến trúc backend, folder structure, layer rule, context và error contract |
| 37 | [Backend-Module-Plan.md](./08-backend-implementation/Backend-Module-Plan.md) | Thứ tự triển khai module, milestone và dependency cần chốt |
| 38 | [Mongoose-Model-Spec.md](./08-backend-implementation/Mongoose-Model-Spec.md) | Schema triển khai cho model, index, default, hook và immutable rule |
| 39 | [GraphQL-Schema-Final.md](./08-backend-implementation/GraphQL-Schema-Final.md) | Schema GraphQL final cho typeDefs/query/mutation/input/result |
| 40 | [Resolver-Service-Contract.md](./08-backend-implementation/Resolver-Service-Contract.md) | Contract xử lý resolver/service cho nghiệp vụ quan trọng |
| 41 | [Auth-Session-Implementation.md](./08-backend-implementation/Auth-Session-Implementation.md) | Access/refresh/reset token, cookie, CSRF, revoke và seed admin |
| 42 | [Authorization-Matrix.md](./08-backend-implementation/Authorization-Matrix.md) | Guard role/ownership/audit cho từng operation và upload endpoint |
| 43 | [Validation-Spec.md](./08-backend-implementation/Validation-Spec.md) | Validation rule cho input GraphQL và REST upload |
| 44 | [Upload-Implementation-Spec.md](./08-backend-implementation/Upload-Implementation-Spec.md) | REST upload architecture, storage service, attach flow và cleanup |
| 45 | [Backend-Test-Plan.md](./08-backend-implementation/Backend-Test-Plan.md) | Unit/integration/e2e/security test plan cho backend |

### 09 - Frontend Implementation

| # | Tài liệu | Nội dung |
|---|---|---|
| 46 | [Frontend-Architecture.md](./09-frontend-implementation/Frontend-Architecture.md) | Kiến trúc React/Vite, folder structure, providers, layout và state model |
| 47 | [Route-Map.md](./09-frontend-implementation/Route-Map.md) | Map `SCR-*` sang route, layout, guard, API và redirect rule |
| 48 | [Component-Spec.md](./09-frontend-implementation/Component-Spec.md) | API component, state, behavior cho button, form, modal, table, sidebar, upload |
| 49 | [Design-Tokens-Implementation.md](./09-frontend-implementation/Design-Tokens-Implementation.md) | CSS variables, typography, spacing, status token và QA checklist |
| 50 | [GraphQL-Client-Spec.md](./09-frontend-implementation/GraphQL-Client-Spec.md) | Apollo Client, fragments, cache policy, error mapping và upload REST client |
| 51 | [Screen-Implementation-Spec.md](./09-frontend-implementation/Screen-Implementation-Spec.md) | Data/API/components/states cho 38 màn hình |
| 52 | [Form-Validation-Spec.md](./09-frontend-implementation/Form-Validation-Spec.md) | Validation rule frontend và mapping server field errors |
| 53 | [Auth-Frontend-Flow.md](./09-frontend-implementation/Auth-Frontend-Flow.md) | Auth state, route guard, refresh, logout, forgot/reset, CSRF handling |
| 54 | [Upload-UX-Spec.md](./09-frontend-implementation/Upload-UX-Spec.md) | Upload UX, progress, retry, attach URL và accessibility |
| 55 | [Frontend-Test-Plan.md](./09-frontend-implementation/Frontend-Test-Plan.md) | Unit/component/route/e2e/a11y test plan cho frontend |

### 10 - Delivery Planning

| # | Tài liệu | Nội dung |
|---|---|---|
| 56 | [Implementation-Roadmap.md](./10-delivery-planning/Implementation-Roadmap.md) | Milestone, sprint plan, dependency map, DoR/DoD và release candidate checklist |

### 11 - Deployment & Cloud Architecture

| # | Tài liệu | Nội dung |
|---|---|---|
| 57 | [Deployment-Cloud-Architecture.md](./11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md) | Kiến trúc deployment tổng quan, topology theo phase, component deployment và cloud gate |
| 58 | [Deployment-Environments.md](./11-deployment-cloud-architecture/Deployment-Environments.md) | Môi trường local/dev/staging/production, promotion flow, dữ liệu, quyền và release gate |
| 59 | [Cloud-Infrastructure.md](./11-deployment-cloud-architecture/Cloud-Infrastructure.md) | Hạ tầng cloud, provider mapping, network boundary, frontend/backend/storage/worker infrastructure |
| 60 | [Database-Deployment.md](./11-deployment-cloud-architecture/Database-Deployment.md) | Triển khai MongoDB managed, index/migration deployment, backup, restore và performance |
| 61 | [CI-CD-Pipeline.md](./11-deployment-cloud-architecture/CI-CD-Pipeline.md) | Pipeline backend/frontend/database, quality gate, production deploy, rollback và evidence |
| 62 | [Security-Backup-Architecture.md](./11-deployment-cloud-architecture/Security-Backup-Architecture.md) | Security architecture, IAM, secret, network, upload security, backup và disaster recovery |
| 63 | [Monitoring-Logging-Runbook.md](./11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md) | Logging, metrics, traces, dashboard, alert severity và runbook incident |

### 99 - Reference

| # | Tài liệu | Nội dung |
|---|---|---|
| 64 | [Glossary.md](./99-reference/Glossary.md) | Thuật ngữ nghiệp vụ, kỹ thuật và production evidence |
| 65 | [ADR-Decision-Log.md](./99-reference/ADR-Decision-Log.md) | Decision log tập trung cho product, database, backend, frontend và ops ADR |

---

## 4. Hướng Đọc Theo Vai Trò

### Business Analyst / Product Owner

```text
00-overview/Problem-context.md
→ 01-requirements/Use-Case-Diagram.md
→ 01-requirements/Business-Rules.md
→ 01-requirements/Functional-Requirements.md
→ 01-requirements/Non-Functional-Requirements.md
→ 07-production-readiness/Traceability-Matrix.md
```

### Backend / API Engineer

```text
01-requirements/Business-Rules.md
→ 02-data-model/Collection-Schema-Design.md
→ 02-data-model/Document-Schema-Diagram.md
→ 02-data-model/Database-Implementation-Spec.md
→ 02-data-model/Database-Indexes-And-Queries.md
→ 02-data-model/Database-Migration-Seed-Strategy.md
→ 02-data-model/Database-Sample-Documents.md
→ 07-production-readiness/Environment-Config-Matrix.md
→ 11-deployment-cloud-architecture/Database-Deployment.md
→ 11-deployment-cloud-architecture/Cloud-Infrastructure.md
→ 04-api-system/Api-Groups.md
→ 04-api-system/API-Contract-GraphQL.md
→ 04-api-system/API-Examples.md
→ 04-api-system/API-Traceability-Matrix.md
→ 04-api-system/Sequence-Diagram.md
→ 08-backend-implementation/Backend-Architecture.md
→ 08-backend-implementation/Backend-Module-Plan.md
→ 08-backend-implementation/Mongoose-Model-Spec.md
→ 08-backend-implementation/GraphQL-Schema-Final.md
→ 08-backend-implementation/Resolver-Service-Contract.md
→ 08-backend-implementation/Authorization-Matrix.md
→ 08-backend-implementation/Validation-Spec.md
→ 07-production-readiness/Security-Requirements.md
→ 07-production-readiness/Production-NFR-SLO.md
```

### Frontend / UI Engineer

```text
05-ui-ux/Screen-List.md
→ 05-ui-ux/Wireframe-Notes.md
→ 05-ui-ux/uiuix-design/UI-Design-Report.md
→ 05-ui-ux/uiuix-design/index.html
→ 04-api-system/API-Contract-GraphQL.md
→ 04-api-system/API-Examples.md
→ 08-backend-implementation/GraphQL-Schema-Final.md
→ 09-frontend-implementation/Frontend-Architecture.md
→ 09-frontend-implementation/Route-Map.md
→ 09-frontend-implementation/Component-Spec.md
→ 09-frontend-implementation/Design-Tokens-Implementation.md
→ 09-frontend-implementation/GraphQL-Client-Spec.md
→ 09-frontend-implementation/Screen-Implementation-Spec.md
→ 09-frontend-implementation/Form-Validation-Spec.md
→ 09-frontend-implementation/Auth-Frontend-Flow.md
→ 09-frontend-implementation/Upload-UX-Spec.md
→ 07-production-readiness/UAT-Acceptance-Criteria.md
```

### QA / Tester

```text
01-requirements/Functional-Requirements.md
→ 01-requirements/Business-Rules.md
→ 02-data-model/Database-Sample-Documents.md
→ 04-api-system/API-Traceability-Matrix.md
→ 04-api-system/API-Examples.md
→ 04-api-system/State-Diagram.md
→ 04-api-system/Sequence-Diagram.md
→ 06-testing/Test-Cases.md
→ 07-production-readiness/Traceability-Matrix.md
→ 07-production-readiness/UAT-Acceptance-Criteria.md
```

### DevOps / Production Owner

```text
02-data-model/Database-Migration-Seed-Strategy.md
→ 02-data-model/Database-Indexes-And-Queries.md
→ 11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md
→ 11-deployment-cloud-architecture/Deployment-Environments.md
→ 11-deployment-cloud-architecture/Cloud-Infrastructure.md
→ 11-deployment-cloud-architecture/Database-Deployment.md
→ 11-deployment-cloud-architecture/CI-CD-Pipeline.md
→ 11-deployment-cloud-architecture/Security-Backup-Architecture.md
→ 11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md
→ 07-production-readiness/Production-NFR-SLO.md
→ 07-production-readiness/Release-Deployment-Requirements.md
→ 07-production-readiness/Environment-Config-Matrix.md
→ 07-production-readiness/Production-Evidence-Checklist.md
→ 07-production-readiness/Observability-Incident-Response.md
→ 07-production-readiness/Data-Retention-Backup-Recovery.md
→ 07-production-readiness/Security-Requirements.md
```

### Người mới đọc dự án

```text
00-overview/Problem-context.md
→ 03-user-flows/User-Journey.md
→ 05-ui-ux/Screen-List.md
→ 99-reference/Glossary.md
```

### Delivery Lead / Tech Lead

```text
10-delivery-planning/Implementation-Roadmap.md
→ 11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md
→ 11-deployment-cloud-architecture/CI-CD-Pipeline.md
→ 99-reference/ADR-Decision-Log.md
→ 07-production-readiness/Traceability-Matrix.md
→ 07-production-readiness/Production-Evidence-Checklist.md
```

---

## 5. Thống Kê Bộ Hồ Sơ

| Hạng mục | Số lượng |
|---|---:|
| Tài liệu/artifact chuyên môn | 66 |
| MongoDB collections | 14 |
| Business rules | 143 |
| Functional requirements | 106 |
| Non-functional requirements | 63 |
| Use cases | 80 theo actor |
| Màn hình | 38 |
| API endpoints | 71 business APIs = 68 GraphQL + 3 REST upload; thêm 2 operational endpoints |
| Sequence diagrams | 10 |
| Test cases | 115 |
| Production readiness docs | 11 |
| Backend implementation docs | 10 |
| Frontend implementation docs | 10 |
| Delivery planning docs | 1 |
| Deployment/cloud architecture docs | 7 |
| Reference docs | 2 |

---

## 6. Checklist Hoàn Thiện

- [x] Overview và problem context
- [x] Business rules
- [x] Functional requirements
- [x] Non-functional requirements
- [x] Use case diagram
- [x] Data model và schema diagram
- [x] Database implementation spec
- [x] Database index/query mapping
- [x] Database migration/seed strategy
- [x] Database sample documents
- [x] User journey và user flow
- [x] API groups và GraphQL contract
- [x] API examples và API traceability matrix
- [x] State diagram và sequence diagram
- [x] Screen list và wireframe
- [x] UI/UX design report và HTML preview
- [x] Test cases
- [x] Traceability matrix
- [x] Security requirements
- [x] Privacy/compliance baseline
- [x] Production NFR/SLO
- [x] Environment/config/secrets matrix
- [x] Observability và incident response
- [x] Release/deployment requirements
- [x] Data retention, backup và recovery
- [x] Content moderation policy
- [x] Production evidence checklist
- [x] UAT acceptance criteria
- [x] Backend architecture
- [x] Backend module plan
- [x] Mongoose model spec
- [x] GraphQL schema final
- [x] Resolver/service contract
- [x] Auth/session implementation
- [x] Authorization matrix
- [x] Validation spec
- [x] Upload implementation spec
- [x] Backend test plan
- [x] Frontend architecture
- [x] Route map
- [x] Component spec
- [x] Design tokens implementation
- [x] GraphQL client spec
- [x] Screen implementation spec
- [x] Form validation spec
- [x] Auth frontend flow
- [x] Upload UX spec
- [x] Frontend test plan
- [x] Deployment & cloud architecture
- [x] Deployment environment matrix
- [x] Cloud infrastructure design
- [x] Database deployment strategy
- [x] CI/CD pipeline design
- [x] Security & backup architecture
- [x] Monitoring, logging và runbook
- [x] Glossary
- [x] ADR decision log
- [x] Implementation roadmap

---

*Tài liệu được tổ chức theo vai trò Business Analyst (BA).*
