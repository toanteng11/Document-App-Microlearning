# 🔀 Sequence Diagram — Microlearning App

> **Mục đích:** Mô tả chi tiết luồng tương tác tuần tự giữa các thành phần hệ thống cho các nghiệp vụ phức tạp.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## 📌 Các Thành Phần Tham Gia

| Ký Hiệu | Thành Phần | Vai Trò |
|---------|-----------|---------|
| `Client` | React Frontend | Giao diện người dùng |
| `API` | GraphQL/REST Server | Xử lý request |
| `Auth` | Auth Middleware | Xác thực JWT |
| `DB` | MongoDB | Cơ sở dữ liệu |
| `Storage` | Cloud Storage | Lưu trữ file video/ảnh |
| `Notif` | Notification Service | Gửi thông báo |

---

## 🔐 SD-01: Đăng Ký Tài Khoản

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant API
    participant DB

    User->>Client: Nhập họ tên, email, mật khẩu
    Client->>Client: Validate form (email format, pw ≥ 8 ký tự)
    Client->>API: mutation register(name, email, password)

    API->>DB: Kiểm tra email đã tồn tại chưa
    DB-->>API: Kết quả tìm kiếm

    alt Email đã tồn tại
        API-->>Client: Error: "Email đã được sử dụng"
        Client-->>User: Hiển thị thông báo lỗi
    else Email chưa tồn tại
        API->>API: Hash mật khẩu (bcrypt, salt=12)
        API->>DB: Tạo User mới (roles=["learner"], is_active=true)
        DB-->>API: User document đã tạo
        API->>API: Tạo JWT Access Token + Refresh Token
        API-->>Client: { user, accessToken, refreshToken }
        Client->>Client: Lưu token vào HttpOnly cookie
        Client-->>User: Chuyển hướng về trang chủ
    end
```

---

## 🔑 SD-02: Đăng Nhập

```mermaid
sequenceDiagram
    actor User
    participant Client
    participant API
    participant DB

    User->>Client: Nhập email + mật khẩu
    Client->>API: mutation login(email, password)

    API->>DB: Tìm user theo email
    DB-->>API: User document (hoặc null)

    alt Không tìm thấy user
        API-->>Client: Error: "Email hoặc mật khẩu không đúng"
    else Tìm thấy user
        API->>API: So sánh mật khẩu với hash (bcrypt.compare)

        alt Mật khẩu sai
            API-->>Client: Error: "Email hoặc mật khẩu không đúng"
        else Mật khẩu đúng
            API->>API: Kiểm tra is_active

            alt Tài khoản bị khóa
                API-->>Client: Error: "Tài khoản đã bị khóa"
            else Tài khoản hoạt động
                API->>API: Tạo JWT Access Token (1h) + Refresh Token (7d)
                API-->>Client: { user, accessToken, refreshToken, roles }
                Client->>Client: Lưu token, xác định role
                Client-->>User: Chuyển hướng Dashboard theo role
            end
        end
    end
```

---

## 📚 SD-03: Instructor Publish Khóa Học

```mermaid
sequenceDiagram
    actor Instructor
    participant Client
    participant Auth
    participant API
    participant DB
    participant Notif

    Instructor->>Client: Nhấn nút "Publish"
    Client->>API: mutation publishCourse(courseId)
    API->>Auth: Kiểm tra JWT Token
    Auth-->>API: { userId, roles }

    API->>DB: Lấy thông tin course
    DB-->>API: Course document

    API->>API: Kiểm tra instructor_id == userId
    alt Không phải chủ khóa học
        API-->>Client: Error 403: "Không có quyền"
    else Là chủ khóa học
        API->>DB: Đếm Section của course
        DB-->>API: Số lượng Section

        alt Không có Section nào
            API-->>Client: Error: "Khóa học chưa có chương nào"
        else Có ít nhất 1 Section
            API->>DB: Đếm Lesson trong các Section
            DB-->>API: Số lượng Lesson

            alt Không có Lesson nào
                API-->>Client: Error: "Khóa học chưa có bài học nào"
            else Có ít nhất 1 Lesson
                API->>DB: Cập nhật status = "published"
                DB-->>API: Course đã cập nhật
                API->>Notif: Tạo thông báo cho Instructor
                Notif-->>API: OK
                API-->>Client: { course: { status: "published" } }
                Client-->>Instructor: Thông báo "Publish thành công!"
            end
        end
    end
```

---

## 🎓 SD-04: Learner Đăng Ký Khóa Học

```mermaid
sequenceDiagram
    actor Learner
    participant Client
    participant Auth
    participant API
    participant DB
    participant Notif

    Learner->>Client: Nhấn "Đăng ký học"
    Client->>API: mutation enrollCourse(courseId)
    API->>Auth: Kiểm tra JWT Token
    Auth-->>API: { userId, roles: ["learner"] }

    API->>DB: Lấy thông tin course
    DB-->>API: Course document

    alt Course không published
        API-->>Client: Error: "Khóa học không còn khả dụng"
    else Course đang published
        API->>DB: Kiểm tra enrollment đã tồn tại chưa\n(learner_id + course_id)
        DB-->>API: Enrollment (hoặc null)

        alt Đã enrolled rồi
            API-->>Client: Error: "Bạn đã đăng ký khóa học này"
        else Chưa enrolled
            alt Khóa học miễn phí (price = 0)
                API->>DB: Tạo Enrollment mới\n(status=active, progress=0%)
                DB-->>API: Enrollment document
                API->>Notif: Tạo notification "Đăng ký thành công"
                Notif-->>Learner: 🔔 Thông báo đăng ký
                API-->>Client: { enrollment }
                Client-->>Learner: Chuyển đến trang học
            else Khóa học trả phí
                API-->>Client: Redirect đến trang thanh toán
                Note over Client,Learner: Xử lý thanh toán (ngoài phạm vi MVP)
            end
        end
    end
```

---

## 📖 SD-05: Learner Học Bài Video & Lưu Tiến Độ

```mermaid
sequenceDiagram
    actor Learner
    participant Client
    participant Auth
    participant API
    participant DB

    Learner->>Client: Chọn bài học Video
    Client->>API: query getLessonById(lessonId)
    API->>Auth: Kiểm tra JWT
    Auth-->>API: { userId }

    API->>DB: Kiểm tra Enrollment còn active không
    DB-->>API: Enrollment document

    alt Chưa enrolled
        API-->>Client: Error 403: "Bạn chưa đăng ký khóa học này"
    else Đã enrolled
        API->>DB: Lấy lesson_progress (nếu có)
        DB-->>API: { last_position_sec }
        API-->>Client: { lesson content, last_position_sec }
        Client-->>Learner: Phát video từ vị trí đã lưu

        loop Mỗi 10 giây khi đang xem
            Client->>API: mutation updateVideoPosition(lessonId, position)
            API->>DB: Upsert lesson_progress\n(last_position_sec = position)
            DB-->>API: OK
        end

        Learner->>Client: Đã xem ≥ 80% video
        Client->>Client: Hiển thị nút "Đánh dấu hoàn thành"
        Learner->>Client: Nhấn "Hoàn thành"
        Client->>API: mutation markLessonComplete(lessonId, enrollmentId)
        API->>DB: Cập nhật lesson_progress\n(is_completed=true, completed_at=now)
        API->>DB: Tính lại progress_percent\n= completed / total * 100
        DB-->>API: progress_percent mới

        alt progress_percent = 100
            API->>DB: Cập nhật enrollment\n(status=completed, completed_at=now)
            API-->>Client: { progress: 100, status: "completed" }
            Client-->>Learner: 🏆 "Chúc mừng! Bạn đã hoàn thành khóa học!"
        else progress_percent < 100
            API-->>Client: { progress_percent }
            Client-->>Learner: Cập nhật thanh tiến độ
        end
    end
```

---

## 💬 SD-06: Learner Nhắn Tin Instructor

```mermaid
sequenceDiagram
    actor Learner
    actor Instructor
    participant Client
    participant API
    participant DB
    participant Notif

    Learner->>Client: Soạn tin nhắn và nhấn Gửi
    Client->>API: mutation sendMessage(receiverId, courseId, content)
    API->>DB: Kiểm tra Learner đã enrolled courseId chưa
    DB-->>API: Enrollment (hoặc null)

    alt Chưa enrolled
        API-->>Client: Error: "Bạn chưa đăng ký khóa học này"
    else Đã enrolled
        API->>DB: Tạo Message mới\n(sender, receiver, course, is_read=false)
        DB-->>API: Message document
        API->>Notif: Tạo notification cho Instructor
        Notif-->>Instructor: 🔔 "Bạn có tin nhắn mới từ [Learner]"
        API-->>Client: { message }
        Client-->>Learner: Hiển thị tin nhắn đã gửi

        Instructor->>Client: Mở hộp thư, xem tin nhắn
        Client->>API: mutation markMessageRead(messageId)
        API->>DB: Cập nhật is_read = true
        DB-->>API: OK
        Instructor->>Client: Soạn và gửi phản hồi
        Client->>API: mutation sendMessage(learnerId, courseId, replyContent)
        API->>DB: Tạo Message phản hồi
        API->>Notif: Tạo notification cho Learner
        Notif-->>Learner: 🔔 "Instructor đã phản hồi tin nhắn của bạn"
    end
```

---

## 🎫 SD-07: Xử Lý Support Ticket

```mermaid
sequenceDiagram
    actor User
    actor Admin
    participant Client
    participant API
    participant DB
    participant Notif

    User->>Client: Điền form support ticket
    Client->>API: mutation createSupportTicket(subject, description, category)
    API->>DB: Tạo ticket\n(status=open, priority=medium, created_by=userId)
    DB-->>API: Ticket document
    API->>Notif: Thông báo Admin có ticket mới
    Notif-->>Admin: 🔔 "Ticket mới cần xử lý"
    API-->>Client: { ticket }
    Client-->>User: "Ticket đã gửi thành công. Mã: #XXXX"

    Admin->>Client: Xem danh sách ticket, lọc open + high priority
    Client->>API: query getAllTickets(status: "open")
    API->>DB: Lấy danh sách ticket
    DB-->>API: [Tickets]
    API-->>Client: Danh sách ticket

    Admin->>Client: Mở ticket, gán xử lý
    Client->>API: mutation assignTicket(ticketId, assignedTo)
    API->>DB: Cập nhật assigned_to, status=in_progress
    DB-->>API: Ticket đã cập nhật
    API->>Notif: Thông báo User "Ticket đang được xử lý"
    Notif-->>User: 🔔 "Ticket của bạn đang được xử lý"

    Admin->>Client: Giải quyết xong, nhấn Resolved
    Client->>API: mutation resolveTicket(ticketId)
    API->>DB: Cập nhật status=resolved, resolved_at=now
    DB-->>API: OK
    API->>Notif: Thông báo User "Ticket đã được giải quyết"
    Notif-->>User: 🔔 "Ticket #XXXX đã được giải quyết"
    API-->>Client: { ticket: { status: "resolved" } }
```

---

## 🛡️ SD-08: Admin Khóa Tài Khoản & Ghi Audit Log

```mermaid
sequenceDiagram
    actor Admin
    participant Client
    participant Auth
    participant API
    participant DB

    Admin->>Client: Tìm user cần khóa, nhấn "Khóa tài khoản"
    Client->>API: mutation toggleUserActive(userId, isActive: false)
    API->>Auth: Kiểm tra JWT + xác nhận role = admin
    Auth-->>API: { adminId, roles: ["admin"] }

    API->>API: Kiểm tra userId != adminId\n(Admin không tự khóa mình)

    alt Đang cố khóa chính mình
        API-->>Client: Error: "Không thể khóa tài khoản của chính mình"
    else Khóa tài khoản khác
        API->>DB: Lấy thông tin user cần khóa
        DB-->>API: User document

        alt User không tồn tại
            API-->>Client: Error: "Không tìm thấy tài khoản"
        else User tồn tại
            API->>DB: Cập nhật is_active = false
            DB-->>API: User đã cập nhật
            API->>DB: Ghi Audit Log\n(actor=adminId, action="lock_user",\ntarget=userId, ip, timestamp)
            DB-->>API: Audit log đã lưu
            API-->>Client: { user: { is_active: false } }
            Client-->>Admin: "Tài khoản đã bị khóa thành công"
        end
    end
```

---

## 📋 Tổng Hợp Các Sequence Diagram

| Mã | Tên Luồng | Độ Phức Tạp | Actors |
|----|----------|------------|--------|
| SD-01 | Đăng Ký Tài Khoản | ⭐⭐ | Guest, API, DB |
| SD-02 | Đăng Nhập | ⭐⭐⭐ | User, API, DB |
| SD-03 | Publish Khóa Học | ⭐⭐⭐ | Instructor, API, DB, Notif |
| SD-04 | Đăng Ký Học | ⭐⭐⭐ | Learner, API, DB, Notif |
| SD-05 | Học Video & Lưu Tiến Độ | ⭐⭐⭐⭐ | Learner, API, DB |
| SD-06 | Nhắn Tin | ⭐⭐⭐ | Learner, Instructor, Notif |
| SD-07 | Xử Lý Support Ticket | ⭐⭐⭐⭐ | User, Admin, DB, Notif |
| SD-08 | Khóa Tài Khoản & Audit | ⭐⭐⭐ | Admin, API, DB |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
