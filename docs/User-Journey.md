# 🗺️ User Journey Map — Microlearning App

> **Mục đích:** Mô tả hành trình của từng Actor khi tương tác với hệ thống — họ vào để làm gì, đi qua bước nào, cảm nhận ra sao.  
> **Nguồn:** Tham khảo từ Udemy, Coursera, Duolingo + suy luận từ bài toán Problem-context.md  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Tổng Quan Các Actor

| Actor | Mục Tiêu Chính | Tần Suất Sử Dụng |
|-------|---------------|-----------------|
| 🎓 **Learner** (Học viên) | Tìm kiếm, đăng ký và hoàn thành khóa học | Hàng ngày |
| 👨‍🏫 **Instructor** (Giảng viên) | Tạo, quản lý khóa học và hỗ trợ học viên | Hàng tuần |
| 🛡️ **Admin** (Quản trị viên) | Kiểm soát nền tảng, kiểm duyệt, xử lý vấn đề | Hàng ngày |

---

## 🎓 Actor 1: LEARNER (Học Viên)

> *"Tôi muốn học một kỹ năng mới trong thời gian rảnh, không cần ngồi học cả ngày."*

### 🎯 Mục Tiêu
- Tìm khóa học phù hợp với nhu cầu và trình độ
- Học theo tiến độ của bản thân, mọi lúc mọi nơi
- Theo dõi được mình đã học đến đâu
- Liên hệ được với Giảng viên khi gặp khó khăn

---

### 🗺️ Hành Trình Learner

```
[Giai đoạn 1: Khám Phá]
        │
        ▼
  Tìm kiếm trên Google
  → "học React miễn phí"
        │
        ▼
  Vào trang chủ Microlearning App
  → Xem danh sách khóa học nổi bật
  → Tìm kiếm theo từ khóa / danh mục
        │
        ▼
  Xem trang chi tiết khóa học
  → Đọc mô tả, xem ảnh bìa
  → Kiểm tra danh sách bài học
  → Xem thử bài học miễn phí (free preview)

[Giai đoạn 2: Đăng Ký]
        │
        ▼
  Quyết định đăng ký
  → Nhấn nút "Đăng ký học"
  → Nếu chưa có tài khoản → Đăng ký / Đăng nhập
  → Xác nhận đăng ký (khóa miễn phí: ngay lập tức)
        │
        ▼
  Nhận thông báo đăng ký thành công

[Giai đoạn 3: Học Tập]
        │
        ▼
  Vào trang "Khóa học của tôi"
  → Chọn khóa học để tiếp tục
  → Hệ thống hiển thị bài học tiếp theo
        │
        ▼
  Học từng bài theo thứ tự
  → Video: Xem video, dừng/tiếp tục
  → Flashcard: Lật thẻ, ghi nhớ khái niệm
  → Article: Đọc bài viết, cuộn trang
        │
        ▼
  Đánh dấu "Hoàn thành bài học"
  → Tiến độ cập nhật tự động
  → Chuyển sang bài kế tiếp

[Giai đoạn 4: Tương Tác]
        │
        ▼
  Gặp vấn đề không hiểu
  → Nhắn tin cho Instructor
  → Chờ phản hồi, nhận thông báo khi có trả lời

[Giai đoạn 5: Hoàn Thành]
        │
        ▼
  Hoàn thành 100% khóa học
  → Nhận thông báo chúc mừng
  → Tiến độ cập nhật: Completed
```

---

### 😊 Cảm Nhận Theo Từng Giai Đoạn

```mermaid
journey
    title Hành Trình Học Viên (Learner)
    section Khám Phá
      Tìm kiếm khóa học     : 3: Learner
      Xem trang chi tiết    : 4: Learner
      Xem bài học free preview: 5: Learner
    section Đăng Ký
      Tạo tài khoản         : 3: Learner
      Đăng ký khóa học      : 5: Learner
    section Học Tập
      Học video bài đầu     : 5: Learner
      Học flashcard         : 4: Learner
      Đọc article           : 4: Learner
      Đánh dấu hoàn thành   : 5: Learner
    section Tương Tác
      Nhắn tin Instructor   : 3: Learner
      Nhận phản hồi         : 5: Learner
    section Hoàn Thành
      Xem tiến độ 100 pct   : 5: Learner
```

---

### ⚠️ Điểm Đau (Pain Points) & Cơ Hội

| Pain Point | Cơ Hội Cải Thiện |
|------------|-----------------|
| Quên mình đang học gì | Dashboard rõ ràng, hiển thị khóa học đang học |
| Mất chỗ xem video lần trước | Tính năng "Tiếp tục từ chỗ dừng" |
| Không biết còn bao nhiêu bài | Thanh tiến độ % luôn hiển thị |
| Khó liên hệ Instructor | Ô chat ngay trong trang khóa học |

---

---

## 👨‍🏫 Actor 2: INSTRUCTOR (Giảng Viên)

> *"Tôi muốn chia sẻ kiến thức của mình, tạo ra khóa học chất lượng và theo dõi học viên học tập ra sao."*

### 🎯 Mục Tiêu
- Tạo và quản lý khóa học một cách dễ dàng
- Upload nội dung đa dạng: Video, Flashcard, Article
- Xem số liệu học viên để cải thiện nội dung
- Tương tác và hỗ trợ học viên khi cần

---

### 🗺️ Hành Trình Instructor

```
[Giai đoạn 1: Gia Nhập Nền Tảng]
        │
        ▼
  Đăng ký tài khoản Learner
  → Liên hệ Admin xin nâng lên Instructor
  → Admin phê duyệt, gán role Instructor
  → Nhận email xác nhận

[Giai đoạn 2: Tạo Khóa Học Mới]
        │
        ▼
  Đăng nhập → Vào Dashboard Instructor
  → Nhấn "Tạo khóa học mới"
  → Điền thông tin cơ bản:
     • Tiêu đề, mô tả
     • Danh mục, trình độ
     • Ảnh bìa, giá
  → Lưu nháp (status: draft)

[Giai đoạn 3: Xây Dựng Nội Dung]
        │
        ▼
  Tạo Sections (chương học)
  → Đặt tên, xếp thứ tự
        │
        ▼
  Tạo Lessons trong từng Section
  → Chọn loại: Video / Flashcard / Article
  → Upload / nhập nội dung:
     • Video: Upload file hoặc dán link
     • Flashcard: Tạo các cặp Hỏi-Đáp
     • Article: Soạn nội dung dạng văn bản
  → Đặt thứ tự bài học
  → Chỉ định bài học preview miễn phí

[Giai đoạn 4: Kiểm Tra & Publish]
        │
        ▼
  Xem trước khóa học như Learner
  → Kiểm tra nội dung, thứ tự bài học
  → Sửa nếu cần
        │
        ▼
  Nhấn "Publish"
  → Khóa học hiển thị công khai
  → Nhận thông báo publish thành công

[Giai đoạn 5: Quản Lý & Tương Tác]
        │
        ▼
  Xem Dashboard thống kê:
  → Số Learner đã đăng ký
  → Tiến độ trung bình của học viên
  → Bài học nào có tỷ lệ bỏ cao
        │
        ▼
  Nhận và trả lời tin nhắn từ Learner
  → Nhận thông báo có tin nhắn mới
  → Phản hồi trong ô chat

[Giai đoạn 6: Cập Nhật Nội Dung]
        │
        ▼
  Phát hiện nội dung lỗi thời
  → Chỉnh sửa Lesson trực tiếp
  → Thêm Section / Lesson mới
  → Khóa học cập nhật tức thời với Learner đang học
```

---

### 😊 Cảm Nhận Theo Từng Giai Đoạn

```mermaid
journey
    title Hành Trình Giảng Viên (Instructor)
    section Gia Nhập
      Đăng ký tài khoản     : 4: Instructor
      Được Admin duyệt role  : 3: Instructor
    section Tạo Khóa Học
      Điền thông tin course  : 4: Instructor
      Tạo Sections           : 4: Instructor
      Upload Video           : 3: Instructor
      Tạo Flashcard          : 5: Instructor
      Viết Article           : 4: Instructor
    section Publish
      Xem preview            : 5: Instructor
      Nhấn Publish           : 5: Instructor
    section Quản Lý
      Xem số liệu học viên  : 5: Instructor
      Trả lời tin nhắn       : 4: Instructor
      Cập nhật nội dung      : 4: Instructor
```

---

### ⚠️ Điểm Đau (Pain Points) & Cơ Hội

| Pain Point | Cơ Hội Cải Thiện |
|------------|-----------------|
| Upload video mất nhiều thời gian | Progress bar rõ ràng khi upload |
| Không biết học viên đang gặp khó khăn ở đâu | Báo cáo tỷ lệ hoàn thành theo từng bài |
| Khó tổ chức lại thứ tự bài học | Drag-and-drop để sắp xếp Section/Lesson |
| Trả lời từng học viên tốn thời gian | Tính năng FAQ / thông báo chung |

---

---

## 🛡️ Actor 3: ADMIN (Quản Trị Viên)

> *"Tôi cần đảm bảo nền tảng hoạt động trơn tru, nội dung chất lượng và người dùng được hỗ trợ đầy đủ."*

### 🎯 Mục Tiêu
- Kiểm soát toàn bộ người dùng và nội dung
- Phê duyệt và kiểm duyệt khóa học
- Xử lý yêu cầu hỗ trợ từ người dùng
- Theo dõi sức khỏe tổng thể của hệ thống

---

### 🗺️ Hành Trình Admin

```
[Giai đoạn 1: Bắt Đầu Ca Làm Việc]
        │
        ▼
  Đăng nhập bằng tài khoản Admin
  → Vào Dashboard tổng quan
  → Xem các chỉ số chính:
     • Người dùng mới hôm nay
     • Khóa học mới cần duyệt
     • Ticket hỗ trợ chưa xử lý
     • Hoạt động bất thường

[Giai đoạn 2: Quản Lý Người Dùng]
        │
        ▼
  Xem danh sách người dùng
  → Tìm kiếm theo email / tên
  → Xem chi tiết tài khoản:
     • Vai trò hiện tại
     • Trạng thái hoạt động
     • Lịch sử đăng ký khóa học
        │
        ▼
  Thực hiện thao tác:
  → Nâng role Learner → Instructor
  → Khóa tài khoản vi phạm
  → Xem audit log của tài khoản

[Giai đoạn 3: Kiểm Duyệt Khóa Học]
        │
        ▼
  Xem danh sách khóa học mới / báo cáo
  → Mở từng khóa học để kiểm tra:
     • Nội dung có chất lượng không?
     • Có vi phạm bản quyền không?
     • Tiêu đề / mô tả có phù hợp không?
        │
        ▼
  Quyết định:
  → Approve: Giữ nguyên, published
  → Archive: Ẩn khóa học vi phạm
  → Liên hệ Instructor yêu cầu chỉnh sửa

[Giai đoạn 4: Xử Lý Support Ticket]
        │
        ▼
  Vào danh sách Support Tickets
  → Lọc theo: status (open), priority (high)
  → Chọn ticket cần xử lý
  → Đọc mô tả vấn đề
        │
        ▼
  Xử lý:
  → Gán `assigned_to` cho nhân viên phụ trách
  → Cập nhật status → in_progress
  → Sau khi giải quyết: status → resolved
  → Gửi thông báo cho người dùng

[Giai đoạn 5: Xem Báo Cáo & Audit Log]
        │
        ▼
  Xem thống kê hệ thống:
  → Khóa học phổ biến nhất
  → Instructor có nhiều học viên nhất
  → Tỷ lệ hoàn thành khóa học toàn hệ thống
        │
        ▼
  Tra cứu Audit Log khi cần:
  → Ai đã thực hiện hành động gì?
  → Thời điểm nào? IP nào?
  → Dùng khi điều tra sự cố bảo mật
```

---

### 😊 Cảm Nhận Theo Từng Giai Đoạn

```mermaid
journey
    title Hành Trình Quản Trị Viên (Admin)
    section Bắt Đầu Ngày Làm Việc
      Đăng nhập Admin       : 5: Admin
      Xem Dashboard tổng quan: 5: Admin
    section Quản Lý Người Dùng
      Tìm kiếm người dùng   : 4: Admin
      Nâng role Instructor   : 4: Admin
      Khóa tài khoản vi phạm: 3: Admin
    section Kiểm Duyệt
      Xem khóa học mới       : 4: Admin
      Kiểm tra nội dung      : 3: Admin
      Archive vi phạm        : 2: Admin
    section Hỗ Trợ
      Xem ticket open        : 3: Admin
      Gán người xử lý        : 4: Admin
      Đóng ticket resolved   : 5: Admin
    section Báo Cáo
      Xem thống kê hệ thống : 5: Admin
      Tra cứu audit log      : 4: Admin
```

---

### ⚠️ Điểm Đau (Pain Points) & Cơ Hội

| Pain Point | Cơ Hội Cải Thiện |
|------------|-----------------|
| Quá nhiều ticket cùng lúc | Hệ thống ưu tiên tự động theo priority |
| Kiểm duyệt nội dung tốn thời gian | Preview nhanh ngay trong trang admin |
| Khó biết ai đã làm gì trong hệ thống | Audit log chi tiết, có bộ lọc thông minh |
| Không có cảnh báo sớm khi có vấn đề | Dashboard với cảnh báo real-time |

---

---

## 📊 So Sánh Hành Trình Các Actor

| Tiêu Chí | 🎓 Learner | 👨‍🏫 Instructor | 🛡️ Admin |
|----------|-----------|--------------|--------|
| **Mục tiêu chính** | Học & hoàn thành khóa học | Tạo & quản lý khóa học | Kiểm soát & vận hành nền tảng |
| **Tần suất dùng** | Hàng ngày | Hàng tuần | Hàng ngày |
| **Giai đoạn quan trọng nhất** | Giai đoạn Học Tập | Giai đoạn Xây Dựng Nội Dung | Giai đoạn Xử Lý Ticket & Kiểm Duyệt |
| **Điểm vui nhất** | Hoàn thành 100% khóa học | Thấy học viên đăng ký | Xử lý xong ticket phức tạp |
| **Điểm đau lớn nhất** | Mất chỗ xem, không biết tiến độ | Upload chậm, thiếu số liệu | Quá tải ticket, khó kiểm duyệt |
| **Tương tác chính** | Với nội dung & Instructor | Với nội dung & Learner | Với Người dùng & Hệ thống |

---

## 🔗 Liên Kết Với Tài Liệu Khác

| Hành Trình | Business Rules Liên Quan | Collection Liên Quan |
|-----------|------------------------|---------------------|
| Learner đăng ký | BR-ENROLL-01 đến 08 | `enrollments`, `users` |
| Learner học bài | BR-PROGRESS-01 đến 08 | `lesson_progress`, `lessons` |
| Learner nhắn tin | BR-MSG-01 đến 06 | `messages` |
| Instructor tạo khóa | BR-COURSE-01 đến 11 | `courses`, `sections`, `lessons` |
| Instructor publish | BR-COURSE-06 | `courses.status` |
| Admin quản lý user | BR-ROLE-03 đến 06 | `users.roles`, `users.is_active` |
| Admin xử lý ticket | BR-TICKET-03 đến 07 | `support_tickets` |
| Admin audit | BR-OPS-03 đến 04 | `audit_logs` |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
