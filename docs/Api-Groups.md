# 📡 API Groups — Microlearning App

> **Mục đích:** Liệt kê và phân nhóm toàn bộ API theo module chức năng.  
> **Kiến trúc API:** GraphQL (chính) + REST (upload file)  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Quy Ước Chung

| Ký Hiệu | Ý Nghĩa |
|---------|---------|
| `Query` | GraphQL Query — Lấy dữ liệu (đọc) |
| `Mutation` | GraphQL Mutation — Tạo/Sửa/Xóa dữ liệu |
| `GET/POST` | REST API — Dùng cho upload file |
| 🌐 | Public — Không cần xác thực |
| 🔐 | Yêu cầu JWT Token |
| 🎓 | Chỉ Learner |
| 👨‍🏫 | Chỉ Instructor |
| 🛡️ | Chỉ Admin |

---

## 🔐 Nhóm 1: Authentication (Xác Thực)

> **Module M2 — Quản lý Người dùng**  
> Xử lý đăng ký, đăng nhập và quản lý phiên làm việc.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 1 | `register` | Mutation | Đăng ký tài khoản mới (mặc định role = learner) | 🌐 |
| 2 | `login` | Mutation | Đăng nhập bằng email + mật khẩu, trả về JWT token | 🌐 |
| 3 | `logout` | Mutation | Vô hiệu hóa refresh token hiện tại | 🔐 |
| 4 | `refreshToken` | Mutation | Làm mới Access Token bằng Refresh Token | 🔐 |
| 5 | `forgotPassword` | Mutation | Gửi email chứa link reset mật khẩu | 🌐 |
| 6 | `resetPassword` | Mutation | Đặt mật khẩu mới bằng token từ email | 🌐 |
| 7 | `changePassword` | Mutation | Đổi mật khẩu khi đã đăng nhập | 🔐 |
| 8 | `me` | Query | Lấy thông tin người dùng đang đăng nhập | 🔐 |

---

## 👤 Nhóm 2: Users (Người Dùng)

> **Module M2 — Quản lý Người dùng**  
> Quản lý hồ sơ cá nhân và quản trị tài khoản (Admin).

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 9 | `getMyProfile` | Query | Lấy thông tin hồ sơ của người dùng hiện tại | 🔐 |
| 10 | `updateMyProfile` | Mutation | Cập nhật họ tên, bio của người dùng hiện tại | 🔐 |
| 11 | `uploadAvatar` | `POST /upload/avatar` | Upload ảnh đại diện lên Cloud Storage | 🔐 |
| 12 | `getAllUsers` | Query | Lấy danh sách tất cả người dùng (có phân trang) | 🛡️ |
| 13 | `getUserById` | Query | Lấy thông tin chi tiết một người dùng | 🛡️ |
| 14 | `updateUserRole` | Mutation | Thay đổi vai trò của người dùng | 🛡️ |
| 15 | `toggleUserActive` | Mutation | Khóa hoặc mở khóa tài khoản người dùng | 🛡️ |

---

## 📚 Nhóm 3: Courses (Khóa Học)

> **Module M1 — Quản lý Nội dung**  
> Tạo, chỉnh sửa, publish và tìm kiếm khóa học.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 16 | `getPublishedCourses` | Query | Lấy danh sách khóa học đã published (có lọc, phân trang) | 🌐 |
| 17 | `getCourseById` | Query | Lấy chi tiết một khóa học theo ID | 🌐 |
| 18 | `searchCourses` | Query | Tìm kiếm khóa học theo từ khóa, danh mục, trình độ | 🌐 |
| 19 | `getMyCourses` | Query | Lấy danh sách khóa học do Instructor tạo | 👨‍🏫 |
| 20 | `createCourse` | Mutation | Tạo khóa học mới (status = draft) | 👨‍🏫 |
| 21 | `updateCourse` | Mutation | Cập nhật thông tin cơ bản của khóa học | 👨‍🏫 |
| 22 | `publishCourse` | Mutation | Chuyển trạng thái course sang published | 👨‍🏫 |
| 23 | `archiveCourse` | Mutation | Archive khóa học (ẩn khỏi danh sách) | 👨‍🏫 🛡️ |
| 24 | `deleteCourse` | Mutation | Xóa khóa học (chỉ khi draft + chưa có enrollment) | 👨‍🏫 |
| 25 | `uploadCourseThumbnail` | `POST /upload/thumbnail` | Upload ảnh bìa khóa học | 👨‍🏫 |
| 26 | `getAllCoursesAdmin` | Query | Lấy tất cả khóa học (mọi trạng thái) để Admin kiểm duyệt | 🛡️ |
| 27 | `getCourseStats` | Query | Thống kê số học viên, tỷ lệ hoàn thành của khóa học | 👨‍🏫 🛡️ |

---

## 🗂️ Nhóm 4: Sections (Chương Học)

> **Module M1 — Quản lý Nội dung**  
> Quản lý cấu trúc chương trong khóa học.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 28 | `getSectionsByCourse` | Query | Lấy tất cả Section của một khóa học theo thứ tự | 🌐 |
| 29 | `createSection` | Mutation | Tạo Section mới trong khóa học | 👨‍🏫 |
| 30 | `updateSection` | Mutation | Cập nhật tên và mô tả Section | 👨‍🏫 |
| 31 | `reorderSections` | Mutation | Cập nhật lại thứ tự (order) của các Section | 👨‍🏫 |
| 32 | `deleteSection` | Mutation | Xóa Section và toàn bộ Lesson bên trong | 👨‍🏫 |

---

## 📝 Nhóm 5: Lessons (Bài Học)

> **Module M1 — Quản lý Nội dung**  
> Quản lý bài học — Video, Flashcard, Article.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 33 | `getLessonsBySection` | Query | Lấy tất cả Lesson của một Section | 🌐 🔐 |
| 34 | `getLessonById` | Query | Lấy nội dung chi tiết một bài học | 🔐 |
| 35 | `getFreePreviewLesson` | Query | Lấy nội dung bài học free preview (không cần enroll) | 🌐 |
| 36 | `createLesson` | Mutation | Tạo bài học mới (type: video/flashcard/article) | 👨‍🏫 |
| 37 | `updateLesson` | Mutation | Cập nhật nội dung bài học | 👨‍🏫 |
| 38 | `reorderLessons` | Mutation | Cập nhật lại thứ tự các Lesson trong Section | 👨‍🏫 |
| 39 | `deleteLesson` | Mutation | Xóa bài học | 👨‍🏫 |
| 40 | `uploadVideo` | `POST /upload/video` | Upload file video lên Cloud Storage | 👨‍🏫 |

---

## 🎓 Nhóm 6: Enrollments (Đăng Ký Học)

> **Module M3 — Học tập & Tiến độ**  
> Quản lý việc Learner đăng ký và theo dõi trạng thái khóa học.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 41 | `enrollCourse` | Mutation | Đăng ký học khóa học (tạo Enrollment) | 🎓 |
| 42 | `cancelEnrollment` | Mutation | Hủy đăng ký khóa học (status = cancelled) | 🎓 |
| 43 | `getMyEnrollments` | Query | Lấy danh sách khóa học Learner đã đăng ký | 🎓 |
| 44 | `getEnrollmentDetail` | Query | Lấy chi tiết tiến độ tổng thể của một lần đăng ký | 🎓 |
| 45 | `checkEnrollment` | Query | Kiểm tra Learner có đang enroll một khóa học không | 🎓 |
| 46 | `getCourseEnrollments` | Query | Lấy danh sách Learner đã đăng ký một khóa học | 👨‍🏫 🛡️ |

---

## 📊 Nhóm 7: Lesson Progress (Tiến Độ Bài Học)

> **Module M3 — Học tập & Tiến độ**  
> Ghi nhận và cập nhật tiến độ học từng bài.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 47 | `markLessonComplete` | Mutation | Đánh dấu một bài học là đã hoàn thành | 🎓 |
| 48 | `updateVideoPosition` | Mutation | Cập nhật vị trí dừng video (last_position_sec) | 🎓 |
| 49 | `getLessonProgress` | Query | Lấy tiến độ của một bài học cụ thể | 🎓 |
| 50 | `getCourseProgress` | Query | Lấy tiến độ toàn bộ các bài học trong một khóa học | 🎓 |

---

## 💬 Nhóm 8: Messages (Tin Nhắn)

> **Module M6 — Tương tác & Cộng đồng**  
> Tin nhắn trực tiếp giữa Learner và Instructor.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 51 | `sendMessage` | Mutation | Gửi tin nhắn đến người dùng khác trong cùng khóa học | 🎓 👨‍🏫 |
| 52 | `getConversation` | Query | Lấy lịch sử hội thoại giữa 2 người trong một khóa học | 🎓 👨‍🏫 |
| 53 | `getMyConversations` | Query | Lấy danh sách tất cả các cuộc hội thoại của người dùng | 🎓 👨‍🏫 |
| 54 | `markMessageRead` | Mutation | Đánh dấu tin nhắn là đã đọc (is_read = true) | 🎓 👨‍🏫 |
| 55 | `getUnreadMessageCount` | Query | Đếm số tin nhắn chưa đọc | 🎓 👨‍🏫 |

---

## 🎫 Nhóm 9: Support Tickets (Hỗ Trợ)

> **Module M8 — Hỗ trợ & Vận hành**  
> Quản lý yêu cầu hỗ trợ từ người dùng đến Admin.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 56 | `createSupportTicket` | Mutation | Tạo ticket hỗ trợ mới | 🎓 👨‍🏫 |
| 57 | `getMyTickets` | Query | Lấy danh sách ticket của người dùng hiện tại | 🎓 👨‍🏫 |
| 58 | `getTicketById` | Query | Xem chi tiết một ticket | 🎓 👨‍🏫 🛡️ |
| 59 | `getAllTickets` | Query | Lấy tất cả ticket (có lọc theo status/priority) | 🛡️ |
| 60 | `assignTicket` | Mutation | Gán người xử lý và chuyển trạng thái in_progress | 🛡️ |
| 61 | `resolveTicket` | Mutation | Đánh dấu ticket đã giải quyết (status = resolved) | 🛡️ |
| 62 | `closeTicket` | Mutation | Đóng ticket (status = closed) | 🛡️ |

---

## 🔔 Nhóm 10: Notifications (Thông Báo)

> **Module M8 — Hỗ trợ & Vận hành**  
> Quản lý thông báo hệ thống cho từng người dùng.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 63 | `getMyNotifications` | Query | Lấy danh sách thông báo của người dùng (có phân trang) | 🔐 |
| 64 | `getUnreadNotificationCount` | Query | Đếm số thông báo chưa đọc | 🔐 |
| 65 | `markNotificationRead` | Mutation | Đánh dấu một thông báo là đã đọc | 🔐 |
| 66 | `markAllNotificationsRead` | Mutation | Đánh dấu tất cả thông báo là đã đọc | 🔐 |

---

## 📋 Nhóm 11: Audit Logs (Nhật Ký Hệ Thống)

> **Module M8 — Hỗ trợ & Vận hành**  
> Tra cứu lịch sử hành động trong hệ thống.

| STT | Tên API | Loại | Mô Tả | Quyền |
|-----|---------|------|-------|-------|
| 67 | `getAuditLogs` | Query | Lấy danh sách audit log (lọc theo actor, action, thời gian) | 🛡️ |
| 68 | `getAuditLogById` | Query | Xem chi tiết một bản ghi audit log | 🛡️ |

---

## 📊 Thống Kê Tổng Hợp

| Nhóm | Số API | GraphQL Query | GraphQL Mutation | REST |
|------|--------|--------------|-----------------|------|
| Authentication | 8 | 1 | 7 | 0 |
| Users | 7 | 3 | 4 | 1 |
| Courses | 12 | 6 | 5 | 1 |
| Sections | 5 | 1 | 4 | 0 |
| Lessons | 8 | 3 | 4 | 1 |
| Enrollments | 6 | 4 | 2 | 0 |
| Lesson Progress | 4 | 2 | 2 | 0 |
| Messages | 5 | 3 | 2 | 0 |
| Support Tickets | 7 | 3 | 4 | 0 |
| Notifications | 4 | 2 | 2 | 0 |
| Audit Logs | 2 | 2 | 0 | 0 |
| **Tổng** | **68** | **30** | **36** | **3** |

---

## 🔗 Ma Trận Quyền Truy Cập API

| Nhóm API | 🌐 Public | 🎓 Learner | 👨‍🏫 Instructor | 🛡️ Admin |
|---------|----------|-----------|--------------|--------|
| Authentication | ✅ (đăng ký/đăng nhập) | ✅ | ✅ | ✅ |
| Users | ❌ | ✅ (hồ sơ bản thân) | ✅ (hồ sơ bản thân) | ✅ (tất cả) |
| Courses | ✅ (xem published) | ✅ (xem) | ✅ (CRUD của mình) | ✅ (tất cả) |
| Sections | ✅ (xem) | ✅ (xem) | ✅ (CRUD) | ✅ |
| Lessons | ✅ (free preview) | ✅ (đã enroll) | ✅ (CRUD) | ✅ |
| Enrollments | ❌ | ✅ | ✅ (xem của khóa mình) | ✅ |
| Lesson Progress | ❌ | ✅ | ❌ | ✅ |
| Messages | ❌ | ✅ (với Instructor) | ✅ (với Learner) | ❌ |
| Support Tickets | ❌ | ✅ | ✅ | ✅ (quản lý) |
| Notifications | ❌ | ✅ | ✅ | ✅ |
| Audit Logs | ❌ | ❌ | ❌ | ✅ |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
