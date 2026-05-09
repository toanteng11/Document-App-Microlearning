# 📋 Functional Requirements — Microlearning App

> **Mục đích:** Đặc tả chi tiết các yêu cầu chức năng của hệ thống.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## Quy Ước

| Mức Ưu Tiên | Ký Hiệu | Ý Nghĩa |
|------------|---------|---------|
| Bắt buộc | `[MUST]` | Phải có trong MVP |
| Nên có | `[SHOULD]` | Quan trọng nhưng có thể trì hoãn |
| Tùy chọn | `[COULD]` | Nâng cao, làm sau |

---

## 🔐 Nhóm FR-01: Xác Thực & Tài Khoản

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-001** | Đăng ký tài khoản | Người dùng nhập họ tên, email, mật khẩu (≥8 ký tự). Hệ thống kiểm tra email chưa tồn tại, mã hóa mật khẩu bcrypt, tạo tài khoản với role `learner`. | Guest | `[MUST]` |
| **FR-002** | Đăng nhập | Người dùng nhập email + mật khẩu. Hệ thống xác thực, kiểm tra `is_active`, trả về JWT Access Token (1h) và Refresh Token (7d). Phân hướng theo role. | Guest | `[MUST]` |
| **FR-003** | Đăng xuất | Vô hiệu hóa Refresh Token hiện tại. Xóa token khỏi client. | All | `[MUST]` |
| **FR-004** | Làm mới token | Dùng Refresh Token hợp lệ để lấy Access Token mới mà không cần đăng nhập lại. | All | `[MUST]` |
| **FR-005** | Quên mật khẩu | Nhập email → hệ thống gửi link reset có thời hạn 15 phút. | Guest | `[MUST]` |
| **FR-006** | Đặt lại mật khẩu | Dùng token từ email để đặt mật khẩu mới. Token chỉ dùng một lần. | Guest | `[MUST]` |
| **FR-007** | Đổi mật khẩu | Người dùng đã đăng nhập nhập mật khẩu cũ + mật khẩu mới để thay đổi. | All | `[MUST]` |

---

## 👤 Nhóm FR-02: Quản Lý Hồ Sơ

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-008** | Xem hồ sơ cá nhân | Hiển thị họ tên, email, ảnh đại diện, bio, danh sách vai trò. | All | `[MUST]` |
| **FR-009** | Cập nhật hồ sơ | Cho phép sửa họ tên và bio. Email không thể thay đổi sau khi đăng ký. | All | `[MUST]` |
| **FR-010** | Upload ảnh đại diện | Upload file ảnh (jpg/png, tối đa 2MB) lên Cloud Storage. Lưu URL vào `avatar_url`. | All | `[SHOULD]` |
| **FR-011** | Admin xem danh sách user | Lấy tất cả tài khoản có phân trang, lọc theo role và trạng thái. | Admin | `[MUST]` |
| **FR-012** | Admin thay đổi role | Admin gán hoặc thu hồi role `instructor` cho tài khoản. Ghi audit log. | Admin | `[MUST]` |
| **FR-013** | Admin khóa/mở tài khoản | Chuyển `is_active` = false/true. Tài khoản bị khóa không thể đăng nhập. | Admin | `[MUST]` |

---

## 📚 Nhóm FR-03: Quản Lý Khóa Học

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-014** | Duyệt danh sách khóa học | Hiển thị khóa học `published` dạng lưới/danh sách với ảnh bìa, tên, giá, số học viên. | Guest, Learner | `[MUST]` |
| **FR-015** | Tìm kiếm khóa học | Lọc theo từ khóa, danh mục, trình độ (`beginner/intermediate/advanced`), giá (free/paid). | Guest, Learner | `[MUST]` |
| **FR-016** | Xem chi tiết khóa học | Hiển thị mô tả, danh sách Section/Lesson, thông tin Instructor, giá và nút đăng ký. | Guest, Learner | `[MUST]` |
| **FR-017** | Tạo khóa học mới | Instructor nhập tiêu đề (≥10 ký tự), mô tả, danh mục, trình độ, giá, ảnh bìa. Lưu `status = draft`. | Instructor | `[MUST]` |
| **FR-018** | Chỉnh sửa khóa học | Instructor sửa bất kỳ thông tin nào của khóa học (trừ instructor_id). | Instructor | `[MUST]` |
| **FR-019** | Upload ảnh bìa | Upload ảnh bìa khóa học lên Cloud Storage. | Instructor | `[SHOULD]` |
| **FR-020** | Publish khóa học | Chuyển `status = published`. Yêu cầu có ít nhất 1 Section và 1 Lesson. | Instructor | `[MUST]` |
| **FR-021** | Archive khóa học | Ẩn khóa học khỏi danh sách công khai (`status = archived`). Không xóa enrollment. | Instructor, Admin | `[MUST]` |
| **FR-022** | Xóa khóa học | Chỉ xóa được khi `status = draft` và chưa có enrollment nào. | Instructor | `[SHOULD]` |
| **FR-023** | Admin xem tất cả khóa học | Xem cả khóa draft/published/archived để kiểm duyệt. | Admin | `[MUST]` |
| **FR-024** | Xem thống kê khóa học | Hiển thị: số enrollment, % hoàn thành trung bình, bài học có tỷ lệ bỏ cao nhất. | Instructor, Admin | `[SHOULD]` |

---

## 🗂️ Nhóm FR-04: Quản Lý Section & Lesson

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-025** | Tạo Section | Instructor tạo chương học với tên và mô tả. `order` tự tăng. | Instructor | `[MUST]` |
| **FR-026** | Sửa/Xóa Section | Sửa tên, mô tả Section. Xóa Section sẽ cascade xóa toàn bộ Lesson bên trong. | Instructor | `[MUST]` |
| **FR-027** | Sắp xếp Section | Kéo thả để thay đổi thứ tự hiển thị của các Section. | Instructor | `[SHOULD]` |
| **FR-028** | Tạo bài học Video | Nhập tiêu đề, upload file video (mp4/webm), thêm script tùy chọn. | Instructor | `[MUST]` |
| **FR-029** | Tạo bài học Flashcard | Nhập tiêu đề, tạo ít nhất 2 cặp thẻ Hỏi-Đáp. Có thể thêm/xóa thẻ tự do. | Instructor | `[MUST]` |
| **FR-030** | Tạo bài học Article | Nhập tiêu đề, soạn nội dung rich text (≥100 ký tự). | Instructor | `[MUST]` |
| **FR-031** | Sửa/Xóa Lesson | Chỉnh sửa nội dung và thứ tự bài học. Xóa bài học xóa cả lesson_progress liên quan. | Instructor | `[MUST]` |
| **FR-032** | Đặt bài học free preview | Đánh dấu bài học có thể xem mà không cần đăng ký. Mặc định bài đầu tiên. | Instructor | `[MUST]` |
| **FR-033** | Upload Video | Upload file video lên Cloud Storage, hiển thị tiến độ upload. | Instructor | `[MUST]` |

---

## 🎓 Nhóm FR-05: Đăng Ký & Học Tập

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-034** | Đăng ký khóa học miễn phí | Learner nhấn đăng ký, tạo Enrollment ngay lập tức nếu `price = 0`. | Learner | `[MUST]` |
| **FR-035** | Kiểm tra trạng thái enrollment | Hệ thống kiểm tra Learner đã enrolled chưa, ngăn đăng ký trùng. | Learner | `[MUST]` |
| **FR-036** | Hủy đăng ký | Chuyển `enrollment.status = cancelled`. Không xóa tiến độ. | Learner | `[SHOULD]` |
| **FR-037** | Xem danh sách khóa học của tôi | Hiển thị tất cả enrollment với trạng thái và % tiến độ. | Learner | `[MUST]` |
| **FR-038** | Học bài Video | Phát video, tự động lưu vị trí dừng mỗi 10 giây (`last_position_sec`). Tiếp tục từ chỗ dừng khi mở lại. | Learner | `[MUST]` |
| **FR-039** | Học bài Flashcard | Hiển thị mặt trước thẻ, click để lật xem mặt sau. Điều hướng qua lại giữa các thẻ. | Learner | `[MUST]` |
| **FR-040** | Đọc bài Article | Hiển thị nội dung rich text, cuộn trang. | Learner | `[MUST]` |
| **FR-041** | Đánh dấu hoàn thành bài | Learner nhấn "Hoàn thành". Với video: phải xem ≥80% mới hiển thị nút. `is_completed = true` không thể hoàn tác. | Learner | `[MUST]` |
| **FR-042** | Tính tiến độ tự động | Sau mỗi lần đánh dấu hoàn thành, tính lại `progress_percent = (số bài completed / tổng bài) × 100`. | System | `[MUST]` |
| **FR-043** | Hoàn thành khóa học | Khi `progress_percent = 100`, tự động đổi `enrollment.status = completed` và gửi thông báo. | System | `[MUST]` |
| **FR-044** | Xem tiến độ chi tiết | Hiển thị từng Section và trạng thái hoàn thành của từng Lesson. | Learner | `[MUST]` |

---

## 💬 Nhóm FR-06: Tin Nhắn

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-045** | Gửi tin nhắn | Learner gửi tin nhắn cho Instructor trong khóa đã enrolled. Instructor gửi lại. Nội dung không được trống. | Learner, Instructor | `[MUST]` |
| **FR-046** | Xem lịch sử hội thoại | Hiển thị toàn bộ tin nhắn giữa 2 người trong một khóa học, sắp xếp theo thời gian. | Learner, Instructor | `[MUST]` |
| **FR-047** | Đánh dấu đã đọc | `is_read = true` khi người nhận mở xem tin nhắn. | Learner, Instructor | `[MUST]` |
| **FR-048** | Đếm tin chưa đọc | Hiển thị badge số lượng tin nhắn chưa đọc trên icon hộp thư. | Learner, Instructor | `[SHOULD]` |

---

## 🎫 Nhóm FR-07: Support Ticket

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-049** | Tạo ticket hỗ trợ | Nhập tiêu đề (≥10 ký tự), mô tả, chọn danh mục. Mặc định `status=open`, `priority=medium`. | All | `[MUST]` |
| **FR-050** | Xem ticket của tôi | Liệt kê tất cả ticket người dùng đã tạo cùng trạng thái hiện tại. | All | `[MUST]` |
| **FR-051** | Admin xem tất cả ticket | Xem tất cả ticket, lọc theo status/priority/category. | Admin | `[MUST]` |
| **FR-052** | Admin gán xử lý | Gán `assigned_to` và chuyển `status = in_progress`. | Admin | `[MUST]` |
| **FR-053** | Admin giải quyết ticket | Đổi `status = resolved`, ghi `resolved_at`. Gửi thông báo cho người tạo. | Admin | `[MUST]` |
| **FR-054** | Đóng ticket | Đổi `status = closed`. Ticket đóng không thể mở lại. | Admin | `[SHOULD]` |

---

## 🔔 Nhóm FR-08: Thông Báo

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-055** | Tạo thông báo tự động | Hệ thống tự tạo notification khi: đăng ký thành công, có tin nhắn mới, ticket cập nhật, hoàn thành khóa học. | System | `[MUST]` |
| **FR-056** | Xem danh sách thông báo | Hiển thị tất cả thông báo sắp xếp mới nhất trước, phân biệt đã đọc/chưa đọc. | All | `[MUST]` |
| **FR-057** | Đánh dấu đã đọc | Đổi `is_read = true` cho một hoặc tất cả thông báo. | All | `[MUST]` |
| **FR-058** | Badge thông báo chưa đọc | Hiển thị số lượng thông báo chưa đọc trên thanh điều hướng. | All | `[SHOULD]` |

---

## 🛡️ Nhóm FR-09: Quản Trị & Audit

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|----|--------------|----------------|-------|---------|
| **FR-059** | Dashboard Admin | Hiển thị: tổng user, khóa học published, enrollment hôm nay, ticket đang mở. | Admin | `[MUST]` |
| **FR-060** | Ghi Audit Log | Tự động ghi log khi Admin thực hiện: thay đổi role, khóa user, archive course. Lưu: actor, action, target, IP, thời gian. | System | `[MUST]` |
| **FR-061** | Xem Audit Log | Hiển thị lịch sử hành động có bộ lọc theo actor, action, khoảng thời gian. Chỉ đọc, không sửa được. | Admin | `[MUST]` |

---

## 📊 Thống Kê Tổng Hợp

| Nhóm | Số FR | MUST | SHOULD | COULD |
|------|-------|------|--------|-------|
| Xác thực | 7 | 7 | 0 | 0 |
| Hồ sơ | 6 | 4 | 2 | 0 |
| Khóa học | 11 | 8 | 3 | 0 |
| Section & Lesson | 9 | 7 | 2 | 0 |
| Đăng ký & Học tập | 11 | 10 | 1 | 0 |
| Tin nhắn | 4 | 3 | 1 | 0 |
| Support Ticket | 6 | 5 | 1 | 0 |
| Thông báo | 4 | 3 | 1 | 0 |
| Quản trị & Audit | 3 | 3 | 0 | 0 |
| **Tổng** | **61** | **50** | **11** | **0** |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
