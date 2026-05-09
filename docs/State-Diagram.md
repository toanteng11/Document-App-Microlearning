# 🔄 State Diagram — Microlearning App

> **Mục đích:** Thể hiện vòng đời trạng thái của các entity quan trọng trong hệ thống bằng Mermaid State Diagram.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## 📌 Danh Sách Entity Có Trạng Thái

| Entity | Các Trạng Thái | Thuộc Tính |
|--------|--------------|-----------|
| **Course** | draft → published → archived | `courses.status` |
| **Enrollment** | active → completed / cancelled | `enrollments.status` |
| **Support Ticket** | open → in_progress → resolved → closed | `support_tickets.status` |
| **User Account** | active ↔ inactive | `users.is_active` |
| **Lesson Progress** | not_started → in_progress → completed | `lesson_progress.is_completed` |

---

## 📚 1. Course — Vòng Đời Khóa Học

```mermaid
stateDiagram-v2
    [*] --> draft : Instructor tạo khóa học mới

    draft --> published : Instructor nhấn Publish\n[Điều kiện: có ≥1 Section + ≥1 Lesson]
    draft --> deleted : Instructor xóa\n[Điều kiện: chưa có Enrollment]

    published --> archived : Instructor hoặc Admin archive\n[Khi nội dung vi phạm hoặc lỗi thời]
    published --> draft : Instructor chuyển về draft\n[Để chỉnh sửa lớn]

    archived --> published : Admin khôi phục\n[Sau khi nội dung được chỉnh sửa]
    archived --> deleted : Admin xóa vĩnh viễn\n[Hiếm khi dùng]

    deleted --> [*]
```

### 📋 Mô Tả Trạng Thái Course

| Trạng Thái | Mô Tả | Learner có thể thấy? | Learner có thể enroll? |
|-----------|-------|---------------------|----------------------|
| `draft` | Đang soạn thảo, chưa công bố | ❌ | ❌ |
| `published` | Đã công bố, hiển thị công khai | ✅ | ✅ |
| `archived` | Bị ẩn khỏi danh sách | ❌ | ❌ |
| `deleted` | Đã xóa khỏi hệ thống | ❌ | ❌ |

### ⚠️ Business Rules Liên Quan
- `draft → published`: Bắt buộc có ít nhất 1 Section chứa 1 Lesson (BR-COURSE-04)
- `published → deleted`: **Không thể** nếu đã có Enrollment (BR-COURSE-08)
- `archived`: Enrollment cũ vẫn còn hiệu lực, Learner đã enroll vẫn học được

---

## 🎓 2. Enrollment — Vòng Đời Đăng Ký Học

```mermaid
stateDiagram-v2
    [*] --> active : Learner đăng ký khóa học\n(Tạo Enrollment mới)

    active --> completed : Learner hoàn thành 100% bài học\n[System tự động cập nhật]
    active --> cancelled : Learner hủy đăng ký\n[Dữ liệu tiến độ vẫn giữ]

    cancelled --> active : Learner đăng ký lại\n[Tạo Enrollment mới, tiến độ = 0]

    completed --> [*] : Khóa học hoàn thành
```

### 📋 Mô Tả Trạng Thái Enrollment

| Trạng Thái | Mô Tả | `progress_percent` | Truy cập nội dung? |
|-----------|-------|--------------------|-------------------|
| `active` | Đang học | 0% → 99% | ✅ |
| `completed` | Hoàn thành khóa học | 100% | ✅ |
| `cancelled` | Đã hủy đăng ký | Giữ nguyên | ❌ |

### ⚠️ Business Rules Liên Quan
- `active → completed`: Hệ thống tự chuyển khi `progress_percent = 100` (BR-PROGRESS-05)
- `cancelled → active`: Tạo Enrollment mới, tiến độ bắt đầu lại từ 0 (BR-ENROLL-07)
- Enrollment **không bao giờ bị xóa** — chỉ thay đổi status (BR-ENROLL-06)

---

## 🎫 3. Support Ticket — Vòng Đời Yêu Cầu Hỗ Trợ

```mermaid
stateDiagram-v2
    [*] --> open : User tạo ticket\n(status=open, priority=medium)

    open --> in_progress : Admin gán người xử lý\n(assigned_to được set)
    open --> closed : Admin đóng trực tiếp\n(không cần xử lý)

    in_progress --> resolved : Admin giải quyết xong\n(resolved_at được ghi lại)
    in_progress --> open : Admin trả về để làm rõ thêm

    resolved --> closed : Admin đóng ticket\n(sau khi xác nhận)
    resolved --> in_progress : Vấn đề chưa thực sự giải quyết\n(Admin mở lại)

    closed --> [*] : Ticket kết thúc vĩnh viễn
```

### 📋 Mô Tả Trạng Thái Ticket

| Trạng Thái | Mô Tả | Ai có thể thay đổi? | User nhận thông báo? |
|-----------|-------|--------------------|--------------------|
| `open` | Mới tạo, chờ xử lý | Admin | ❌ |
| `in_progress` | Đang được xử lý | Admin | ✅ |
| `resolved` | Đã giải quyết | Admin | ✅ |
| `closed` | Đã đóng hoàn toàn | Admin | ✅ |

### ⚠️ Business Rules Liên Quan
- `open → in_progress`: Phải set `assigned_to` trước (BR-TICKET-04)
- `resolved`: Tự động ghi `resolved_at = now()` (BR-TICKET-05)
- `closed → *`: Không thể mở lại, user phải tạo ticket mới (BR-TICKET-07)

---

## 👤 4. User Account — Trạng Thái Tài Khoản

```mermaid
stateDiagram-v2
    [*] --> active : Người dùng đăng ký\n(is_active = true)

    active --> inactive : Admin khóa tài khoản\n(is_active = false)\n[Lý do: vi phạm chính sách]

    inactive --> active : Admin mở khóa\n(is_active = true)

    note right of inactive
        Người dùng bị khóa:
        - Không thể đăng nhập
        - Token hiện tại bị vô hiệu
        - Dữ liệu vẫn được giữ
    end note
```

### 📋 Mô Tả Trạng Thái User

| Trạng Thái | Mô Tả | Đăng nhập được? | Dữ liệu? |
|-----------|-------|----------------|---------|
| `active` (`is_active=true`) | Tài khoản hoạt động bình thường | ✅ | Đầy đủ |
| `inactive` (`is_active=false`) | Tài khoản bị khóa | ❌ | Giữ nguyên |

### ⚠️ Business Rules Liên Quan
- Chỉ Admin thay đổi `is_active` (BR-AUTH-05)
- Tài khoản không bao giờ bị xóa vĩnh viễn (BR-AUTH-07)
- Admin không thể khóa chính tài khoản Admin của mình (BR-ROLE-04)

---

## 📝 5. Lesson Progress — Trạng Thái Tiến Độ Bài Học

```mermaid
stateDiagram-v2
    [*] --> not_started : Learner enroll khóa học\n(lesson_progress chưa có record)

    not_started --> in_progress : Learner mở bài học lần đầu\n(Tạo lesson_progress record)

    in_progress --> in_progress : Learner xem/đọc\n(last_position_sec cập nhật)

    in_progress --> completed : Learner nhấn Hoàn thành\n[Video: phải xem ≥80%]

    note right of completed
        is_completed = true
        Không thể hoàn tác
        (một chiều)
    end note
```

### 📋 Mô Tả Trạng Thái Lesson Progress

| Trạng Thái | Mô Tả | Record trong DB? | `is_completed` |
|-----------|-------|-----------------|----------------|
| `not_started` | Chưa mở bài học | ❌ (chưa có) | — |
| `in_progress` | Đang học | ✅ | `false` |
| `completed` | Đã hoàn thành | ✅ | `true` |

### ⚠️ Business Rules Liên Quan
- Video phải xem ≥80% mới được đánh dấu hoàn thành (BR-PROGRESS-03)
- `completed = true` là trạng thái một chiều, không thể bỏ (BR-PROGRESS-04)
- `last_position_sec` cập nhật mỗi 10 giây để resume video (BR-PROGRESS-07)

---

## 📊 Tổng Hợp Các Chuyển Trạng Thái

| Entity | Từ | Đến | Điều Kiện | Ai Thực Hiện |
|--------|----|-----|-----------|-------------|
| Course | `draft` | `published` | ≥1 Section + ≥1 Lesson | Instructor |
| Course | `published` | `archived` | Bất kỳ lúc nào | Instructor, Admin |
| Course | `archived` | `published` | Admin xác nhận nội dung ổn | Admin |
| Course | `draft` | `deleted` | Chưa có Enrollment | Instructor |
| Enrollment | `(new)` | `active` | Course đang published | Learner |
| Enrollment | `active` | `completed` | progress_percent = 100 | System tự động |
| Enrollment | `active` | `cancelled` | Learner yêu cầu | Learner |
| Enrollment | `cancelled` | `active` | Learner đăng ký lại | Learner |
| Ticket | `(new)` | `open` | User tạo | User |
| Ticket | `open` | `in_progress` | Admin gán xử lý | Admin |
| Ticket | `in_progress` | `resolved` | Vấn đề được giải quyết | Admin |
| Ticket | `resolved` | `closed` | Admin đóng | Admin |
| User | `active` | `inactive` | Vi phạm chính sách | Admin |
| User | `inactive` | `active` | Admin mở khóa | Admin |
| Lesson | `not_started` | `in_progress` | Learner mở bài | Learner |
| Lesson | `in_progress` | `completed` | Nhấn hoàn thành (video ≥80%) | Learner |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
