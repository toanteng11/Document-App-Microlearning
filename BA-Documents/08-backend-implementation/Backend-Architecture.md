# Backend Architecture - Microlearning App

> **Mục đích:** Chuẩn hóa kiến trúc backend để đội dev triển khai nhất quán từ tài liệu BA/SA.  
> **Stack mục tiêu:** Node.js + Express/Apollo GraphQL + MongoDB/Mongoose + REST upload.  
> **Nguồn liên quan:** `../04-api-system/API-Contract-GraphQL.md`, `../02-data-model/Collection-Schema-Design.md`, `../07-production-readiness/Security-Requirements.md`.

---

## 1. Architectural Decision Records

| Mã | Quyết định | Lý do |
|---|---|---|
| `ADR-BE-001` | GraphQL là API chính qua `POST /graphql` | Frontend cần query linh hoạt cho dashboard/course/learning |
| `ADR-BE-002` | REST chỉ dùng upload file | Tránh payload lớn trong GraphQL |
| `ADR-BE-003` | Schema-first GraphQL theo module | Dễ trace với BA contract và test |
| `ADR-BE-004` | Resolver mỏng, business logic nằm trong service | Dễ test và tái sử dụng |
| `ADR-BE-005` | Mongoose model quản lý schema/index cơ bản, service quản lý rule nghiệp vụ | Tránh nhồi business rule vào model hook |
| `ADR-BE-006` | Auth dùng HttpOnly cookie trong app, Bearer fallback cho API test | Tăng an toàn token phía browser |
| `ADR-BE-007` | Dùng DataLoader theo request context | Chống N+1 khi resolve nested field |
| `ADR-BE-008` | Notification/audit ban đầu ghi sync trong mutation, có thể tách queue sau | MVP đơn giản nhưng vẫn giữ interface service |

---

## 2. Layered Architecture

```text
Client
  ↓
Express App
  ↓
Apollo GraphQL Server + REST Upload Routes
  ↓
Middlewares: auth, csrf, rateLimit, requestId, errorHandler
  ↓
Resolvers / Route Handlers
  ↓
Services: business rules, authorization, side effects
  ↓
Repositories / Mongoose Models
  ↓
MongoDB + Cloud Storage + Email Provider
```

Quy tắc phụ thuộc:

| Layer | Được gọi | Không được gọi |
|---|---|---|
| Resolver | Service, context, validator | Mongoose model trực tiếp nếu có business rule |
| Service | Model/repository, helper, event/audit/notification service | Express request/response |
| Model | Schema, index, simple hooks | GraphQL, HTTP, UI concept |
| Middleware | Auth/context/rate/error | Business mutation logic |

---

## 3. Recommended Folder Structure

```text
backend/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   ├── env.js
│   │   ├── db.js
│   │   ├── cors.js
│   │   └── cookies.js
│   ├── graphql/
│   │   ├── schema.js
│   │   ├── typeDefs/
│   │   │   ├── index.js
│   │   │   ├── auth.typeDefs.js
│   │   │   ├── user.typeDefs.js
│   │   │   ├── course.typeDefs.js
│   │   │   ├── learning.typeDefs.js
│   │   │   ├── message.typeDefs.js
│   │   │   ├── ticket.typeDefs.js
│   │   │   ├── notification.typeDefs.js
│   │   │   └── audit.typeDefs.js
│   │   ├── resolvers/
│   │   │   ├── index.js
│   │   │   ├── auth.resolver.js
│   │   │   ├── user.resolver.js
│   │   │   ├── course.resolver.js
│   │   │   ├── learning.resolver.js
│   │   │   ├── message.resolver.js
│   │   │   ├── ticket.resolver.js
│   │   │   ├── notification.resolver.js
│   │   │   └── audit.resolver.js
│   │   └── directives/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── courses/
│   │   ├── sections/
│   │   ├── lessons/
│   │   ├── enrollments/
│   │   ├── progress/
│   │   ├── messages/
│   │   ├── tickets/
│   │   ├── notifications/
│   │   └── audit/
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Course.model.js
│   │   ├── Section.model.js
│   │   ├── Lesson.model.js
│   │   ├── Enrollment.model.js
│   │   ├── LessonProgress.model.js
│   │   ├── Message.model.js
│   │   ├── SupportTicket.model.js
│   │   ├── Notification.model.js
│   │   ├── AuditLog.model.js
│   │   └── RefreshToken.model.js
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── csrf.middleware.js
│   │   ├── rateLimit.middleware.js
│   │   ├── requestId.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   ├── validators/
│   ├── loaders/
│   ├── routes/
│   │   └── upload.routes.js
│   ├── services/
│   │   ├── audit.service.js
│   │   ├── notification.service.js
│   │   ├── email.service.js
│   │   ├── storage.service.js
│   │   └── token.service.js
│   ├── utils/
│   │   ├── errors.js
│   │   ├── pagination.js
│   │   ├── asyncHandler.js
│   │   ├── sanitize.js
│   │   └── objectId.js
│   └── jobs/
│       ├── purgeNotifications.job.js
│       ├── cleanupOrphanUploads.job.js
│       └── expireResetTokens.job.js
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
└── package.json
```

---

## 4. Module Boundary

| Module | Owns | Không sở hữu |
|---|---|---|
| `auth` | register, login, logout, refresh, password reset, token lifecycle | user role admin mutation |
| `users` | profile, admin user list, role update, active toggle | password hashing/token generation |
| `courses` | course CRUD, publish/archive/delete, stats | lesson content body validation |
| `sections` | section CRUD/reorder | course publish logic |
| `lessons` | lesson CRUD/reorder, content validation | upload route |
| `enrollments` | enroll/cancel/check/course enrollment list | lesson progress calculation internals |
| `progress` | video position, mark complete, course progress | enrollment creation |
| `messages` | conversation, send/read count | support ticket |
| `tickets` | ticket workflow | private messages |
| `notifications` | read/list/count, event notification creation | email delivery guarantee |
| `audit` | immutable audit write/read | business mutation execution |

---

## 5. Request Context Contract

GraphQL context phải có:

| Field | Mô tả |
|---|---|
| `requestId` | ID duy nhất cho request |
| `user` | `{ _id, roles, is_active }` hoặc `null` |
| `auth` | token/cookie metadata an toàn |
| `loaders` | DataLoader per request |
| `ip` | IP đã normalize |
| `userAgent` | user agent cho audit/log |
| `now` | timestamp injectable để test |

---

## 6. Error Handling Contract

Tất cả lỗi nghiệp vụ phải dùng error class chuẩn:

| Class | Code |
|---|---|
| `ValidationError` | `BAD_USER_INPUT` |
| `AuthenticationError` | `UNAUTHENTICATED` |
| `AuthorizationError` | `FORBIDDEN` |
| `NotFoundError` | `NOT_FOUND` |
| `ConflictError` | `CONFLICT` |
| `PaymentSessionExpiredError` | `PAYMENT_SESSION_EXPIRED` |
| `RateLimitError` | `RATE_LIMITED` |

Response production không trả stack trace, nhưng log nội bộ phải có `requestId`.

---

## 7. Cross-cutting Requirements

| Concern | Requirement |
|---|---|
| Pagination | Tất cả list query dùng `PaginationInput`, max `limit = 100` |
| Date | Lưu UTC, hiển thị timezone ở frontend |
| ObjectId | Validate ObjectId trước khi query DB |
| Transactions | Dùng transaction cho mutation nhiều collection nếu MongoDB deployment hỗ trợ replica set |
| Denormalized fields | Cập nhật qua service, không để frontend gửi |
| Audit | Admin destructive/security action phải ghi audit |
| Notification | Event quan trọng phải gọi notification service |
| Rate limit | Login, register, reset password, upload cần limit riêng |
| Logging | Không log password, token, raw upload content |

---

## 8. Backend Definition of Done

Một module backend hoàn tất khi:

- [ ] Có Mongoose model hoặc model liên quan.
- [ ] Có typeDefs/resolvers theo GraphQL contract.
- [ ] Resolver không chứa business logic dài.
- [ ] Service check auth, role, ownership, validation.
- [ ] Có error code đúng catalogue.
- [ ] Có positive/negative tests.
- [ ] Có audit/notification side effect nếu rule yêu cầu.
- [ ] Có DataLoader hoặc query tối ưu nếu resolve nested field.
- [ ] Không phá vỡ traceability trong `../07-production-readiness/Traceability-Matrix.md`.
