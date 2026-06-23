# GraphQL Client Spec - Frontend

> **Mục đích:** Chuẩn hóa cách frontend gọi GraphQL, cache dữ liệu, xử lý lỗi và upload REST.  
> **Nguồn:** `../04-api-system/API-Contract-GraphQL.md`, `../08-backend-implementation/GraphQL-Schema-Final.md`.

---

## 1. Apollo Client Setup

Required settings:

| Setting | Value |
|---|---|
| URI | `/graphql` or env `VITE_GRAPHQL_URL` |
| credentials | `include` |
| default fetch policy | `cache-first` for read-heavy, `network-only` for admin critical filters if needed |
| error link | Map GraphQL/network errors to app error model |
| auth link | No bearer token in browser production; cookies sent automatically |
| retry link | Optional for network errors, not for mutations unless idempotent |

Client config must not read access token from localStorage/sessionStorage.

---

## 2. Error Mapping

Frontend error model:

```ts
type AppError = {
  code: string;
  message: string;
  field?: string;
  requestId?: string;
};
```

Mapping:

| GraphQL code | UI behavior |
|---|---|
| `BAD_USER_INPUT` | Field error if `field`, otherwise inline form alert |
| `UNAUTHENTICATED` | Redirect to login with `next` |
| `FORBIDDEN` | 403 page or hide action |
| `NOT_FOUND` | Not found/empty state |
| `CONFLICT` | Inline domain message |
| `PAYMENT_SESSION_EXPIRED` | Payment checkout expired state with retry/create new session CTA |
| `RATE_LIMITED` | Toast and disable retry briefly |
| `INTERNAL_SERVER_ERROR` | Safe fallback message with requestId |

---

## 3. Fragments

Recommended fragments:

```graphql
fragment UserSummary on User {
  _id
  full_name
  avatar_url
  roles
  is_active
}

fragment CourseCardFields on Course {
  _id
  title
  description
  thumbnail_url
  price
  level
  category
  status
  total_lessons
  total_duration_min
  enrollment_count
  instructor { _id full_name avatar_url }
}

fragment LessonSummary on Lesson {
  _id
  title
  type
  order
  is_free_preview
  duration_min
}

fragment PaginationFields on PaginationInfo {
  total
  page
  limit
  totalPages
  hasNextPage
  hasPrevPage
}
```

---

## 4. Screen Operation Mapping

| Screen | Query | Mutation |
|---|---|---|
| Login | none | `login` |
| Register | none | `register` |
| Forgot/Reset | none | `forgotPassword`, `resetPassword` |
| Home | `getPublishedCourses` | none |
| Course Search | `searchCourses` or `getPublishedCourses` | none |
| Course Detail | `getCourseById`, `checkEnrollment` | `enrollCourse` |
| Profile | `getMyProfile` | `updateMyProfile`, avatar upload |
| Notifications | `getMyNotifications` | `markNotificationRead`, `markAllNotificationsRead` |
| Learner Dashboard | `getMyEnrollments`, unread counts | none |
| Learning View | `getLessonById`, `getLessonProgress` | `updateVideoPosition`, `markLessonComplete` |
| Course Progress | `getCourseProgress` | none |
| Instructor Courses | `getMyCourses` | `archiveCourse`, `deleteCourse` |
| Course Studio | `getCourseById`, `getSectionsByCourse` | course/section/lesson mutations, `publishCourse` |
| Admin Users | `getAllUsers` | `updateUserRole`, `toggleUserActive` |
| Admin Tickets | `getAllTickets`, `getTicketById` | `assignTicket`, `resolveTicket`, `closeTicket` |
| Audit | `getAuditLogs`, `getAuditLogById` | none |

---

## 5. Cache Policy

| Operation group | Fetch policy | Cache update |
|---|---|---|
| Auth `me` | `network-only` on app boot | Write current user |
| Catalog list | `cache-and-network` | Pagination merge optional |
| Course detail | `cache-first` + refetch after publish/archive | Entity normalized by `_id` |
| Admin tables | `network-only` or `cache-and-network` | Refetch after mutation |
| Notifications count | `cache-and-network` / polling | Update after mark read |
| Messages | `cache-and-network` + polling | Append sent message |
| Learning progress | `cache-and-network` | Update progress after mark complete |

Polling:
- Messages/notifications MVP can poll every 30-60 seconds.
- Avoid polling admin tables by default.

---

## 6. Mutation UX Rules

| Mutation | UI behavior |
|---|---|
| `login/register` | Disable submit while loading |
| `updateMyProfile` | Optimistic optional; refetch profile on success |
| `publishCourse` | No optimistic; show checklist errors |
| `archiveCourse/deleteCourse` | Confirm modal, no optimistic |
| `enrollCourse` | Use only for free course; no optimistic if enrollment state uncertain; refetch enrollment |
| `createPaymentSession` | Navigate to `/payments/:sessionId`; use returned `expires_at` for countdown |
| `confirmPaymentSession` | On success write enrollment/cache and redirect to learning/progress |
| `updateVideoPosition` | Debounced/background; no toast on success |
| `markLessonComplete` | Update progress immediately after success |
| `sendMessage` | Optimistic append allowed if temp ID handled |
| `assign/resolve/closeTicket` | Refetch ticket/list; audit is server concern |

---

## 7. REST Upload Client

Upload function:

```ts
uploadFile({ endpoint, file, onProgress }): Promise<{ asset_id: string; url: string; public_id: string }>
```

Rules:
- Use `credentials: "include"`.
- Validate type/size before request.
- Surface server `requestId` on error.
- Attach URL through GraphQL mutation after upload success and keep `asset_id` for retry/debug context.

---

## 8. Generated Types

Recommendation:
- Use GraphQL Code Generator when backend schema is available.
- If not, keep local TypeScript types aligned with `GraphQL-Schema-Final.md`.

Critical:
- Do not hand-write field names differently from schema.
- Snake_case API fields stay snake_case in GraphQL response; map to UI display layer only if needed.

---

## 9. GraphQL Client Checklist

- [ ] `credentials: "include"` configured.
- [ ] Error map covers all error codes.
- [ ] Route guard handles `UNAUTHENTICATED`.
- [ ] Pagination variables used for list screens.
- [ ] Mutations define refetch/cache update behavior.
- [ ] Upload uses REST client, not GraphQL.
- [ ] No token stored in localStorage.
