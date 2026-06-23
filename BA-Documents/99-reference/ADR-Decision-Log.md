# ADR Decision Log - Microlearning App

> **Mục đích:** Tập trung các quyết định sản phẩm/kỹ thuật quan trọng để BA, dev, QA và Ops tra cứu một nơi duy nhất.
> **Phạm vi:** Quyết định đã chấp nhận cho MVP production baseline và quyết định còn pending trước production.
> **Nguồn:** `../00-overview/Problem-context.md`, `../02-data-model/Database-Implementation-Spec.md`, `../08-backend-implementation/Backend-Architecture.md`, `../09-frontend-implementation/Frontend-Architecture.md`.
> **Phiên bản:** 1.0 | Ngày tạo: 23/06/2026

---

## 1. ADR Status Legend

| Status | Ý nghĩa |
|---|---|
| `Accepted` | Đã dùng làm baseline cho MVP |
| `Proposed` | Đề xuất, cần review/chốt trước khi code sâu |
| `Deferred` | Hoãn sang P1/P2 hoặc khi có điều kiện |
| `Superseded` | Đã bị thay thế bởi quyết định khác |

---

## 2. Product & Scope Decisions

| ADR | Status | Quyết định | Lý do | Tài liệu nguồn |
|---|---|---|---|---|
| `ADR-OV-001` | Accepted | GraphQL là API chính | Frontend cần query linh hoạt cho catalog, dashboard, course detail, learning view | `Problem-context.md`, `API-Contract-GraphQL.md` |
| `ADR-OV-002` | Accepted | REST chỉ dùng cho upload file | Upload binary qua REST dễ kiểm soát multipart, size limit, storage metadata | `Problem-context.md`, `Upload-Implementation-Spec.md` |
| `ADR-OV-003` | Accepted | MongoDB là database chính | Phù hợp nội dung học đa dạng và document-oriented modeling | `Problem-context.md`, `Collection-Schema-Design.md` |
| `ADR-OV-004` | Accepted | MVP dùng 3 role: `admin`, `instructor`, `learner` | Giảm độ phức tạp authorization; operational personas tách sau | `Problem-context.md`, `Authorization-Matrix.md` |
| `ADR-OV-005` | Accepted | Paid course dùng payment session mô phỏng trong MVP | Demo được luồng trả phí và cấp quyền học mà chưa tích hợp ngân hàng/provider thật | `Problem-context.md`, `Functional-Requirements.md` |
| `ADR-OV-006` | Accepted | Notification/message MVP dùng polling | Đơn giản hơn realtime; có thể nâng cấp subscription/WebSocket | `Problem-context.md`, `GraphQL-Client-Spec.md` |
| `ADR-OV-007` | Accepted | Course publish trực tiếp trong MVP | Instructor tự publish; Admin post-moderation/archive nếu vi phạm | `Problem-context.md`, `Content-Moderation-Policy.md` |
| `ADR-OV-008` | Accepted | Audit bắt buộc cho admin/security action | Hỗ trợ điều tra, compliance và vận hành production | `Problem-context.md`, `Security-Requirements.md` |
| `ADR-OV-009` | Accepted | Safe delete/archive thay vì hard delete mặc định | Bảo vệ progress, audit, enrollment và dữ liệu production | `Problem-context.md`, `Database-Implementation-Spec.md` |

---

## 3. Database Decisions

| ADR | Status | Quyết định | Lý do | Tài liệu nguồn |
|---|---|---|---|---|
| `DB-ADR-001` | Accepted | Dùng MongoDB document database | Course/lesson content linh hoạt, tốc độ phát triển MVP tốt | `Database-Implementation-Spec.md` |
| `DB-ADR-002` | Accepted | Dùng 14 collection chính | Bao phủ content, auth token, payment session mô phỏng, upload, progress, communication, ops | `Collection-Schema-Design.md` |
| `DB-ADR-003` | Accepted | Không tạo collection `roles` trong MVP | Role enum đủ cho 3 role chính, tránh RBAC động sớm | `Database-Implementation-Spec.md` |
| `DB-ADR-004` | Accepted | Token chỉ lưu dạng hash | Giảm rủi ro nếu DB/log bị lộ | `Auth-Session-Implementation.md` |
| `DB-ADR-005` | Accepted | Upload có metadata collection riêng | Cần cleanup orphan, ownership, audit file storage | `Upload-Implementation-Spec.md` |
| `DB-ADR-006` | Accepted | Audit log append-only | Đảm bảo truy vết hành động production | `Mongoose-Model-Spec.md` |
| `DB-ADR-007` | Accepted | Denormalized fields do service sở hữu | Tăng tốc query nhưng tránh client ghi sai | `Database-Implementation-Spec.md` |

---

## 4. Backend Decisions

| ADR | Status | Quyết định | Lý do | Tài liệu nguồn |
|---|---|---|---|---|
| `ADR-BE-001` | Accepted | GraphQL qua `POST /graphql` | API chính cho nghiệp vụ | `Backend-Architecture.md` |
| `ADR-BE-002` | Accepted | REST upload routes tách GraphQL | Tránh payload lớn trong GraphQL | `Backend-Architecture.md` |
| `ADR-BE-003` | Accepted | Schema-first GraphQL theo module | Dễ trace contract/test | `GraphQL-Schema-Final.md` |
| `ADR-BE-004` | Accepted | Resolver mỏng, logic trong service | Dễ test, giảm coupling HTTP/GraphQL | `Resolver-Service-Contract.md` |
| `ADR-BE-005` | Accepted | Mongoose model quản schema/index; service quản business rule | Tránh model hook quá phức tạp | `Mongoose-Model-Spec.md` |
| `ADR-BE-006` | Accepted | Auth dùng HttpOnly cookie; Bearer fallback cho test/API tool | Giảm token exposure trên browser | `Auth-Session-Implementation.md` |
| `ADR-BE-007` | Accepted | DataLoader theo request context | Chống N+1 | `Backend-Architecture.md` |
| `ADR-BE-008` | Accepted | Notification/audit ban đầu ghi sync qua service interface | MVP đơn giản, vẫn có đường nâng cấp queue | `Backend-Architecture.md` |

---

## 5. Frontend Decisions

| ADR | Status | Quyết định | Lý do | Tài liệu nguồn |
|---|---|---|---|---|
| `ADR-FE-001` | Accepted | React SPA với role-based routing | Có nhiều dashboard theo actor | `Frontend-Architecture.md` |
| `ADR-FE-002` | Accepted | Apollo Client là data layer chính | Backend dùng GraphQL | `GraphQL-Client-Spec.md` |
| `ADR-FE-003` | Accepted | REST upload tách khỏi GraphQL client | Upload qua REST | `Upload-UX-Spec.md` |
| `ADR-FE-004` | Accepted | Auth dựa trên HttpOnly cookie; frontend không đọc token | Giảm rủi ro XSS đánh cắp token | `Auth-Frontend-Flow.md` |
| `ADR-FE-005` | Accepted | Component library nội bộ dùng design tokens | Đồng bộ UI giữa role | `Component-Spec.md`, `Design-Tokens-Implementation.md` |
| `ADR-FE-006` | Accepted | Route guard dùng `me` + roles; server vẫn quyết định cuối | UI guard chỉ giúp UX | `Route-Map.md` |
| `ADR-FE-007` | Accepted | Client validation trước, server validation là nguồn cuối | UX nhanh nhưng không tin client | `Form-Validation-Spec.md` |

---

## 6. Production/Operations Decisions

| ADR | Status | Quyết định | Lý do | Tài liệu nguồn |
|---|---|---|---|---|
| `ADR-OPS-001` | Accepted | Production release cần evidence pack | Go/No-Go phải kiểm chứng được | `Production-Evidence-Checklist.md` |
| `ADR-OPS-002` | Accepted | Health/readiness endpoint bắt buộc | Phục vụ deploy, monitoring và incident response | `API-Contract-GraphQL.md`, `Production-NFR-SLO.md` |
| `ADR-OPS-003` | Accepted | Environment config qua env/secret manager | Không commit secret, dễ rollback config | `Environment-Config-Matrix.md` |
| `ADR-OPS-004` | Accepted | Backup/restore drill là Go/No-Go gate | Không public production nếu chưa chứng minh recovery | `Data-Retention-Backup-Recovery.md` |
| `ADR-OPS-005` | Accepted | Security scan và GraphQL abuse test trước release | Giảm rủi ro API abuse/vulnerability | `Security-Requirements.md` |

---

## 7. Pending Decisions Before Production

| Decision ID | Status | Cần chốt | Default recommendation | Chặn việc gì |
|---|---|---|---|---|
| `PEND-001` | Proposed | Email provider production | Dùng abstraction `email.service`; chốt provider trước UAT reset password | Forgot/reset password production |
| `PEND-002` | Proposed | Storage/CDN provider production | S3 hoặc Cloudinary; phải hỗ trợ versioning/backup/quota monitoring | Avatar/thumbnail/video upload |
| `PEND-003` | Proposed | Monitoring/APM provider | Chọn provider có logs/metrics/alert/requestId trace | Production evidence/incident response |
| `PEND-004` | Proposed | Backup provider/retention thực tế | Managed DB backup + file storage backup/versioning | Go/No-Go production |
| `PEND-005` | Deferred | Background queue | Bắt đầu sync service interface; thêm queue khi notification/upload tăng | Scale notification/job |
| `PEND-006` | Deferred | Payment provider thật | Chỉ mở khi cần giao dịch ngân hàng, webhook, refund, revenue | Paid course provider integration |
| `PEND-007` | Deferred | RBAC động/Support/Moderator roles | MVP gom vào Admin; tách role khi ops workload tăng | Moderation/support scale |

---

## 8. ADR Change Policy

Một ADR thay đổi khi:

| Trigger | Hành động |
|---|---|
| Scope thay đổi MVP/P1/P2 | Cập nhật ADR status và traceability |
| API/data model đổi phá vỡ contract | Tạo ADR mới hoặc đánh dấu superseded |
| Provider production được chốt | Cập nhật pending decision sang accepted |
| Security/compliance yêu cầu thay đổi | Cập nhật ADR và production readiness docs |
| Quyết định bị thay thế | Giữ ADR cũ ở `Superseded`, không xóa lịch sử |

ADR mới phải có tối thiểu:

| Field | Bắt buộc |
|---|---|
| ID | Yes |
| Status | Yes |
| Context/problem | Yes |
| Decision | Yes |
| Consequences/trade-off | Yes |
| Documents impacted | Yes |

---

*Tài liệu được soạn theo vai trò: **BA / Solution Architect / Tech Lead**.*  
*Phiên bản: 1.0 | Ngày tạo: 23/06/2026*
