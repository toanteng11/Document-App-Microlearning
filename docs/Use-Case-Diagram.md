# 📐 Use Case Diagram — Microlearning App

> **Mục đích:** Thể hiện Actor nào sử dụng chức năng nào trong hệ thống theo chuẩn UML Use Case.  
> **Ký hiệu:** `(( ))` = Actor | `([ ])` = Use Case  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Danh Sách Actor

| Actor | Mô Tả |
|-------|-------|
| 🌐 **Guest** | Người dùng chưa đăng nhập |
| 🎓 **Learner** | Học viên đã đăng nhập |
| 👨‍🏫 **Instructor** | Giảng viên đã đăng nhập |
| 🛡️ **Admin** | Quản trị viên hệ thống |
| ⚙️ **System** | Hệ thống tự động xử lý |

---

## 🗺️ Tổng Quan — Toàn Bộ Use Case

```mermaid
graph LR
    Guest(("🌐\nGuest"))
    Learner(("🎓\nLearner"))
    Instructor(("👨‍🏫\nInstructor"))
    Admin(("🛡️\nAdmin"))

    Guest --> UC1(["Xem trang chủ"])
    Guest --> UC2(["Tìm kiếm khóa học"])
    Guest --> UC3(["Xem chi tiết khóa học"])
    Guest --> UC4(["Xem bài học free preview"])
    Guest --> UC5(["Đăng ký tài khoản"])
    Guest --> UC6(["Đăng nhập"])

    Learner --> UC7(["Đăng ký khóa học"])
    Learner --> UC8(["Học bài học"])
    Learner --> UC9(["Theo dõi tiến độ"])
    Learner --> UC10(["Nhắn tin với Instructor"])
    Learner --> UC11(["Gửi support ticket"])
    Learner --> UC12(["Cập nhật hồ sơ"])
    Learner --> UC13(["Xem thông báo"])

    Instructor --> UC14(["Tạo khóa học"])
    Instructor --> UC15(["Quản lý nội dung"])
    Instructor --> UC16(["Publish khóa học"])
    Instructor --> UC17(["Xem thống kê"])
    Instructor --> UC18(["Trả lời tin nhắn"])
    Instructor --> UC19(["Gửi support ticket"])

    Admin --> UC20(["Quản lý người dùng"])
    Admin --> UC21(["Kiểm duyệt khóa học"])
    Admin --> UC22(["Xử lý support ticket"])
    Admin --> UC23(["Xem audit log"])
    Admin --> UC24(["Xem dashboard hệ thống"])
```

---

## 🔐 Module 1: Xác Thực (Authentication)

```mermaid
graph LR
    Guest(("🌐 Guest"))
    User(("🔐 User\nĐã đăng nhập"))

    Guest --> UC_REG(["Đăng ký tài khoản\n(email + mật khẩu)"])
    Guest --> UC_LOGIN(["Đăng nhập"])
    Guest --> UC_FORGOT(["Quên mật khẩu"])
    Guest --> UC_RESET(["Đặt lại mật khẩu"])

    User --> UC_LOGOUT(["Đăng xuất"])
    User --> UC_CHANGEPW(["Đổi mật khẩu"])
    User --> UC_REFRESH(["Làm mới phiên đăng nhập"])

    UC_REG -- include --> UC_VALID(["Kiểm tra email\nkhông trùng lặp"])
    UC_LOGIN -- include --> UC_CHECK_ACTIVE(["Kiểm tra tài khoản\nactive"])
    UC_LOGIN -- extend --> UC_ROLE(["Phân hướng\ntheo Role"])
```

---

## 👤 Module 2: Quản Lý Người Dùng

```mermaid
graph LR
    Learner(("🎓 Learner"))
    Instructor(("👨‍🏫 Instructor"))
    Admin(("🛡️ Admin"))

    Learner --> UC_VIEW_PROFILE(["Xem hồ sơ cá nhân"])
    Learner --> UC_UPDATE_PROFILE(["Cập nhật hồ sơ"])
    Learner --> UC_UPLOAD_AVATAR(["Tải ảnh đại diện"])

    Instructor --> UC_VIEW_PROFILE
    Instructor --> UC_UPDATE_PROFILE
    Instructor --> UC_UPLOAD_AVATAR

    Admin --> UC_LIST_USERS(["Xem danh sách\ntất cả người dùng"])
    Admin --> UC_VIEW_USER(["Xem chi tiết\ntài khoản"])
    Admin --> UC_CHANGE_ROLE(["Thay đổi vai trò\nngười dùng"])
    Admin --> UC_LOCK_USER(["Khóa tài khoản\nvi phạm"])
    Admin --> UC_UNLOCK_USER(["Mở khóa tài khoản"])

    UC_CHANGE_ROLE -- include --> UC_LOG_ACTION(["Ghi Audit Log"])
    UC_LOCK_USER -- include --> UC_LOG_ACTION
```

---

## 📚 Module 3: Quản Lý Khóa Học

```mermaid
graph LR
    Guest(("🌐 Guest"))
    Learner(("🎓 Learner"))
    Instructor(("👨‍🏫 Instructor"))
    Admin(("🛡️ Admin"))

    Guest --> UC_BROWSE(["Duyệt danh sách\nkhóa học"])
    Guest --> UC_SEARCH(["Tìm kiếm khóa học\n(từ khóa, danh mục, trình độ)"])
    Guest --> UC_VIEW_COURSE(["Xem chi tiết\nkhóa học"])

    Learner --> UC_BROWSE
    Learner --> UC_SEARCH
    Learner --> UC_VIEW_COURSE

    Instructor --> UC_CREATE(["Tạo khóa học mới"])
    Instructor --> UC_EDIT(["Chỉnh sửa\nthông tin khóa học"])
    Instructor --> UC_PUBLISH(["Publish khóa học"])
    Instructor --> UC_ARCHIVE_INS(["Archive khóa học"])
    Instructor --> UC_DELETE(["Xóa khóa học\n(draft + chưa có enrollment)"])
    Instructor --> UC_STATS(["Xem thống kê\nkhóa học"])

    Admin --> UC_ALL_COURSES(["Xem tất cả khóa học"])
    Admin --> UC_ARCHIVE_ADM(["Archive khóa học\nvi phạm"])
    Admin --> UC_STATS

    UC_CREATE -- include --> UC_SET_DRAFT(["Lưu ở trạng thái draft"])
    UC_PUBLISH -- include --> UC_CHECK_CONTENT(["Kiểm tra có Section\nvà Lesson"])
```

---

## 📝 Module 4: Quản Lý Nội Dung (Section & Lesson)

```mermaid
graph LR
    Guest(("🌐 Guest"))
    Learner(("🎓 Learner"))
    Instructor(("👨‍🏫 Instructor"))

    Guest --> UC_VIEW_SECTIONS(["Xem danh sách\nSection + Lesson"])
    Guest --> UC_FREE_PREVIEW(["Xem bài học\nfree preview"])

    Learner --> UC_VIEW_SECTIONS
    Learner --> UC_VIEW_LESSON(["Xem nội dung\nbài học (đã enroll)"])

    Instructor --> UC_CREATE_SECTION(["Tạo Section\n(chương học)"])
    Instructor --> UC_EDIT_SECTION(["Chỉnh sửa Section"])
    Instructor --> UC_REORDER_SECTION(["Sắp xếp lại\nthứ tự Section"])
    Instructor --> UC_DELETE_SECTION(["Xóa Section"])

    Instructor --> UC_CREATE_LESSON(["Tạo Lesson\n(Video/Flashcard/Article)"])
    Instructor --> UC_EDIT_LESSON(["Chỉnh sửa Lesson"])
    Instructor --> UC_REORDER_LESSON(["Sắp xếp lại\nthứ tự Lesson"])
    Instructor --> UC_DELETE_LESSON(["Xóa Lesson"])
    Instructor --> UC_UPLOAD_VIDEO(["Upload video"])

    UC_VIEW_LESSON -- extend --> UC_FREE_PREVIEW
    UC_DELETE_SECTION -- include --> UC_CASCADE(["Xóa toàn bộ\nLesson bên trong"])
```

---

## 🎓 Module 5: Học Tập & Tiến Độ (Enrollment & Progress)

```mermaid
graph LR
    Learner(("🎓 Learner"))
    System(("⚙️ System"))
    Instructor(("👨‍🏫 Instructor"))
    Admin(("🛡️ Admin"))

    Learner --> UC_ENROLL(["Đăng ký học\nkhóa học"])
    Learner --> UC_CANCEL(["Hủy đăng ký\nkhóa học"])
    Learner --> UC_VIEW_MY_COURSES(["Xem khóa học\nđang học"])
    Learner --> UC_LEARN_VIDEO(["Học bài học Video"])
    Learner --> UC_LEARN_FLASH(["Học bài học Flashcard"])
    Learner --> UC_LEARN_ARTICLE(["Đọc bài học Article"])
    Learner --> UC_MARK_DONE(["Đánh dấu\nhoàn thành bài"])
    Learner --> UC_VIEW_PROGRESS(["Xem tiến độ\nkhóa học"])

    Instructor --> UC_VIEW_ENROLLMENTS(["Xem danh sách\nhọc viên"])
    Admin --> UC_VIEW_ENROLLMENTS

    UC_LEARN_VIDEO -- include --> UC_SAVE_POSITION(["Lưu vị trí\ndừng video"])
    UC_MARK_DONE -- include --> UC_CALC_PROGRESS(["Tính lại\nprogress_percent"])
    UC_CALC_PROGRESS -- extend --> UC_COMPLETE(["Hoàn thành\nkhóa học 100%"])
    UC_COMPLETE -- include --> System
    System --> UC_SEND_NOTIF(["Gửi thông báo\nchúc mừng"])
```

---

## 💬 Module 6: Tin Nhắn (Messages)

```mermaid
graph LR
    Learner(("🎓 Learner"))
    Instructor(("👨‍🏫 Instructor"))

    Learner --> UC_SEND_MSG(["Gửi tin nhắn\ncho Instructor"])
    Learner --> UC_VIEW_INBOX(["Xem hộp thư\nnhắn tin"])
    Learner --> UC_READ_MSG(["Đọc tin nhắn\nphản hồi"])

    Instructor --> UC_VIEW_ALL_CONV(["Xem tất cả\nhội thoại"])
    Instructor --> UC_REPLY(["Trả lời\ntin nhắn Learner"])
    Instructor --> UC_READ_MSG

    UC_SEND_MSG -- include --> UC_CHECK_ENROLLED(["Kiểm tra Learner\nđã enrolled không"])
    UC_REPLY -- include --> UC_NOTIFY_LEARNER(["Gửi thông báo\ncho Learner"])
    UC_SEND_MSG -- include --> UC_NOTIFY_INS(["Gửi thông báo\ncho Instructor"])
```

---

## 🎫 Module 7: Hỗ Trợ & Vận Hành

```mermaid
graph LR
    Learner(("🎓 Learner"))
    Instructor(("👨‍🏫 Instructor"))
    Admin(("🛡️ Admin"))
    System(("⚙️ System"))

    Learner --> UC_CREATE_TICKET(["Tạo Support Ticket"])
    Learner --> UC_VIEW_MY_TICKETS(["Xem danh sách\nticket của mình"])
    Learner --> UC_VIEW_TICKET_DETAIL(["Xem chi tiết ticket"])

    Instructor --> UC_CREATE_TICKET
    Instructor --> UC_VIEW_MY_TICKETS
    Instructor --> UC_VIEW_TICKET_DETAIL

    Admin --> UC_VIEW_ALL_TICKETS(["Xem tất cả\nticket hệ thống"])
    Admin --> UC_ASSIGN_TICKET(["Gán người\nxử lý ticket"])
    Admin --> UC_RESOLVE_TICKET(["Giải quyết ticket"])
    Admin --> UC_CLOSE_TICKET(["Đóng ticket"])
    Admin --> UC_VIEW_AUDIT(["Xem Audit Log"])
    Admin --> UC_DASHBOARD(["Xem Dashboard\nhệ thống"])

    UC_CREATE_TICKET -- include --> System
    System --> UC_NOTIFY_ADMIN(["Thông báo Admin\ncó ticket mới"])
    UC_RESOLVE_TICKET -- include --> UC_NOTIFY_USER(["Thông báo người dùng\nticket đã giải quyết"])
    UC_ASSIGN_TICKET -- include --> UC_LOG(["Ghi Audit Log"])
```

---

## 📋 Bảng Tổng Hợp Use Case Theo Actor

### 🌐 Guest — 6 Use Case
| # | Use Case |
|---|---------|
| UC-G01 | Xem trang chủ |
| UC-G02 | Tìm kiếm khóa học |
| UC-G03 | Xem chi tiết khóa học |
| UC-G04 | Xem bài học free preview |
| UC-G05 | Đăng ký tài khoản |
| UC-G06 | Đăng nhập |

### 🎓 Learner — 16 Use Case
| # | Use Case |
|---|---------|
| UC-L01 | Đăng ký học khóa học |
| UC-L02 | Hủy đăng ký khóa học |
| UC-L03 | Xem danh sách khóa học đang học |
| UC-L04 | Học bài học Video |
| UC-L05 | Học bài học Flashcard |
| UC-L06 | Đọc bài học Article |
| UC-L07 | Đánh dấu hoàn thành bài học |
| UC-L08 | Xem tiến độ khóa học |
| UC-L09 | Nhắn tin với Instructor |
| UC-L10 | Xem hộp thư nhắn tin |
| UC-L11 | Tạo Support Ticket |
| UC-L12 | Xem danh sách ticket của mình |
| UC-L13 | Cập nhật hồ sơ cá nhân |
| UC-L14 | Tải ảnh đại diện |
| UC-L15 | Xem thông báo |
| UC-L16 | Đổi mật khẩu |

### 👨‍🏫 Instructor — 15 Use Case
| # | Use Case |
|---|---------|
| UC-I01 | Tạo khóa học mới |
| UC-I02 | Chỉnh sửa thông tin khóa học |
| UC-I03 | Publish khóa học |
| UC-I04 | Archive khóa học |
| UC-I05 | Xóa khóa học (draft, chưa có enrollment) |
| UC-I06 | Tạo Section (chương) |
| UC-I07 | Chỉnh sửa / Sắp xếp Section |
| UC-I08 | Tạo bài học Video |
| UC-I09 | Tạo bài học Flashcard |
| UC-I10 | Tạo bài học Article |
| UC-I11 | Chỉnh sửa / Sắp xếp Lesson |
| UC-I12 | Xem thống kê khóa học |
| UC-I13 | Trả lời tin nhắn Learner |
| UC-I14 | Tạo Support Ticket |
| UC-I15 | Cập nhật hồ sơ cá nhân |

### 🛡️ Admin — 14 Use Case
| # | Use Case |
|---|---------|
| UC-A01 | Xem Dashboard hệ thống |
| UC-A02 | Xem danh sách tất cả người dùng |
| UC-A03 | Xem chi tiết tài khoản |
| UC-A04 | Thay đổi vai trò người dùng |
| UC-A05 | Khóa / Mở khóa tài khoản |
| UC-A06 | Xem tất cả khóa học |
| UC-A07 | Archive khóa học vi phạm |
| UC-A08 | Xem thống kê khóa học |
| UC-A09 | Xem tất cả Support Ticket |
| UC-A10 | Gán người xử lý ticket |
| UC-A11 | Giải quyết ticket |
| UC-A12 | Đóng ticket |
| UC-A13 | Xem Audit Log |
| UC-A14 | Xem thông báo hệ thống |

---

## 📊 Thống Kê Tổng Hợp

| Actor | Số Use Case | Module Chính |
|-------|------------|-------------|
| 🌐 Guest | 6 | Auth, Course |
| 🎓 Learner | 16 | Auth, Course, Learning, Message, Ticket |
| 👨‍🏫 Instructor | 15 | Course, Content, Message, Ticket |
| 🛡️ Admin | 14 | User, Course, Ticket, Ops |
| **Tổng (không trùng)** | **~37** | Tất cả module |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
