# API Contract GraphQL — Microlearning App

> Mục đích: chuẩn hóa API ở mức BA/SA để Backend, Frontend và QA dùng cùng một nguồn sự thật.  
> Phạm vi: MVP web app, GraphQL là API chính, REST chỉ dùng upload file.  
> Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026

---

## 1. Quyết Định Thiết Kế API

| Mục | Quyết định |
|-----|------------|
| API chính | GraphQL qua một endpoint duy nhất: `POST /graphql` |
| REST | Chỉ dùng cho upload file: avatar, thumbnail, video |
| GraphQL operations | 68 operations = 31 Query + 37 Mutation |
| Tổng API trong BA | 71 API = 68 GraphQL operations + 3 REST upload endpoints |
| Realtime | MVP dùng polling cho message/notification; chưa dùng Subscription |
| Payment | MVP dùng payment session mô phỏng cho course `price > 0`; chưa tích hợp ngân hàng/provider thật |
| Pagination | Offset pagination cho MVP; tất cả list query bắt buộc có `PaginationInput` |
| Auth | JWT qua HttpOnly cookie; Bearer token chỉ là fallback cho API test |
| CSRF | GraphQL Mutation và REST upload dùng cookie auth phải có CSRF protection |
| Upload | Không upload qua GraphQL trong MVP để tránh payload lớn |
| Operational endpoints | `GET /health`, `GET /ready` phục vụ vận hành, không tính vào 71 API nghiệp vụ |

Nguồn tham chiếu kỹ thuật:
- GraphQL Specification: https://spec.graphql.org/October2021/
- GraphQL over HTTP draft: https://graphql.github.io/graphql-over-http/draft/
- OWASP GraphQL Cheat Sheet: https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html

---

## 2. Transport Contract

### 2.1 Endpoint

```http
POST /graphql
Content-Type: application/json; charset=utf-8
Accept: application/graphql-response+json, application/json;q=0.9
Cookie: accessToken=<jwt>; refreshToken=<jwt>
X-CSRF-Token: <csrf-token>  # required for mutation/upload when cookie auth is used
X-Request-Id: <client-generated-id-optional>
```

Quy ước:
- Query và Mutation đều đi qua `/graphql`.
- GET chỉ được phép cho Query khi cần debug/cache; không dùng GET cho Mutation.
- Response ưu tiên `application/graphql-response+json`.
- Server không trả stack trace ở production.
- Mọi response lỗi phải có `extensions.requestId` hoặc top-level `requestId` với REST.
- Browser production không đọc/ghi JWT từ `localStorage` hoặc `sessionStorage`.

### 2.2 Request Body

```json
{
  "query": "query GetCourse($id: ID!) { getCourseById(id: $id) { _id title } }",
  "variables": { "id": "665a1b2c3d4e5f6a7b8c9d0e" },
  "operationName": "GetCourse"
}
```

### 2.3 Response Envelope

Success:

```json
{
  "data": {
    "getCourseById": {
      "_id": "665a1b2c3d4e5f6a7b8c9d0e",
      "title": "React Cơ Bản"
    }
  }
}
```

Business error:

```json
{
  "errors": [
    {
      "message": "Bạn không có quyền thực hiện hành động này",
      "extensions": {
        "code": "FORBIDDEN",
        "statusCode": 403,
        "field": null,
        "requestId": "req_01J..."
      }
    }
  ],
  "data": null
}
```

Partial success được phép với Query nested field, nhưng Mutation nghiệp vụ phải trả success toàn phần hoặc error toàn phần.

### 2.4 CSRF Contract

Vì MVP ưu tiên HttpOnly cookie cho auth, mọi GraphQL Mutation và REST upload từ browser phải có CSRF protection.

| Thành phần | Quy ước |
|---|---|
| Token source | Double-submit cookie `csrfToken` hoặc endpoint/bootstrap tương đương |
| Header bắt buộc | `X-CSRF-Token` với Mutation và REST upload |
| Query read-only | Có thể không cần CSRF nhưng vẫn cần auth nếu protected |
| Failure | Trả `FORBIDDEN`, message an toàn, có `requestId` |

Bearer token chỉ dùng cho API test/dev và không là mode chính trong browser production.

---

## 3. Naming & Schema Rules

| Thành phần | Quy ước |
|-----------|---------|
| Operation name | camelCase: `getPublishedCourses`, `markLessonComplete` |
| GraphQL type | PascalCase: `Course`, `LessonProgressItem` |
| Input type | PascalCase + `Input`: `CreateCourseInput` |
| Enum value | lowercase để khớp DB: `published`, `beginner`, `video` |
| Persisted fields | Giữ snake_case theo tài liệu hiện có: `_id`, `full_name`, `created_at` |
| Boolean field | Prefix rõ nghĩa: `is_active`, `is_read`, `is_free_preview` |
| List result | Luôn có object wrapper + `pagination` |
| Mutation return | Trả entity mới nhất sau khi ghi DB, hoặc `SuccessResponse` khi delete |

Lý do giữ snake_case ở API v1: toàn bộ BA hiện tại, data schema và API examples đã dùng snake_case. Không trộn thêm camelCase cho field lưu DB trong MVP.

---

## 4. Shared GraphQL Types

```graphql
scalar Date
scalar JSON

enum Role { admin instructor learner }
enum CourseLevel { beginner intermediate advanced }
enum CourseStatus { draft published archived }
enum CourseCategory { technology business design marketing data_science language personal_development other }
enum LessonType { video flashcard article }
enum EnrollmentStatus { active completed cancelled }
enum TicketStatus { open in_progress resolved closed }
enum TicketPriority { low medium high urgent }
enum TicketCategory { technical billing content account other }
enum NotificationType { enrollment message ticket_update course_complete system }
enum MessageModerationStatus { visible hidden flagged }
enum PriceType { free paid all }
enum SortDirection { asc desc }
enum PaymentSessionStatus { pending paid expired cancelled }

type PaginationInfo {
  total: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
  hasNextPage: Boolean!
  hasPrevPage: Boolean!
}

input PaginationInput {
  page: Int = 1
  limit: Int = 20
}

type SuccessResponse {
  success: Boolean!
  message: String
}
```

Pagination validation:
- `page >= 1`
- `1 <= limit <= 100`
- default `limit = 20`
- list response không được vượt 1MB ở payload thông thường.

---

## 5. Core Entity Types

```graphql
type User {
  _id: ID!
  full_name: String!
  email: String!
  avatar_url: String
  roles: [Role!]!
  bio: String
  is_active: Boolean!
  created_at: Date!
  updated_at: Date
}

type Course {
  _id: ID!
  title: String!
  description: String!
  thumbnail_url: String
  instructor: User!
  price: Float!
  level: CourseLevel!
  category: CourseCategory!
  tags: [String!]!
  status: CourseStatus!
  is_free_preview: Boolean!
  total_lessons: Int!
  total_duration_min: Int!
  enrollment_count: Int!
  sections: [Section!]
  created_at: Date!
  updated_at: Date!
}

type Section {
  _id: ID!
  course_id: ID!
  title: String!
  description: String
  order: Int!
  lessons: [Lesson!]
  lesson_count: Int!
  created_at: Date!
  updated_at: Date
}

type Lesson {
  _id: ID!
  section_id: ID!
  course_id: ID!
  title: String!
  type: LessonType!
  order: Int!
  is_free_preview: Boolean!
  duration_min: Float
  content: LessonContent!
  created_at: Date!
  updated_at: Date
}

union LessonContent = VideoContent | FlashcardContent | ArticleContent

type VideoContent {
  video_url: String!
  thumbnail_url: String
  duration_seconds: Int!
  transcript: String
}

type FlashcardContent {
  cards: [Flashcard!]!
}

type Flashcard {
  front: String!
  back: String!
}

type ArticleContent {
  body: String!
  reading_time_min: Int
}
```

### 5.1 Learning & Operations Types

```graphql
type Enrollment {
  _id: ID!
  learner: User!
  course: Course!
  status: EnrollmentStatus!
  progress_percent: Float!
  completed_at: Date
  enrolled_at: Date!
  last_accessed_at: Date
}

type PaymentSession {
  _id: ID!
  learner: User!
  course: Course!
  amount: Float!
  currency: String!
  status: PaymentSessionStatus!
  expires_at: Date!
  paid_at: Date
  created_at: Date!
  updated_at: Date
}

type PaymentResult {
  session: PaymentSession!
  enrollment: Enrollment!
}

type LessonProgressItem {
  _id: ID!
  lesson: Lesson!
  is_completed: Boolean!
  last_position_sec: Int
  completed_at: Date
  updated_at: Date!
}

type CourseProgressResult {
  enrollment: Enrollment!
  sections: [SectionProgress!]!
}

type SectionProgress {
  section: Section!
  lessons: [LessonProgressItem!]!
  completed_count: Int!
  total_count: Int!
}

type Message {
  _id: ID!
  sender: User!
  receiver: User!
  course: Course!
  content: String!
  is_read: Boolean!
  moderation_status: MessageModerationStatus!
  deleted_at: Date
  sent_at: Date!
}

type Conversation {
  partner: User!
  course: Course!
  last_message: Message!
  unread_count: Int!
}

type SupportTicket {
  _id: ID!
  created_by: User!
  subject: String!
  description: String!
  category: TicketCategory!
  status: TicketStatus!
  priority: TicketPriority!
  assigned_to: User
  resolved_at: Date
  created_at: Date!
  updated_at: Date!
}

type Notification {
  _id: ID!
  user: User!
  type: NotificationType!
  title: String!
  body: String!
  ref_id: ID
  ref_type: String
  is_read: Boolean!
  read_at: Date
  expires_at: Date
  created_at: Date!
}

type AuditLog {
  _id: ID!
  actor: User!
  action: String!
  target_type: String!
  target_id: ID!
  metadata: JSON
  ip_address: String
  user_agent: String
  request_id: String!
  created_at: Date!
}
```

---

## 6. Input Contracts

```graphql
input RegisterInput {
  full_name: String!
  email: String!
  password: String!
}

input UpdateMyProfileInput {
  full_name: String
  bio: String
  avatar_url: String
}

input UserFilterInput {
  search: String
  role: Role
  is_active: Boolean
}

input CreateCourseInput {
  title: String!
  description: String!
  level: CourseLevel!
  category: CourseCategory!
  price: Float = 0
  tags: [String!]
}

input UpdateCourseInput {
  title: String
  description: String
  level: CourseLevel
  category: CourseCategory
  price: Float
  tags: [String!]
  thumbnail_url: String
  is_free_preview: Boolean
}

input CourseFilterInput {
  search: String
  category: CourseCategory
  level: CourseLevel
  priceType: PriceType = all
}

input CreateSectionInput {
  course_id: ID!
  title: String!
  description: String
}

input UpdateSectionInput {
  title: String
  description: String
}

input CreateLessonInput {
  section_id: ID!
  title: String!
  type: LessonType!
  is_free_preview: Boolean = false
  duration_min: Float
  content: LessonContentInput!
}

input LessonContentInput {
  video_url: String
  thumbnail_url: String
  duration_seconds: Int
  transcript: String
  cards: [FlashcardInput!]
  body: String
  reading_time_min: Int
}

input FlashcardInput {
  front: String!
  back: String!
}

input CreateSupportTicketInput {
  subject: String!
  description: String!
  category: TicketCategory!
}

input UpdateLessonInput {
  title: String
  is_free_preview: Boolean
  duration_min: Float
  content: LessonContentInput
}

input TicketFilterInput {
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  assigned_to: ID
}

input AuditLogFilterInput {
  actor_id: ID
  action: String
  target_type: String
  target_id: ID
  from: Date
  to: Date
}
```

Validation bắt buộc:
- `RegisterInput.password`: >= 8 ký tự, có chữ và số.
- `CreateCourseInput.title`: 10-200 ký tự.
- `CreateCourseInput.price`: `>= 0`.
- `LessonContentInput.video_url`: bắt buộc nếu `type = video`.
- `LessonContentInput.cards`: ít nhất 2 phần tử nếu `type = flashcard`.
- `LessonContentInput.body`: ít nhất 100 ký tự nếu `type = article`.
- `CreateSupportTicketInput.subject`: ít nhất 10 ký tự.
- `CreateSupportTicketInput.description`: ít nhất 20 ký tự.

---

## 7. Operation Catalogue

### 7.1 Authentication & Users

| Operation | Type | Args | Return | Access | Side effect |
|-----------|------|------|--------|--------|-------------|
| `register` | Mutation | `input: RegisterInput!` | `AuthPayload!` | Public | Set cookies |
| `login` | Mutation | `email`, `password` | `AuthPayload!` | Public | Set cookies, save refresh token |
| `logout` | Mutation | none | `SuccessResponse!` | Auth | Clear refresh token/cookies |
| `refreshToken` | Mutation | none | `RefreshTokenPayload!` | Auth cookie | New access token |
| `forgotPassword` | Mutation | `email` | `SuccessResponse!` | Public | Send reset email if user exists |
| `resetPassword` | Mutation | `token`, `newPassword` | `SuccessResponse!` | Public | Clear reset token |
| `changePassword` | Mutation | `currentPassword`, `newPassword` | `SuccessResponse!` | Auth | Invalidate old refresh token |
| `me` | Query | none | `User!` | Auth | None |
| `getMyProfile` | Query | none | `User!` | Auth | None |
| `updateMyProfile` | Mutation | `input` | `User!` | Auth | None |
| `getAllUsers` | Query | filters + pagination | `UserListResult!` | Admin | None |
| `getUserById` | Query | `id` | `User` | Admin | None |
| `updateUserRole` | Mutation | `userId`, `roles` | `User!` | Admin | Audit + notification |
| `toggleUserActive` | Mutation | `userId`, `isActive` | `User!` | Admin | Audit + notification |

```graphql
type AuthPayload {
  user: User!
  accessToken: String!
}

type RefreshTokenPayload {
  accessToken: String!
}

type UserListResult {
  users: [User!]!
  pagination: PaginationInfo!
}
```

### 7.2 Courses, Sections, Lessons

| Operation | Type | Args | Return | Access | Guard |
|-----------|------|------|--------|--------|-------|
| `getPublishedCourses` | Query | `filter`, `pagination` | `CourseListResult!` | Public | `status = published` |
| `getCourseById` | Query | `id` | `Course` | Public/Auth | Hide non-public lesson content |
| `searchCourses` | Query | `keyword`, `pagination` | `CourseListResult!` | Public | Published only |
| `getMyCourses` | Query | `status`, `pagination` | `CourseListResult!` | Instructor | Owner only |
| `createCourse` | Mutation | `input` | `Course!` | Instructor | `status = draft` |
| `updateCourse` | Mutation | `id`, `input` | `Course!` | Instructor | Owner only |
| `publishCourse` | Mutation | `id` | `Course!` | Instructor | Owner + >=1 section + every section has lesson |
| `archiveCourse` | Mutation | `id` | `Course!` | Instructor/Admin | Owner or Admin |
| `deleteCourse` | Mutation | `id` | `SuccessResponse!` | Instructor | Owner + draft + no enrollment |
| `getAllCoursesAdmin` | Query | `filter`, `status`, `pagination` | `CourseListResult!` | Admin | All statuses |
| `getCourseStats` | Query | `courseId` | `CourseStats!` | Instructor/Admin | Owner or Admin |
| `getSectionsByCourse` | Query | `courseId` | `[Section!]!` | Public/Auth | No locked content |
| `createSection` | Mutation | `input` | `Section!` | Instructor | Course owner |
| `updateSection` | Mutation | `id`, `title`, `description` | `Section!` | Instructor | Course owner |
| `reorderSections` | Mutation | `courseId`, `sectionIds` | `[Section!]!` | Instructor | Course owner |
| `deleteSection` | Mutation | `id` | `SuccessResponse!` | Instructor | Course owner + draft/no-progress safe delete |
| `getLessonsBySection` | Query | `sectionId` | `[Lesson!]!` | Public/Auth | Metadata only if locked |
| `getLessonById` | Query | `id` | `Lesson` | Auth | Enrolled/owner/admin/free preview |
| `getFreePreviewLesson` | Query | `lessonId` | `Lesson` | Public | `is_free_preview = true` |
| `createLesson` | Mutation | `input` | `Lesson!` | Instructor | Course owner |
| `updateLesson` | Mutation | `id`, `input` | `Lesson!` | Instructor | Course owner |
| `reorderLessons` | Mutation | `sectionId`, `lessonIds` | `[Lesson!]!` | Instructor | Course owner |
| `deleteLesson` | Mutation | `id` | `SuccessResponse!` | Instructor | Course owner + draft/no-progress safe delete |

```graphql
type CourseListResult {
  courses: [Course!]!
  pagination: PaginationInfo!
}

type CourseStats {
  total_enrollments: Int!
  active_enrollments: Int!
  completed_enrollments: Int!
  avg_completion_percent: Float!
  lesson_drop_off: [LessonDropOff!]!
}

type LessonDropOff {
  lesson: Lesson!
  completion_rate: Float!
}
```

### 7.3 Enrollment & Progress

| Operation | Type | Args | Return | Access | Guard |
|-----------|------|------|--------|--------|-------|
| `enrollCourse` | Mutation | `courseId` | `Enrollment!` | Learner | Course published, `price = 0`, not owner |
| `cancelEnrollment` | Mutation | `enrollmentId` | `Enrollment!` | Learner | Owner only |
| `getMyEnrollments` | Query | `status`, `pagination` | `EnrollmentListResult!` | Learner | Owner only |
| `getEnrollmentDetail` | Query | `id` | `Enrollment` | Learner | Owner only |
| `checkEnrollment` | Query | `courseId` | `Enrollment` | Learner | Owner only |
| `getCourseEnrollments` | Query | `courseId`, `pagination` | `EnrollmentListResult!` | Instructor/Admin | Owner or Admin |
| `markLessonComplete` | Mutation | `enrollmentId`, `lessonId` | `LessonProgressResult!` | Learner | Owner, video watched >=80% |
| `updateVideoPosition` | Mutation | `enrollmentId`, `lessonId`, `positionSec` | `LessonProgressItem!` | Learner | Owner, video lesson only |
| `getLessonProgress` | Query | `enrollmentId`, `lessonId` | `LessonProgressItem` | Learner | Owner |
| `getCourseProgress` | Query | `enrollmentId` | `CourseProgressResult!` | Learner | Owner |

```graphql
type EnrollmentListResult {
  enrollments: [Enrollment!]!
  pagination: PaginationInfo!
}

type LessonProgressResult {
  lessonProgress: LessonProgressItem!
  enrollment: Enrollment!
}
```

Re-enroll rule:
- Nếu tồn tại enrollment `cancelled`, API tái kích hoạt bản ghi đó.
- Reset `progress_percent = 0`, `status = active`, `completed_at = null`.
- Xóa toàn bộ `lesson_progress` của enrollment đó.
- Không tạo bản ghi enrollment thứ hai cho cùng `(learner_id, course_id)`.

### 7.4 Payment Session MVP

Payment trong MVP là flow mô phỏng để cấp quyền học khóa trả phí. Hệ thống **không** gọi ngân hàng, không xử lý thẻ, không có webhook provider thật.

| Operation | Type | Args | Return | Access | Guard/Side effect |
|-----------|------|------|--------|--------|-------------------|
| `createPaymentSession` | Mutation | `courseId: ID!` | `PaymentSession!` | Learner | Course published, `price > 0`, not owner, no active/completed enrollment; snapshot amount/currency and countdown |
| `getPaymentSession` | Query | `id: ID!` | `PaymentSession` | Learner | Owner session only; used for checkout reload/countdown |
| `confirmPaymentSession` | Mutation | `id: ID!` | `PaymentResult!` | Learner | Pending and not expired; mark paid; create/reactivate enrollment; idempotent |

Rules:

- `amount` is copied from `Course.price` when the session is created.
- Frontend must not send amount directly.
- `expires_at` controls the checkout countdown.
- If session expires, no enrollment is created.
- If session is paid successfully, Learner gets normal access to the course.
- Provider checkout, webhook, refund and revenue report stay in future scope.

### 7.5 Messages, Tickets, Notifications, Audit

| Operation | Type | Args | Return | Access | Guard/Side effect |
|-----------|------|------|--------|--------|-------------------|
| `sendMessage` | Mutation | `receiverId`, `courseId`, `content` | `Message!` | Learner/Instructor | Validate course relationship, notify receiver |
| `getConversation` | Query | `partnerId`, `courseId`, `pagination` | `MessageListResult!` | Learner/Instructor | Same course conversation |
| `getMyConversations` | Query | none | `[Conversation!]!` | Learner/Instructor | None |
| `markMessageRead` | Mutation | `messageId` | `Message!` | Learner/Instructor | Receiver only |
| `getUnreadMessageCount` | Query | none | `Int!` | Learner/Instructor | None |
| `createSupportTicket` | Mutation | `input` | `SupportTicket!` | Auth | Notify admins |
| `getMyTickets` | Query | `pagination` | `SupportTicketListResult!` | Auth | Owner only |
| `getTicketById` | Query | `id` | `SupportTicket` | Auth/Admin | Owner or Admin |
| `getAllTickets` | Query | filters + pagination | `SupportTicketListResult!` | Admin | None |
| `assignTicket` | Mutation | `ticketId`, `assignedTo` | `SupportTicket!` | Admin | Audit + notify creator |
| `resolveTicket` | Mutation | `ticketId` | `SupportTicket!` | Admin | Audit + notify creator |
| `closeTicket` | Mutation | `ticketId` | `SupportTicket!` | Admin | Only if resolved, audit |
| `getMyNotifications` | Query | `pagination` | `NotificationListResult!` | Auth | Owner only |
| `getUnreadNotificationCount` | Query | none | `Int!` | Auth | Owner only |
| `markNotificationRead` | Mutation | `id` | `Notification!` | Auth | Owner only |
| `markAllNotificationsRead` | Mutation | none | `SuccessResponse!` | Auth | Owner only |
| `getAuditLogs` | Query | filters + pagination | `AuditLogListResult!` | Admin | Read-only |
| `getAuditLogById` | Query | `id` | `AuditLog` | Admin | Read-only |

Ticket state rule:
- `open -> in_progress`: requires `assigned_to`.
- `in_progress -> resolved`: sets `resolved_at`.
- `resolved -> closed`: final state.
- MVP does not reopen closed ticket.

---

## 8. Error Catalogue

| Code | HTTP | Dùng khi | Message chuẩn |
|------|------|----------|----------------|
| `BAD_USER_INPUT` | 400 | Validation fail | Thông điệp theo field cụ thể |
| `UNAUTHENTICATED` | 401 | Chưa login/token hết hạn | "Bạn cần đăng nhập để thực hiện hành động này" |
| `FORBIDDEN` | 403 | Sai role/không phải owner | "Bạn không có quyền thực hiện hành động này" |
| `NOT_FOUND` | 404 | Không tìm thấy resource | "{Resource} không tồn tại" |
| `CONFLICT` | 409 | Trùng email, đã enroll, đã publish | Thông điệp theo nghiệp vụ |
| `PAYMENT_SESSION_EXPIRED` | 409 | Payment session hết hạn hoặc không còn hợp lệ | "Phiên thanh toán đã hết hạn. Vui lòng tạo phiên thanh toán mới." |
| `RATE_LIMITED` | 429 | Vượt giới hạn request | "Quá nhiều yêu cầu. Vui lòng thử lại sau." |
| `INTERNAL_SERVER_ERROR` | 500 | Lỗi không mong muốn | "Hệ thống đang gặp sự cố. Vui lòng thử lại sau." |

Field-level validation phải có `extensions.field` nếu lỗi gắn với một field cụ thể.

---

## 9. Security & Performance Gates

API chỉ được xem là đạt khi thỏa các gate sau:

| Gate | Mức bắt buộc |
|------|--------------|
| Auth | Resolver protected gọi `requireAuth` trước khi xử lý |
| RBAC | Mọi mutation admin/instructor/learner có role check |
| Ownership | Resource theo user/course phải check owner |
| N+1 | Nested resolver dùng DataLoader cho `User`, `Course`, `Section` |
| Query depth | Max depth = 10 |
| Query complexity | Max cost = 1000 |
| Pagination | Mọi list query có pagination và max limit |
| Introspection | Disabled ở production |
| Rate limit | Public API: 100 request/phút/IP; login: 10 lần/phút/IP |
| CSRF | Mutation/upload dùng cookie auth phải validate `X-CSRF-Token` |
| Payload | Response list thông thường <= 1MB |
| Logging | Mỗi error có `requestId`, không log password/token |

---

## 10. REST Upload Contract

### 10.1 Upload Avatar

```http
POST /api/upload/avatar
Content-Type: multipart/form-data
Cookie: accessToken=<jwt>
```

| Field | Rule |
|-------|------|
| `file` | required |
| type | `image/jpeg`, `image/png`, `image/webp` |
| max size | 2MB |
| access | Auth |

Success:

```json
{
  "success": true,
  "data": {
    "asset_id": "665a00000000000000000901",
    "url": "https://res.cloudinary.com/.../avatar.jpg",
    "public_id": "microlearning/avatars/user-id"
  }
}
```

### 10.2 Upload Thumbnail

| Field | Rule |
|-------|------|
| `file` | required |
| type | `image/jpeg`, `image/png`, `image/webp` |
| max size | 5MB |
| access | Instructor |

### 10.3 Upload Video

| Field | Rule |
|-------|------|
| `file` | required |
| type | `video/mp4`, `video/webm` |
| max size | 500MB |
| access | Instructor |

Upload API chỉ lưu file, tạo metadata và trả URL. Việc gắn URL vào lesson/course vẫn phải qua GraphQL mutation để áp dụng business rules.
Upload endpoint đồng thời tạo metadata trong `upload_assets` và trả `asset_id` để client/GraphQL attach flow có thể truy vết file.

### 10.4 REST Upload Error Envelope

```json
{
  "success": false,
  "error": {
    "code": "BAD_USER_INPUT",
    "message": "File không đúng định dạng hoặc vượt quá dung lượng cho phép",
    "field": "file"
  },
  "requestId": "req_01J..."
}
```

REST upload không trả raw provider error, storage secret, stack trace hoặc local path.

---

## 11. Operational Endpoints

Các endpoint sau phục vụ vận hành, monitoring và deployment gate. Chúng **không tính vào 71 API nghiệp vụ**.

| Endpoint | Method | Access | Mục đích | Response |
|---|---|---|---|---|
| `/health` | GET | Internal/Public safe | Liveness: app process còn chạy | `{ "status": "ok", "requestId": "..." }` |
| `/ready` | GET | Internal/Admin/Ops | Readiness: app kết nối được DB/storage/email nếu cấu hình | Component status |

`/ready` không được lộ secret, connection string hoặc thông tin hạ tầng nhạy cảm.

---

## 12. Future API Backlog

Các nhóm sau đã có BR/FR định hướng nhưng chưa thuộc 71 API MVP. Chỉ triển khai khi có API contract, data model, UI state và test/UAT riêng.

| Nhóm | Ví dụ API tương lai | Phase |
|---|---|---|
| Moderation/report | `reportContent`, `getModerationQueue`, `hideContent`, `resolveReport` | P1 |
| Engagement | `bookmarkCourse`, `createLessonNote`, `updateReminder`, `getActivityTimeline` | P1 |
| Quiz/certificate | `createQuiz`, `submitQuiz`, `getQuizResult`, `generateCertificate` | P1/P2 |
| Review/rating | `createReview`, `updateReview`, `getCourseReviews`, `hideReview` | P1 |
| Privacy data rights | `createPrivacyRequest`, `processPrivacyRequest`, `downloadDataExport` | P1/Production |
| Payment provider thật | `createProviderCheckoutSession`, `paymentWebhook`, `refundPayment`, `getRevenueReport` | P2 |
| Realtime | GraphQL subscription `messageAdded`, `notificationAdded` | P2 |

---

## 13. API Acceptance Checklist

Trước khi một API được xem là hoàn tất:

- [ ] Có schema type/input/return rõ ràng.
- [ ] Có role + ownership rule.
- [ ] Có validation rule và error code.
- [ ] Có pagination nếu trả danh sách.
- [ ] Có side-effect rõ: notification, audit, denormalization, cache invalidation.
- [ ] Có ít nhất 1 positive test và 1 negative test.
- [ ] Có request/response example trong [API-Examples.md](./API-Examples.md) hoặc file test.
- [ ] Có traceability trong [API-Traceability-Matrix.md](./API-Traceability-Matrix.md).
- [ ] Không làm lệch Business Rules hiện hành.
