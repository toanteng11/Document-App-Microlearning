# Authorization Matrix

> **Mục đích:** Chuẩn hóa role/ownership guard cho từng GraphQL operation và REST upload endpoint.  
> **Nguyên tắc:** UI ẩn nút chỉ là hỗ trợ; server luôn enforce authorization.

---

## 1. Guards

| Guard | Mô tả |
|---|---|
| `Public` | Không cần đăng nhập |
| `Auth` | Bắt buộc đăng nhập |
| `Learner` | User có role `learner` |
| `Instructor` | User có role `instructor` |
| `Admin` | User có role `admin` |
| `OwnerCourse` | Actor là instructor sở hữu course |
| `OwnerEnrollment` | Actor là learner sở hữu enrollment |
| `OwnerTicket` | Actor tạo ticket |
| `MessageParticipant` | Actor là sender/receiver hợp lệ trong course |

---

## 2. Auth & Users

| Operation | Guard | Ownership/Rule | Audit |
|---|---|---|---|
| `register` | Public | Creates learner only | No |
| `login` | Public | Blocks inactive user | Security log |
| `logout` | Auth | Current session | No |
| `refreshToken` | Auth cookie | Active refresh token | Security log on fail |
| `forgotPassword` | Public | Safe response always | Security log |
| `resetPassword` | Public | Valid one-time token | Security log |
| `changePassword` | Auth | Current user only | Security log |
| `me` | Auth | Current user | No |
| `getMyProfile` | Auth | Current user | No |
| `updateMyProfile` | Auth | Current user, allowed fields only | No |
| `getAllUsers` | Admin | All users | No |
| `getUserById` | Admin | Any user | No |
| `updateUserRole` | Admin | Cannot remove own last admin | Yes |
| `toggleUserActive` | Admin | Cannot lock self | Yes |

---

## 3. Courses, Sections, Lessons

| Operation | Guard | Ownership/Rule | Audit |
|---|---|---|---|
| `getPublishedCourses` | Public | Published only | No |
| `getCourseById` | Public/Auth | Draft visible only owner/admin; content locked if not enrolled | No |
| `searchCourses` | Public | Published only | No |
| `getMyCourses` | Instructor | Own courses | No |
| `getAllCoursesAdmin` | Admin | All courses | No |
| `getCourseStats` | Instructor/Admin | Owner or admin | No |
| `createCourse` | Instructor | Actor is instructor | No |
| `updateCourse` | Instructor | Owner only | No |
| `publishCourse` | Instructor | Owner + publish rules | Optional/Yes in production |
| `archiveCourse` | Instructor/Admin | Owner or admin | Yes if admin/destructive |
| `deleteCourse` | Instructor | Owner + draft + no enrollment | Yes |
| `getSectionsByCourse` | Public/Auth | No locked content | No |
| `createSection` | Instructor | Course owner | No |
| `updateSection` | Instructor | Course owner | No |
| `reorderSections` | Instructor | Course owner | No |
| `deleteSection` | Instructor | Course owner | Yes optional |
| `getLessonsBySection` | Public/Auth | Metadata only if locked | No |
| `getLessonById` | Auth/Public preview | Enrolled/owner/admin/free preview | No |
| `getFreePreviewLesson` | Public | `is_free_preview = true` | No |
| `createLesson` | Instructor | Course owner | No |
| `updateLesson` | Instructor | Course owner | No |
| `reorderLessons` | Instructor | Course owner | No |
| `deleteLesson` | Instructor | Course owner | Yes optional |

---

## 4. Enrollment & Progress

| Operation | Guard | Ownership/Rule | Audit |
|---|---|---|---|
| `enrollCourse` | Learner | Published, free, not owner, no active duplicate | No |
| `createPaymentSession` | Learner | Published, paid, not owner, no active duplicate | No |
| `getPaymentSession` | Learner | Owner payment session | No |
| `confirmPaymentSession` | Learner | Owner payment session, pending, not expired | No |
| `cancelEnrollment` | Learner | Owner enrollment | No |
| `getMyEnrollments` | Learner | Current learner | No |
| `getEnrollmentDetail` | Learner | Owner enrollment | No |
| `checkEnrollment` | Learner | Current learner + course | No |
| `getCourseEnrollments` | Instructor/Admin | Course owner or admin | No |
| `markLessonComplete` | Learner | Owner enrollment + lesson in course | No |
| `updateVideoPosition` | Learner | Owner enrollment + video lesson | No |
| `getLessonProgress` | Learner | Owner enrollment | No |
| `getCourseProgress` | Learner | Owner enrollment | No |

---

## 5. Messages, Tickets, Notifications, Audit

| Operation | Guard | Ownership/Rule | Audit |
|---|---|---|---|
| `sendMessage` | Learner/Instructor | Valid course relationship | No |
| `getConversation` | Learner/Instructor | Valid course relationship | No |
| `getMyConversations` | Learner/Instructor | Current user only | No |
| `markMessageRead` | Learner/Instructor | Receiver only | No |
| `getUnreadMessageCount` | Learner/Instructor | Current user only | No |
| `createSupportTicket` | Auth | Current user | No |
| `getMyTickets` | Auth | Current user | No |
| `getTicketById` | Auth/Admin | Owner or admin | No |
| `getAllTickets` | Admin | All tickets | No |
| `assignTicket` | Admin | Assignee valid | Yes |
| `resolveTicket` | Admin | Assigned ticket | Yes |
| `closeTicket` | Admin | Resolved ticket | Yes |
| `getMyNotifications` | Auth | Current user only | No |
| `getUnreadNotificationCount` | Auth | Current user only | No |
| `markNotificationRead` | Auth | Owner notification | No |
| `markAllNotificationsRead` | Auth | Current user only | No |
| `getAuditLogs` | Admin | Read-only | No |
| `getAuditLogById` | Admin | Read-only | No |

---

## 6. REST Upload

| Endpoint | Guard | Ownership/Rule |
|---|---|---|
| `POST /api/upload/avatar` | Auth | Current user only |
| `POST /api/upload/thumbnail` | Instructor | Must be used later by owned course mutation |
| `POST /api/upload/video` | Instructor | Must be used later by owned lesson mutation |

---

## 7. Implementation Notes

| Case | Rule |
|---|---|
| Multi-role user | Allow operation if user has required role and ownership rule passes |
| Admin override | Only where matrix says Admin; do not assume admin can execute learner progress mutation |
| Owner checks | Must query DB from service; never trust client-provided owner IDs |
| Audit failure | Fail admin destructive/security mutation |
| Locked user | Any protected operation should fail if `is_active = false` |
