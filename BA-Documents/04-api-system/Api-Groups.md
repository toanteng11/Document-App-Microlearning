# API Groups - Microlearning App

> **Mục đích:** Liệt kê toàn bộ API theo module, phase, quyền truy cập, guard nghiệp vụ và side effect để Backend, Frontend và QA dùng chung khi triển khai.  
> **Kiến trúc API:** GraphQL là API nghiệp vụ chính qua `POST /graphql`; REST chỉ dùng upload file.  
> **Phiên bản:** 1.1 | **Ngày cập nhật:** 22/06/2026 | **Tác giả:** Business Analyst

---

## 1. API Scope

| Hạng mục | Giá trị |
|---|---:|
| Tổng API nghiệp vụ | 71 |
| GraphQL operations | 68 = 31 Query + 37 Mutation |
| REST upload endpoints | 3 |
| GraphQL endpoint | `POST /graphql` |
| REST upload base | `/api/upload/*` |
| Realtime | MVP dùng polling; chưa dùng GraphQL Subscription |
| Payment | Paid course dùng payment session mô phỏng trong MVP; provider/ngân hàng thật là future |

Operational endpoints như `GET /health` và `GET /ready` được mô tả trong [API-Contract-GraphQL.md](./API-Contract-GraphQL.md), nhưng **không tính vào 71 API nghiệp vụ**.

---

## 2. Quy Ước

### 2.1. Loại API

| Ký hiệu | Ý nghĩa |
|---|---|
| Query | GraphQL Query, chỉ đọc dữ liệu |
| Mutation | GraphQL Mutation, tạo/sửa/trạng thái dữ liệu |
| REST POST | REST multipart upload |

### 2.2. Phase

| Phase | Ý nghĩa |
|---|---|
| MVP | Có trong phạm vi code hiện tại |
| P1 | Requirement đã định hướng, cần API/UI/test chi tiết trước khi code |
| P2 | Roadmap tương lai |

### 2.3. Quyền

| Ký hiệu | Ý nghĩa |
|---|---|
| Public | Không cần đăng nhập |
| Auth | Người dùng đã đăng nhập |
| Learner | User có role `learner` |
| Instructor | User có role `instructor` |
| Admin | User có role `admin` |
| System | Tác nhân tự động nội bộ |

### 2.4. Guard Cốt Lõi

| Guard | Ý nghĩa |
|---|---|
| `OwnerCourse` | Instructor sở hữu course |
| `OwnerEnrollment` | Learner sở hữu enrollment |
| `OwnerTicket` | User tạo ticket |
| `MessageParticipant` | Sender/receiver hợp lệ trong course |
| `AdminAudit` | Hành động admin/security phải ghi audit |

---

## 3. Nhóm 1 - Authentication

> Module M2 - quản lý người dùng và phiên đăng nhập.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 1 | `register` | Mutation | MVP | Public | Email unique, tạo role `learner` | Set auth cookies, tạo refresh token |
| 2 | `login` | Mutation | MVP | Public | Email/password đúng, user active | Set auth cookies, tạo refresh token |
| 3 | `logout` | Mutation | MVP | Auth | Session hiện tại | Revoke refresh token, clear cookies |
| 4 | `refreshToken` | Mutation | MVP | Auth cookie | Refresh token còn hạn/chưa revoke | Issue access token mới, rotate nếu bật |
| 5 | `forgotPassword` | Mutation | MVP | Public | Response an toàn, không lộ email tồn tại | Tạo reset token hash, gửi email nếu hợp lệ |
| 6 | `resetPassword` | Mutation | MVP | Public | Reset token one-time, chưa hết hạn | Đổi password, revoke refresh tokens |
| 7 | `changePassword` | Mutation | MVP | Auth | Đúng current password | Revoke refresh tokens cũ |
| 8 | `me` | Query | MVP | Auth | Current user active | Không |

---

## 4. Nhóm 2 - Users

> Module M2 - hồ sơ cá nhân và quản trị tài khoản.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 9 | `getMyProfile` | Query | MVP | Auth | Current user | Không |
| 10 | `updateMyProfile` | Mutation | MVP | Auth | Current user, allowed fields only | Attach avatar asset nếu có |
| 11 | `uploadAvatar` | REST POST | MVP | Auth | Current user, image allowlist, max 2MB | Tạo `upload_assets` |
| 12 | `getAllUsers` | Query | MVP | Admin | Phân trang, filter role/status/search | Không |
| 13 | `getUserById` | Query | MVP | Admin | User tồn tại | Không |
| 14 | `updateUserRole` | Mutation | MVP | Admin | Không làm mất admin cuối cùng | Audit + notification |
| 15 | `toggleUserActive` | Mutation | MVP | Admin | Không self-lock | Revoke tokens nếu lock, audit + notification |

---

## 5. Nhóm 3 - Courses

> Module M1 - tạo, chỉnh sửa, publish, archive và tìm kiếm khóa học.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 16 | `getPublishedCourses` | Query | MVP | Public | Chỉ `status=published`, phân trang | Không |
| 17 | `getCourseById` | Query | MVP | Public/Auth | Draft chỉ owner/admin; khóa lesson content nếu chưa có quyền | Không |
| 18 | `searchCourses` | Query | MVP | Public | Published only, keyword trim/max length | Không |
| 19 | `getMyCourses` | Query | MVP | Instructor | Owner courses | Không |
| 20 | `createCourse` | Mutation | MVP | Instructor | Tạo `status=draft`, validate input | Không |
| 21 | `updateCourse` | Mutation | MVP | Instructor | `OwnerCourse`, không sửa service-owned fields | Attach thumbnail asset nếu có |
| 22 | `publishCourse` | Mutation | MVP | Instructor | Owner + >=1 section + mọi section có lesson | Recompute counters, notify instructor, audit theo policy |
| 23 | `archiveCourse` | Mutation | MVP | Instructor/Admin | Owner hoặc Admin; giữ enrollment/progress | Audit nếu admin/destructive, notify owner |
| 24 | `deleteCourse` | Mutation | MVP | Instructor | Owner + draft + no enrollment | Delete tree draft, cleanup draft assets, audit |
| 25 | `uploadCourseThumbnail` | REST POST | MVP | Instructor | Image allowlist, max 5MB | Tạo `upload_assets` |
| 26 | `getAllCoursesAdmin` | Query | MVP | Admin | All statuses, filter status/instructor/category | Không |
| 27 | `getCourseStats` | Query | MVP | Instructor/Admin | Owner hoặc Admin | Không |

---

## 6. Nhóm 4 - Sections

> Module M1 - quản lý cấu trúc chương học.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 28 | `getSectionsByCourse` | Query | MVP | Public/Auth | Không trả locked lesson content | Không |
| 29 | `createSection` | Mutation | MVP | Instructor | `OwnerCourse`, auto next order | Recompute course counters |
| 30 | `updateSection` | Mutation | MVP | Instructor | `OwnerCourse` | Không |
| 31 | `reorderSections` | Mutation | MVP | Instructor | Full current section id list, no duplicate | Bulk update order |
| 32 | `deleteSection` | Mutation | MVP | Instructor | Owner + draft/no-progress safe delete | Cleanup draft lessons/assets nếu an toàn |

---

## 7. Nhóm 5 - Lessons

> Module M1 - quản lý bài học `video`, `flashcard`, `article`.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 33 | `getLessonsBySection` | Query | MVP | Public/Auth | Metadata nếu locked; content chỉ khi có quyền | Không |
| 34 | `getLessonById` | Query | MVP | Auth/Public preview | Enrolled learner, owner, admin hoặc free preview | Tạo/đọc progress nếu learner mở bài tùy implementation |
| 35 | `getFreePreviewLesson` | Query | MVP | Public | `is_free_preview=true` | Không |
| 36 | `createLesson` | Mutation | MVP | Instructor | `OwnerCourse`, validate content by type | Recompute course totals, attach asset nếu video |
| 37 | `updateLesson` | Mutation | MVP | Instructor | `OwnerCourse`, safe content update | Recompute totals, attach asset nếu có |
| 38 | `reorderLessons` | Mutation | MVP | Instructor | Full current lesson id list, no duplicate | Bulk update order |
| 39 | `deleteLesson` | Mutation | MVP | Instructor | Owner + draft/no-progress safe delete | Recompute totals, cleanup draft asset |
| 40 | `uploadVideo` | REST POST | MVP | Instructor | Video allowlist, max 500MB | Tạo `upload_assets` |

---

## 8. Nhóm 6 - Enrollments

> Module M3 - đăng ký học và quyền truy cập course.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 41 | `enrollCourse` | Mutation | MVP | Learner | Course published, `price=0`, không duplicate active/completed | Tạo/reactivate enrollment, notify learner |
| 42 | `cancelEnrollment` | Mutation | MVP | Learner | `OwnerEnrollment`, idempotent theo policy | Giữ enrollment/progress |
| 43 | `getMyEnrollments` | Query | MVP | Learner | Current learner, filter status, pagination | Không |
| 44 | `getEnrollmentDetail` | Query | MVP | Learner | `OwnerEnrollment` | Không |
| 45 | `checkEnrollment` | Query | MVP | Learner | Current learner + course | Không |
| 46 | `getCourseEnrollments` | Query | MVP | Instructor/Admin | `OwnerCourse` hoặc Admin | Không |

`enrollCourse` chỉ dùng cho course miễn phí. Course `price > 0` phải đi qua payment session mô phỏng ở Nhóm 6.1.

### 8.1 Nhóm 6.1 - Payment Session MVP

> Module M3 - checkout mô phỏng cho khóa trả phí, chưa tích hợp ngân hàng/provider thật.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 47 | `createPaymentSession` | Mutation | MVP | Learner | Course published, `price > 0`, không duplicate active/completed, not owner | Tạo session pending có amount/currency/expires_at |
| 48 | `getPaymentSession` | Query | MVP | Learner | Owner payment session | Trả checkout state/countdown |
| 49 | `confirmPaymentSession` | Mutation | MVP | Learner | Session pending, chưa expired, owner | Mark paid, tạo/reactivate enrollment, notify learner |

---

## 9. Nhóm 7 - Lesson Progress

> Module M3 - ghi nhận tiến độ học.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 50 | `markLessonComplete` | Mutation | MVP | Learner | `OwnerEnrollment`, lesson thuộc course; video >=80% | Upsert progress, tính lại enrollment, notify nếu complete |
| 51 | `updateVideoPosition` | Mutation | MVP | Learner | `OwnerEnrollment`, video lesson, `positionSec>=0` | Upsert progress, cập nhật `last_position_sec` |
| 52 | `getLessonProgress` | Query | MVP | Learner | `OwnerEnrollment` | Không |
| 53 | `getCourseProgress` | Query | MVP | Learner | `OwnerEnrollment` | Không |

---

## 10. Nhóm 8 - Messages

> Module M6 - tin nhắn trực tiếp giữa Learner và Instructor trong phạm vi course.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 54 | `sendMessage` | Mutation | MVP | Learner/Instructor | `MessageParticipant`, content 1-2000 chars | Tạo message, notify receiver |
| 55 | `getConversation` | Query | MVP | Learner/Instructor | `MessageParticipant`, pagination | Không |
| 56 | `getMyConversations` | Query | MVP | Learner/Instructor | Current user | Không |
| 57 | `markMessageRead` | Mutation | MVP | Learner/Instructor | Receiver only, idempotent | Cập nhật `is_read/read_at` |
| 58 | `getUnreadMessageCount` | Query | MVP | Learner/Instructor | Current user | Không |

Admin không đọc message tùy tiện. Report/visibility moderation là P1/future API.

---

## 11. Nhóm 9 - Support Tickets

> Module M8 - hỗ trợ người dùng và vận hành.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 59 | `createSupportTicket` | Mutation | MVP | Auth | Validate subject/description/category | Tạo ticket `open`, notify admin |
| 60 | `getMyTickets` | Query | MVP | Auth | Current user, pagination | Không |
| 61 | `getTicketById` | Query | MVP | Auth/Admin | Owner hoặc Admin | Không |
| 62 | `getAllTickets` | Query | MVP | Admin | Filter status/priority/category/assignee | Không |
| 63 | `assignTicket` | Mutation | MVP | Admin | Assignee là admin trong MVP | Status `in_progress`, audit + notify creator |
| 64 | `resolveTicket` | Mutation | MVP | Admin | Ticket đã assigned/in_progress | Set `resolved_at`, audit + notify creator |
| 65 | `closeTicket` | Mutation | MVP | Admin | Chỉ từ `resolved`; closed là final | Audit + notify creator |

---

## 12. Nhóm 10 - Notifications

> Module M8 - thông báo hệ thống theo người dùng.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 66 | `getMyNotifications` | Query | MVP | Auth | Owner only, pagination | Không |
| 67 | `getUnreadNotificationCount` | Query | MVP | Auth | Owner only | Không |
| 68 | `markNotificationRead` | Mutation | MVP | Auth | Owner notification, idempotent | Set `is_read/read_at` |
| 69 | `markAllNotificationsRead` | Mutation | MVP | Auth | Current user | Bulk mark read |

Notification cũ được purge bằng job/TTL theo retention, không có user delete trong MVP.

---

## 13. Nhóm 11 - Audit Logs

> Module M8 - nhật ký hệ thống phục vụ điều tra và vận hành.

| # | API | Loại | Phase | Quyền | Guard/Rule chính | Side effect |
|---:|---|---|---|---|---|---|
| 70 | `getAuditLogs` | Query | MVP | Admin | Read-only, filter actor/action/target/time | Không |
| 71 | `getAuditLogById` | Query | MVP | Admin | Read-only | Không |

Không có API update/delete audit log.

---

## 14. Tổng Hợp API

| Nhóm | Số API | Query | Mutation | REST |
|---|---:|---:|---:|---:|
| Authentication | 8 | 1 | 7 | 0 |
| Users | 7 | 3 | 3 | 1 |
| Courses | 12 | 6 | 5 | 1 |
| Sections | 5 | 1 | 4 | 0 |
| Lessons | 8 | 3 | 4 | 1 |
| Enrollments | 6 | 4 | 2 | 0 |
| Payment Session MVP | 3 | 1 | 2 | 0 |
| Lesson Progress | 4 | 2 | 2 | 0 |
| Messages | 5 | 3 | 2 | 0 |
| Support Tickets | 7 | 3 | 4 | 0 |
| Notifications | 4 | 2 | 2 | 0 |
| Audit Logs | 2 | 2 | 0 | 0 |
| **Tổng** | **71** | **31** | **37** | **3** |

---

## 15. Ma Trận Quyền Theo Nhóm

| Nhóm API | Public | Auth | Learner | Instructor | Admin | Ghi chú |
|---|---|---|---|---|---|---|
| Authentication | Yes | Yes | Yes | Yes | Yes | Public cho register/login/reset; Auth cho logout/change/me |
| Users | No | Profile | Profile | Profile | Full | Upload avatar là Auth |
| Courses | Catalog | View | View/enroll context | Owner CRUD | Full read/archive | Admin không tự động được mutation learner progress |
| Sections | Read metadata | Read metadata | Read metadata | Owner CRUD | Read via course/admin | Locked content không lộ |
| Lessons | Free preview | Guarded read | Enrolled read | Owner CRUD | Admin read | Full content theo rule |
| Enrollments | No | No | Own | Course owner read | Full read | Enroll chỉ Learner |
| Payment Session MVP | No | No | Own checkout | No | No | Không tích hợp provider/ngân hàng thật |
| Progress | No | No | Own | No | Read via analytics only | Mutation progress không dành cho Admin |
| Messages | No | No | Participant | Participant | No | Admin chỉ xem khi có report/future policy |
| Tickets | No | Create/read own | Own | Own | Full workflow | Auth user đều tạo ticket được |
| Notifications | No | Own | Own | Own | Own | Không lộ cross-user |
| Audit Logs | No | No | No | No | Read-only | Append-only |

---

## 16. Future API Backlog Không Thuộc 71 API MVP

| Nhóm | API tương lai cần thiết | Phase | Lý do chưa đưa vào 71 API |
|---|---|---|---|
| Moderation/report | `reportContent`, `reportMessage`, `getModerationQueue`, `hideContent`, `resolveReport` | P1 | Có BR/FR nhưng chưa có UI/API/test chi tiết |
| Engagement | `bookmarkCourse`, `bookmarkLesson`, `createNote`, `updateReminder`, `getActivityTimeline` | P1 | Cần thêm collection/API/UI |
| Quiz/certificate | `createQuiz`, `submitQuiz`, `getQuizResult`, `generateCertificate`, `downloadCertificate` | P1/P2 | Cần data model và completion rule mở rộng |
| Review/rating | `createReview`, `updateReview`, `getCourseReviews`, `hideReview` | P1 | Cần moderation và anti-spam policy |
| Privacy data rights | `createPrivacyRequest`, `getMyPrivacyRequests`, `processPrivacyRequest`, `downloadExport` | P1/Production | Cần compliance workflow và secure export |
| Payment provider thật | `createProviderCheckoutSession`, `paymentWebhook`, `getPaymentHistory`, `refundPayment`, `getRevenueReport` | P2 | Không cấp quyền học paid course trước provider success |
| Realtime | `messageAdded`, `notificationAdded` subscription | P2 | MVP dùng polling |

---

## 17. Liên Kết Bổ Sung

| Nội dung | Tài liệu |
|---|---|
| Contract chi tiết | [API-Contract-GraphQL.md](./API-Contract-GraphQL.md) |
| Ví dụ request/response | [API-Examples.md](./API-Examples.md) |
| Traceability API | [API-Traceability-Matrix.md](./API-Traceability-Matrix.md) |
| Sequence diagram | [Sequence-Diagram.md](./Sequence-Diagram.md) |
| State lifecycle | [State-Diagram.md](./State-Diagram.md) |
| Backend schema final | [GraphQL-Schema-Final.md](../08-backend-implementation/GraphQL-Schema-Final.md) |
| Authorization matrix | [Authorization-Matrix.md](../08-backend-implementation/Authorization-Matrix.md) |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
