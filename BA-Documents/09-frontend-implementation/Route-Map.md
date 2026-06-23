# Route Map - Frontend

> **Mục đích:** Map toàn bộ `SCR-*` sang URL, layout, guard, API chính và redirect rule.  
> **Nguồn:** `../05-ui-ux/Screen-List.md`, `../08-backend-implementation/Authorization-Matrix.md`.

---

## 1. Route Guards

| Guard | Rule |
|---|---|
| `publicOnly` | Nếu đã đăng nhập thì redirect dashboard theo role |
| `optionalAuth` | Public xem được, auth user có thêm action |
| `authRequired` | Chưa đăng nhập redirect `/login?next=<path>` |
| `roleRequired(["learner"])` | Cần role learner |
| `roleRequired(["instructor"])` | Cần role instructor |
| `roleRequired(["admin"])` | Cần role admin |
| `ownerResolvedByAPI` | UI gọi API, server quyết định owner/permission |

Dashboard redirect:

| Role ưu tiên | Redirect |
|---|---|
| admin | `/admin` |
| instructor | `/instructor` |
| learner | `/learn` |

Nếu user nhiều role, hiển thị role switcher hoặc ưu tiên theo bảng trên.

---

## 2. Public/Auth Routes

| Screen | Route | Layout | Guard | API chính |
|---|---|---|---|---|
| `SCR-AUTH-01` Login | `/login` | PublicLayout | publicOnly | `login` |
| `SCR-AUTH-02` Register | `/register` | PublicLayout | publicOnly | `register` |
| `SCR-AUTH-03` Forgot Password | `/forgot-password` | PublicLayout | publicOnly | `forgotPassword` |
| `SCR-AUTH-04` Reset Password | `/reset-password?token=` | PublicLayout | publicOnly | `resetPassword` |
| `SCR-CMN-01` Home | `/` | PublicLayout | optionalAuth | `getPublishedCourses` |
| `SCR-CMN-02` Search | `/courses` | PublicLayout | optionalAuth | `searchCourses`, `getPublishedCourses` |
| `SCR-CMN-03` Course Detail | `/courses/:courseId` | PublicLayout | optionalAuth | `getCourseById`, `checkEnrollment`, `enrollCourse`, `createPaymentSession` |
| `SCR-PAY-01` Mock Payment Checkout | `/payments/:sessionId` | AppLayout | learnerRequired | `getPaymentSession`, `confirmPaymentSession` |
| `SCR-CMN-04` Profile | `/profile` | AppLayout | authRequired | `getMyProfile`, `updateMyProfile` |
| `SCR-CMN-05` Notifications | `/notifications` | AppLayout | authRequired | `getMyNotifications`, `markNotificationRead` |

---

## 3. Learner Routes

| Screen | Route | Layout | Guard | API chính |
|---|---|---|---|---|
| `SCR-LRN-01` Dashboard | `/learn` | LearnerLayout | learner | `getMyEnrollments`, `getUnreadNotificationCount` |
| `SCR-LRN-02` My Courses | `/learn/courses` | LearnerLayout | learner | `getMyEnrollments` |
| `SCR-LRN-03` Video Player | `/learn/enrollments/:enrollmentId/lessons/:lessonId/video` | LearnerLayout | learner | `getLessonById`, `getLessonProgress`, `updateVideoPosition`, `markLessonComplete` |
| `SCR-LRN-04` Flashcard Player | `/learn/enrollments/:enrollmentId/lessons/:lessonId/flashcards` | LearnerLayout | learner | `getLessonById`, `markLessonComplete` |
| `SCR-LRN-05` Article Reader | `/learn/enrollments/:enrollmentId/lessons/:lessonId/article` | LearnerLayout | learner | `getLessonById`, `markLessonComplete` |
| `SCR-LRN-06` Course Progress | `/learn/enrollments/:enrollmentId/progress` | LearnerLayout | learner | `getCourseProgress` |
| `SCR-LRN-07` Inbox | `/learn/messages` | LearnerLayout | learner | `getMyConversations`, `getConversation`, `sendMessage` |
| `SCR-LRN-08` Create Ticket | `/support/new` | AppLayout | authRequired | `createSupportTicket` |
| `SCR-LRN-09` My Tickets | `/support/my` | AppLayout | authRequired | `getMyTickets` |

---

## 4. Instructor Routes

| Screen | Route | Layout | Guard | API chính |
|---|---|---|---|---|
| `SCR-INS-01` Dashboard | `/instructor` | InstructorLayout | instructor | `getMyCourses`, `getUnreadMessageCount` |
| `SCR-INS-02` My Courses | `/instructor/courses` | InstructorLayout | instructor | `getMyCourses` |
| `SCR-INS-03` Create Course | `/instructor/courses/new` | InstructorLayout | instructor | `createCourse`, upload thumbnail |
| `SCR-INS-04` Edit Course | `/instructor/courses/:courseId/edit` | InstructorLayout | instructor + owner API | `getCourseById`, `updateCourse` |
| `SCR-INS-05` Manage Content | `/instructor/courses/:courseId/content` | InstructorLayout | instructor + owner API | section/lesson queries, `publishCourse` |
| `SCR-INS-06` Video Lesson Editor | `/instructor/lessons/:lessonId/video` | InstructorLayout | instructor + owner API | `updateLesson`, upload video |
| `SCR-INS-07` Flashcard Lesson Editor | `/instructor/lessons/:lessonId/flashcards` | InstructorLayout | instructor + owner API | `updateLesson` |
| `SCR-INS-08` Article Lesson Editor | `/instructor/lessons/:lessonId/article` | InstructorLayout | instructor + owner API | `updateLesson` |
| `SCR-INS-09` Course Stats | `/instructor/courses/:courseId/stats` | InstructorLayout | instructor + owner API | `getCourseStats` |
| `SCR-INS-10` Messages | `/instructor/messages` | InstructorLayout | instructor | `getMyConversations`, `getConversation`, `sendMessage` |
| `SCR-INS-11` Create Ticket | `/instructor/support/new` | InstructorLayout | instructor | `createSupportTicket` |

Create lesson routes:
- New video: `/instructor/courses/:courseId/sections/:sectionId/lessons/new/video`
- New flashcard: `/instructor/courses/:courseId/sections/:sectionId/lessons/new/flashcards`
- New article: `/instructor/courses/:courseId/sections/:sectionId/lessons/new/article`

---

## 5. Admin Routes

| Screen | Route | Layout | Guard | API chính |
|---|---|---|---|---|
| `SCR-ADM-01` Dashboard | `/admin` | AdminLayout | admin | admin dashboard queries |
| `SCR-ADM-02` Users | `/admin/users` | AdminLayout | admin | `getAllUsers` |
| `SCR-ADM-03` User Detail | `/admin/users/:userId` | AdminLayout | admin | `getUserById`, `updateUserRole`, `toggleUserActive` |
| `SCR-ADM-04` Courses | `/admin/courses` | AdminLayout | admin | `getAllCoursesAdmin` |
| `SCR-ADM-05` Course Detail | `/admin/courses/:courseId` | AdminLayout | admin | `getCourseById`, `archiveCourse` |
| `SCR-ADM-06` Tickets | `/admin/tickets` | AdminLayout | admin | `getAllTickets` |
| `SCR-ADM-07` Ticket Detail | `/admin/tickets/:ticketId` | AdminLayout | admin | `getTicketById`, `assignTicket`, `resolveTicket`, `closeTicket` |
| `SCR-ADM-08` Audit Log | `/admin/audit-logs` | AdminLayout | admin | `getAuditLogs`, `getAuditLogById` |

---

## 6. Route Error States

| State | UI |
|---|---|
| 404 route | Minimal not found page with dashboard/home CTA |
| 401 | Redirect login with `next` |
| 403 | Forbidden page with role-specific CTA |
| Entity not found | Page-level empty/error state |
| Locked account | Logout, show locked message at login |

---

## 7. Navigation Rules

| Actor | Primary nav |
|---|---|
| Guest | Home, Courses, Login/Register |
| Learner | Dashboard, My Courses, Messages, Tickets, Notifications |
| Instructor | Dashboard, My Courses, Messages, Support |
| Admin | Dashboard, Users, Courses, Tickets, Audit |

Nav item hidden if actor lacks permission. Paid course enrollment uses mock payment checkout in MVP; real provider checkout remains hidden until future scope is enabled.
