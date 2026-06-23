# 📐 Use Case Diagram — Microlearning App

> **Mục đích:** Thể hiện actor nào sử dụng chức năng nào trong hệ thống theo chuẩn UML Use Case ở mức BA.  
> **Ký hiệu:** `(( ))` = Actor | `([ ])` = Use Case  
> **Phiên bản:** 1.1 | Ngày cập nhật: 22/06/2026  
> **Tác giả:** Business Analyst

---

## 📌 Danh Sách Actor

| Actor | Mô Tả |
|---|---|
| 🌐 **Guest** | Người dùng chưa đăng nhập |
| 🎓 **Learner** | Học viên đã đăng nhập |
| 👨‍🏫 **Instructor** | Giảng viên đã đăng nhập |
| 🛡️ **Admin** | Quản trị viên hệ thống |
| ⚙️ **System** | Tác nhân tự động: notification, progress, cleanup, audit, job |

---

## 🗺️ Tổng Quan — Toàn Bộ Use Case

```mermaid
graph LR
    Guest(("Guest"))
    Learner(("Learner"))
    Instructor(("Instructor"))
    Admin(("Admin"))
    System(("System"))

    Guest --> UC_PUBLIC(["Browse/Search/View Course"])
    Guest --> UC_PREVIEW(["View Free Preview"])
    Guest --> UC_AUTH(["Register/Login/Forgot Password"])

    Learner --> UC_LEARN(["Enroll & Learn"])
    Learner --> UC_PROGRESS(["Track Progress"])
    Learner --> UC_MESSAGE(["Message Instructor"])
    Learner --> UC_TICKET(["Support Ticket"])
    Learner --> UC_NOTIFY(["Notifications"])
    Learner --> UC_ENGAGE(["Bookmark/Notes/Reminder"])
    Learner --> UC_QUIZ(["Quiz & Certificate"])
    Learner --> UC_REVIEW(["Review Course"])
    Learner --> UC_PRIVACY(["Privacy Requests"])
    Learner --> UC_REPORT(["Report Content"])

    Instructor --> UC_AUTHOR(["Author Course"])
    Instructor --> UC_CONTENT(["Manage Sections/Lessons"])
    Instructor --> UC_PUBLISH(["Publish/Archive"])
    Instructor --> UC_ANALYTICS(["Course Analytics"])
    Instructor --> UC_REPLY(["Reply Message"])
    Instructor --> UC_QUIZ_AUTHOR(["Create Quiz"])
    Instructor --> UC_FEEDBACK(["View Reviews/Feedback"])

    Admin --> UC_USERS(["Manage Users"])
    Admin --> UC_COURSES(["Moderate Courses"])
    Admin --> UC_REPORTS(["Moderation Queue"])
    Admin --> UC_SUPPORT(["Process Tickets"])
    Admin --> UC_AUDIT(["Audit Logs"])
    Admin --> UC_PRIVACY_ADMIN(["Process Privacy Requests"])
    Admin --> UC_OPS(["System Ops Dashboard"])
    Admin --> UC_PAYMENT_ADMIN(["Payment/Refund Future"])

    System --> UC_SYSTEM_PROGRESS(["Recalculate Progress"])
    System --> UC_SYSTEM_NOTIF(["Send Notifications"])
    System --> UC_SYSTEM_JOBS(["Cleanup/Purge Jobs"])
    System --> UC_SYSTEM_AUDIT(["Write Audit"])
    System --> UC_SYSTEM_CERT(["Generate Certificate"])
```

---

## Module 1: Xác Thực & Tài Khoản

```mermaid
graph LR
    Guest(("Guest"))
    User(("Authenticated User"))
    Admin(("Admin"))
    System(("System"))

    Guest --> UC_REG(["Đăng ký tài khoản"])
    Guest --> UC_LOGIN(["Đăng nhập"])
    Guest --> UC_FORGOT(["Quên mật khẩu"])
    Guest --> UC_RESET(["Đặt lại mật khẩu"])

    User --> UC_LOGOUT(["Đăng xuất"])
    User --> UC_REFRESH(["Làm mới token"])
    User --> UC_CHANGE_PW(["Đổi mật khẩu"])
    User --> UC_PROFILE(["Xem/Cập nhật hồ sơ"])
    User --> UC_AVATAR(["Upload avatar"])

    Admin --> UC_LIST_USERS(["Xem danh sách user"])
    Admin --> UC_CHANGE_ROLE(["Thay đổi role"])
    Admin --> UC_LOCK(["Khóa/Mở tài khoản"])

    UC_RESET --> System
    System --> UC_REVOKE(["Revoke refresh tokens"])
    UC_CHANGE_ROLE --> UC_AUDIT_AUTH(["Ghi audit"])
    UC_LOCK --> UC_AUDIT_AUTH
```

---

## Module 2: Catalog & Course Authoring

```mermaid
graph LR
    Guest(("Guest"))
    Learner(("Learner"))
    Instructor(("Instructor"))
    Admin(("Admin"))

    Guest --> UC_BROWSE(["Duyệt course published"])
    Guest --> UC_SEARCH(["Tìm kiếm/Lọc course"])
    Guest --> UC_VIEW(["Xem chi tiết course"])
    Guest --> UC_FREE(["Xem free preview"])

    Learner --> UC_BROWSE
    Learner --> UC_SEARCH
    Learner --> UC_VIEW
    Learner --> UC_FREE

    Instructor --> UC_CREATE_COURSE(["Tạo course draft"])
    Instructor --> UC_EDIT_COURSE(["Sửa course"])
    Instructor --> UC_UPLOAD_THUMB(["Upload thumbnail"])
    Instructor --> UC_PUBLISH_COURSE(["Publish course"])
    Instructor --> UC_ARCHIVE_COURSE(["Archive course"])
    Instructor --> UC_DELETE_DRAFT(["Xóa course draft"])

    Admin --> UC_ALL_COURSES(["Xem tất cả course"])
    Admin --> UC_ARCHIVE_VIOLATION(["Archive course vi phạm"])
    Admin --> UC_COURSE_STATS(["Xem thống kê course"])

    UC_PUBLISH_COURSE -- include --> UC_CHECK_CONTENT(["Kiểm tra section/lesson"])
    UC_DELETE_DRAFT -- include --> UC_CLEAN_DRAFT_UPLOAD(["Cleanup upload draft"])
```

---

## Module 3: Section, Lesson & Upload

```mermaid
graph LR
    Instructor(("Instructor"))
    Learner(("Learner"))
    System(("System"))

    Instructor --> UC_CREATE_SECTION(["Tạo section"])
    Instructor --> UC_EDIT_SECTION(["Sửa section"])
    Instructor --> UC_REORDER_SECTION(["Sắp xếp section"])
    Instructor --> UC_SAFE_DELETE_SECTION(["Xóa section an toàn"])

    Instructor --> UC_VIDEO(["Tạo video lesson"])
    Instructor --> UC_FLASHCARD(["Tạo flashcard lesson"])
    Instructor --> UC_ARTICLE(["Tạo article lesson"])
    Instructor --> UC_UPLOAD_VIDEO(["Upload video"])
    Instructor --> UC_ATTACH_ASSET(["Attach upload asset"])
    Instructor --> UC_REORDER_LESSON(["Sắp xếp lesson"])
    Instructor --> UC_SAFE_DELETE_LESSON(["Xóa lesson an toàn"])
    Instructor --> UC_FREE_PREVIEW(["Đặt free preview"])

    Learner --> UC_VIEW_LESSON(["Xem lesson đã có quyền"])

    UC_UPLOAD_VIDEO --> System
    System --> UC_ASSET_METADATA(["Tạo upload_assets"])
    System --> UC_ORPHAN_CLEANUP(["Cleanup orphan upload"])
```

---

## Module 4: Enrollment, Learning & Progress

```mermaid
graph LR
    Learner(("Learner"))
    System(("System"))
    Instructor(("Instructor"))
    Admin(("Admin"))

    Learner --> UC_ENROLL_FREE(["Enroll course miễn phí"])
    Learner --> UC_PAID_CHECKOUT(["Thanh toán mô phỏng paid course"])
    Learner --> UC_CANCEL_ENROLL(["Hủy đăng ký"])
    Learner --> UC_MY_LEARNING(["Xem khóa học của tôi"])
    Learner --> UC_LEARN_VIDEO(["Học video"])
    Learner --> UC_LEARN_FLASH(["Học flashcard"])
    Learner --> UC_LEARN_ARTICLE(["Đọc article"])
    Learner --> UC_SAVE_POS(["Resume video position"])
    Learner --> UC_MARK_DONE(["Đánh dấu hoàn thành"])
    Learner --> UC_VIEW_PROGRESS(["Xem progress chi tiết"])

    Instructor --> UC_VIEW_ENROLLMENTS(["Xem enrollment course mình"])
    Admin --> UC_VIEW_ENROLLMENTS

    UC_MARK_DONE --> System
    System --> UC_RECALC_PROGRESS(["Tính progress_percent"])
    UC_RECALC_PROGRESS --> UC_COMPLETE_COURSE(["Hoàn thành course"])
    UC_COMPLETE_COURSE --> UC_NOTIFY_COMPLETE(["Gửi notification hoàn thành"])
```

---

## Module 5: Engagement, Quiz, Certificate & Review

```mermaid
graph LR
    Learner(("Learner"))
    Instructor(("Instructor"))
    Admin(("Admin"))
    System(("System"))

    Learner --> UC_SAVE_COURSE(["Lưu course yêu thích"])
    Learner --> UC_BOOKMARK_LESSON(["Bookmark lesson"])
    Learner --> UC_NOTE(["Ghi chú cá nhân"])
    Learner --> UC_REMINDER(["Cài nhắc học"])
    Learner --> UC_DAILY_GOAL(["Daily goal/Streak"])
    Learner --> UC_ACTIVITY(["Xem activity timeline"])

    Instructor --> UC_CREATE_QUIZ(["Tạo quiz"])
    Learner --> UC_TAKE_QUIZ(["Làm quiz"])
    Learner --> UC_QUIZ_RESULT(["Xem kết quả quiz"])
    System --> UC_SCORE_QUIZ(["Tính điểm/pass-fail"])
    System --> UC_CERT(["Tạo certificate"])
    Learner --> UC_DOWNLOAD_CERT(["Tải certificate"])

    Learner --> UC_REVIEW_COURSE(["Đánh giá course"])
    Learner --> UC_EDIT_REVIEW(["Sửa review của mình"])
    Instructor --> UC_VIEW_FEEDBACK(["Xem review/feedback"])
    Admin --> UC_MOD_REVIEW(["Ẩn/khôi phục review vi phạm"])
```

---

## Module 6: Message, Support, Notification

```mermaid
graph LR
    Learner(("Learner"))
    Instructor(("Instructor"))
    Admin(("Admin"))
    System(("System"))

    Learner --> UC_SEND_MSG(["Gửi tin nhắn Instructor"])
    Learner --> UC_CONVERSATION(["Xem hội thoại"])
    Learner --> UC_MARK_READ(["Mark message read"])

    Instructor --> UC_REPLY_MSG(["Trả lời Learner"])
    Instructor --> UC_CONVERSATION
    Instructor --> UC_MARK_READ

    Learner --> UC_CREATE_TICKET(["Tạo ticket"])
    Instructor --> UC_CREATE_TICKET
    Learner --> UC_MY_TICKET(["Xem ticket của tôi"])
    Instructor --> UC_MY_TICKET

    Admin --> UC_TICKET_QUEUE(["Xem ticket queue"])
    Admin --> UC_ASSIGN(["Gán ticket"])
    Admin --> UC_RESOLVE(["Resolve ticket"])
    Admin --> UC_CLOSE(["Close ticket"])

    Learner --> UC_NOTIF(["Xem/đọc notification"])
    Instructor --> UC_NOTIF
    Admin --> UC_NOTIF
    System --> UC_SEND_NOTIFICATION(["Tạo notification tự động"])
```

---

## Module 7: Moderation, Privacy, Payment & System Jobs

```mermaid
graph LR
    Learner(("Learner"))
    Instructor(("Instructor"))
    Admin(("Admin"))
    System(("System"))

    Learner --> UC_REPORT_CONTENT(["Report course/lesson"])
    Learner --> UC_REPORT_MSG(["Report message"])
    Instructor --> UC_REPORT_CONTENT
    Instructor --> UC_REPORT_MSG

    Admin --> UC_MOD_QUEUE(["Xem moderation queue"])
    Admin --> UC_HIDE_CONTENT(["Ẩn/khôi phục content/message/review"])
    Admin --> UC_MOD_AUDIT(["Audit moderation"])

    Learner --> UC_EXPORT(["Yêu cầu export data"])
    Learner --> UC_DEACTIVATE(["Yêu cầu deactivate/delete"])
    Instructor --> UC_EXPORT
    Instructor --> UC_DEACTIVATE
    Admin --> UC_PRIVACY_QUEUE(["Xử lý privacy request"])

    Learner --> UC_CHECKOUT(["Checkout provider paid course future"])
    Admin --> UC_REFUND(["Refund future"])
    System --> UC_PAYMENT_CALLBACK(["Payment callback future"])

    System --> UC_PURGE_TOKEN(["Purge expired tokens"])
    System --> UC_PURGE_NOTIF(["Purge old notifications"])
    System --> UC_CLEAN_UPLOAD(["Cleanup orphan uploads"])
    System --> UC_BACKUP_STATUS(["Backup/restore evidence"])
    Admin --> UC_OPS_DASH(["Xem ops dashboard"])
```

---

## Bảng Tổng Hợp Use Case Theo Actor

### 🌐 Guest — 6 Use Case

| # | Use Case |
|---|---|
| UC-G01 | Duyệt danh sách course published |
| UC-G02 | Tìm kiếm/lọc course |
| UC-G03 | Xem chi tiết course |
| UC-G04 | Xem free preview |
| UC-G05 | Đăng ký tài khoản |
| UC-G06 | Đăng nhập/quên mật khẩu |

### 🎓 Learner — 24 Use Case

| # | Use Case |
|---|---|
| UC-L01 | Enroll course miễn phí |
| UC-L02 | Thanh toán mô phỏng paid course trong MVP |
| UC-L03 | Hủy đăng ký/re-enroll |
| UC-L04 | Xem khóa học của tôi |
| UC-L05 | Học video/flashcard/article |
| UC-L06 | Resume video position |
| UC-L07 | Đánh dấu hoàn thành lesson |
| UC-L08 | Xem progress chi tiết |
| UC-L09 | Nhắn tin với Instructor |
| UC-L10 | Xem/đọc hội thoại |
| UC-L11 | Tạo và xem support ticket |
| UC-L12 | Xem/đọc notification |
| UC-L13 | Cập nhật hồ sơ/avatar |
| UC-L14 | Đổi mật khẩu |
| UC-L15 | Report content/message/review |
| UC-L16 | Lưu course/lesson yêu thích |
| UC-L17 | Ghi chú cá nhân theo lesson |
| UC-L18 | Cài reminder/daily goal |
| UC-L19 | Xem activity timeline |
| UC-L20 | Làm quiz và xem kết quả |
| UC-L21 | Xem/tải certificate |
| UC-L22 | Đánh giá course |
| UC-L23 | Yêu cầu export/deactivate/delete dữ liệu |
| UC-L24 | Checkout provider paid course future |

### 👨‍🏫 Instructor — 20 Use Case

| # | Use Case |
|---|---|
| UC-I01 | Tạo/sửa course |
| UC-I02 | Upload thumbnail |
| UC-I03 | Publish/archive/delete draft course |
| UC-I04 | Tạo/sửa/xóa/sắp xếp section |
| UC-I05 | Tạo video lesson |
| UC-I06 | Tạo flashcard lesson |
| UC-I07 | Tạo article lesson |
| UC-I08 | Upload/attach video asset |
| UC-I09 | Sắp xếp lesson |
| UC-I10 | Đặt free preview |
| UC-I11 | Xem thống kê course |
| UC-I12 | Xem enrollment/learner performance |
| UC-I13 | Nhắn tin/trả lời learner |
| UC-I14 | Tạo và xem support ticket |
| UC-I15 | Cập nhật hồ sơ/avatar |
| UC-I16 | Tạo quiz |
| UC-I17 | Xem kết quả quiz/feedback |
| UC-I18 | Xem review course |
| UC-I19 | Report content/message/review |
| UC-I20 | Yêu cầu export/deactivate dữ liệu |

### 🛡️ Admin — 20 Use Case

| # | Use Case |
|---|---|
| UC-A01 | Xem admin dashboard |
| UC-A02 | Quản lý user |
| UC-A03 | Thay đổi role |
| UC-A04 | Khóa/mở tài khoản |
| UC-A05 | Xem tất cả course |
| UC-A06 | Archive course vi phạm |
| UC-A07 | Xem thống kê course |
| UC-A08 | Xem tất cả ticket |
| UC-A09 | Gán ticket |
| UC-A10 | Resolve/close ticket |
| UC-A11 | Xem audit log |
| UC-A12 | Xem notification hệ thống |
| UC-A13 | Xem moderation queue |
| UC-A14 | Ẩn/khôi phục content/message/review |
| UC-A15 | Xử lý report |
| UC-A16 | Xử lý privacy request |
| UC-A17 | Xem ops/system job dashboard |
| UC-A18 | Kiểm tra backup/restore evidence |
| UC-A19 | Xử lý refund/payment future |
| UC-A20 | Theo dõi incident/audit vận hành |

### ⚙️ System — 10 Use Case

| # | Use Case |
|---|---|
| UC-S01 | Tạo/revoke token |
| UC-S02 | Tính lại progress |
| UC-S03 | Chuyển course completed |
| UC-S04 | Tạo notification tự động |
| UC-S05 | Ghi audit log |
| UC-S06 | Tạo upload_assets metadata |
| UC-S07 | Cleanup orphan upload |
| UC-S08 | Purge token/notification hết hạn |
| UC-S09 | Tính quiz score/certificate |
| UC-S10 | Xử lý payment callback future |

---

## 📊 Thống Kê Tổng Hợp

| Actor | Số Use Case | Module Chính |
|---|---:|---|
| Guest | 6 | Auth, Catalog |
| Learner | 24 | Learning, Progress, Message, Ticket, Engagement, Privacy |
| Instructor | 20 | Authoring, Analytics, Message, Quiz, Feedback |
| Admin | 20 | User, Course, Ticket, Moderation, Privacy, Ops |
| System | 10 | Token, Progress, Notification, Audit, Jobs |
| **Tổng theo actor** | **80** | Có trùng do nhiều actor dùng chung use case |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
