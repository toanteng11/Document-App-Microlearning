# 📋 Business Rules — Microlearning App

> **Mục đích:** Tập hợp toàn bộ các ràng buộc nghiệp vụ của hệ thống Microlearning, từ phía người dùng đến quản trị viên.  
> **Phạm vi áp dụng:** Tất cả các vai trò — Admin, Instructor, Learner  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Phân Loại Business Rules

| Nhóm | Ký Hiệu | Phạm Vi |
|------|---------|---------|
| Xác thực & Tài khoản | `BR-AUTH` | Tất cả người dùng |
| Phân quyền & Vai trò | `BR-ROLE` | Admin, Instructor, Learner |
| Khóa học | `BR-COURSE` | Instructor, Admin |
| Nội dung bài học | `BR-LESSON` | Instructor |
| Đăng ký học | `BR-ENROLL` | Learner |
| Tiến độ học tập | `BR-PROGRESS` | Learner |
| Tin nhắn | `BR-MSG` | Learner, Instructor |
| Hỗ trợ & Ticket | `BR-TICKET` | Tất cả người dùng, Admin |
| Thông báo | `BR-NOTIF` | Hệ thống |
| Kiểm duyệt & Vận hành | `BR-OPS` | Admin |

---

## 1. 🔐 Xác Thực & Tài Khoản (`BR-AUTH`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-AUTH-01** | Email phải là duy nhất | Không có 2 tài khoản nào dùng cùng một địa chỉ email trong hệ thống |
| **BR-AUTH-02** | Định dạng email hợp lệ | Email phải đúng format `xxx@domain.com`, hệ thống từ chối email không hợp lệ |
| **BR-AUTH-03** | Mật khẩu tối thiểu 8 ký tự | Mật khẩu phải có ít nhất 8 ký tự, gồm chữ và số |
| **BR-AUTH-04** | Mật khẩu phải được mã hóa | Mật khẩu lưu trong CSDL dưới dạng hash (bcrypt), không bao giờ lưu plain text |
| **BR-AUTH-05** | Tài khoản bị khóa không thể đăng nhập | Nếu `is_active = false`, hệ thống từ chối đăng nhập và hiển thị thông báo |
| **BR-AUTH-06** | JWT Token có thời hạn | Access token hết hạn sau 1 giờ; Refresh token hết hạn sau 7 ngày |
| **BR-AUTH-07** | Không thể xóa tài khoản vĩnh viễn | Hệ thống chỉ cho phép vô hiệu hóa (`is_active = false`), không xóa khỏi CSDL |
| **BR-AUTH-08** | Chỉ chủ tài khoản mới đổi được mật khẩu | Admin không thể biết hoặc đặt lại mật khẩu trực tiếp; chỉ gửi link reset qua email |

---

## 2. 👥 Phân Quyền & Vai Trò (`BR-ROLE`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-ROLE-01** | Hệ thống có 3 vai trò cố định | `admin`, `instructor`, `learner` — không tạo thêm vai trò ngoài 3 loại này |
| **BR-ROLE-02** | Một người dùng có thể có nhiều vai trò | Ví dụ: Một người vừa là `instructor` vừa là `learner` |
| **BR-ROLE-03** | Chỉ Admin mới được gán/thu hồi vai trò | Người dùng không thể tự nâng quyền của mình |
| **BR-ROLE-04** | Admin không thể tự thu hồi quyền Admin của chính mình | Ngăn trường hợp hệ thống mất Admin |
| **BR-ROLE-05** | Learner không có quyền truy cập trang quản trị | Mọi endpoint admin đều yêu cầu role `admin` |
| **BR-ROLE-06** | Instructor chỉ quản lý nội dung của chính mình | Instructor A không thể sửa/xóa khóa học của Instructor B |
| **BR-ROLE-07** | Mặc định tài khoản mới là `learner` | Khi đăng ký, roles = `["learner"]`, Admin cần nâng lên `instructor` thủ công |

---

## 3. 📚 Khóa Học (`BR-COURSE`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-COURSE-01** | Chỉ Instructor mới tạo được khóa học | Learner không có quyền tạo course |
| **BR-COURSE-02** | Tiêu đề khóa học không được để trống | `title` bắt buộc, tối thiểu 10 ký tự, tối đa 200 ký tự |
| **BR-COURSE-03** | Khóa học mới tạo ở trạng thái `draft` | Instructor phải chủ động publish, Admin không tự publish thay |
| **BR-COURSE-04** | Khóa học phải có ít nhất 1 Section trước khi publish | Không thể publish khóa học rỗng |
| **BR-COURSE-05** | Mỗi Section phải có ít nhất 1 Lesson | Section không có lesson không được tính |
| **BR-COURSE-06** | Chỉ khóa học `published` mới hiển thị với Learner | Khóa học `draft` hoặc `archived` ẩn khỏi trang tìm kiếm công khai |
| **BR-COURSE-07** | Admin có quyền archive bất kỳ khóa học nào | Dùng khi nội dung vi phạm chính sách |
| **BR-COURSE-08** | Không thể xóa khóa học đã có Learner đăng ký | Phải archive thay vì xóa, để bảo toàn dữ liệu Enrollment |
| **BR-COURSE-09** | Instructor sở hữu khóa học có thể xóa nếu chưa có Enrollment | Điều kiện: `status = draft` và chưa có enrollment nào |
| **BR-COURSE-10** | Giá khóa học không được âm | `price >= 0`; giá bằng 0 nghĩa là miễn phí |
| **BR-COURSE-11** | Thay đổi giá không ảnh hưởng Learner đã đăng ký | Enrollment cũ vẫn hợp lệ khi giá được cập nhật |

---

## 4. 📝 Nội Dung Bài Học (`BR-LESSON`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-LESSON-01** | Mỗi Lesson thuộc đúng một Section | Không thể có Lesson trôi nổi ngoài Section |
| **BR-LESSON-02** | Có 3 loại bài học hợp lệ | `type` chỉ nhận giá trị: `video`, `flashcard`, `article` |
| **BR-LESSON-03** | Cấu trúc `content` phải đúng với `type` | Video cần `video_url`; Flashcard cần mảng `cards`; Article cần `body` |
| **BR-LESSON-04** | Flashcard phải có ít nhất 2 thẻ | `cards.length >= 2` để đảm bảo nội dung học có ý nghĩa |
| **BR-LESSON-05** | Bài học đầu tiên mặc định là free preview | Lesson đầu tiên (order = 1 trong Section 1) luôn `is_free_preview = true` |
| **BR-LESSON-06** | Learner chưa đăng ký chỉ xem được bài preview | Nếu `is_free_preview = false`, hệ thống chặn truy cập và yêu cầu enroll |
| **BR-LESSON-07** | Thứ tự bài học không được trùng trong cùng Section | `order` là unique per `section_id` |
| **BR-LESSON-08** | Xóa Section sẽ cascade xóa toàn bộ Lesson bên trong | Kèm theo xóa cả `lesson_progress` tương ứng |
| **BR-LESSON-09** | Video phải có URL hợp lệ | `video_url` không được để trống khi `type = video` |
| **BR-LESSON-10** | Article phải có nội dung tối thiểu | `body` không được để trống, tối thiểu 100 ký tự khi `type = article` |

---

## 5. 🎓 Đăng Ký Học (`BR-ENROLL`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-ENROLL-01** | Chỉ Learner mới được đăng ký khóa học | Instructor và Admin không enroll (trừ khi họ cũng có role learner) |
| **BR-ENROLL-02** | Mỗi Learner chỉ đăng ký một khóa học một lần | Unique constraint trên `(learner_id, course_id)` |
| **BR-ENROLL-03** | Không thể đăng ký khóa học của chính mình | Instructor là tác giả không thể tự enroll vào khóa học do mình tạo |
| **BR-ENROLL-04** | Chỉ đăng ký được khóa học đang `published` | Không thể enroll khóa học `draft` hoặc `archived` |
| **BR-ENROLL-05** | Khóa học miễn phí (price = 0) đăng ký ngay | Không cần bước thanh toán |
| **BR-ENROLL-06** | Enrollment không thể xóa, chỉ `cancelled` | Dữ liệu tiến độ cần được bảo toàn |
| **BR-ENROLL-07** | Learner đã `cancelled` có thể đăng ký lại | Tạo enrollment mới, tiến độ bắt đầu từ 0 |
| **BR-ENROLL-08** | Learner chỉ truy cập nội dung sau khi enrolled | Ngoại trừ bài học có `is_free_preview = true` |

---

## 6. 📊 Tiến Độ Học Tập (`BR-PROGRESS`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-PROGRESS-01** | `progress_percent` tính tự động | `= (số lesson đã completed / tổng số lesson) × 100` |
| **BR-PROGRESS-02** | Learner tự đánh dấu bài hoàn thành | Hệ thống không tự đánh dấu; Learner nhấn nút "Hoàn thành bài học" |
| **BR-PROGRESS-03** | Video phải xem đủ 80% mới được đánh dấu xong | Chống gian lận bằng cách bỏ qua nội dung |
| **BR-PROGRESS-04** | Không thể bỏ đánh dấu bài đã hoàn thành | `is_completed = true` là trạng thái một chiều |
| **BR-PROGRESS-05** | `progress_percent = 100` → tự động `status = completed` | Hệ thống cập nhật enrollment status tự động |
| **BR-PROGRESS-06** | Tiến độ được lưu theo từng bài học riêng lẻ | `lesson_progress` ghi nhận từng lesson, không ghi theo session |
| **BR-PROGRESS-07** | Vị trí dừng video được lưu tự động | `last_position_sec` cập nhật mỗi 10 giây, cho phép tiếp tục xem |
| **BR-PROGRESS-08** | Thêm bài học mới vào khóa học đã có Enrollment | `progress_percent` được tính lại, trạng thái enrollment có thể từ `completed` về `active` |

---

## 7. 💬 Tin Nhắn (`BR-MSG`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-MSG-01** | Learner chỉ nhắn tin với Instructor của khóa học mình đã enroll | Không thể nhắn tin tự do với bất kỳ Instructor nào |
| **BR-MSG-02** | Instructor chỉ nhắn tin với Learner trong khóa học của mình | Instructor A không nhắn được với Learner của Instructor B |
| **BR-MSG-03** | Nội dung tin nhắn không được để trống | `content` tối thiểu 1 ký tự |
| **BR-MSG-04** | Tin nhắn không thể xóa sau khi gửi | Để đảm bảo tính toàn vẹn lịch sử hội thoại |
| **BR-MSG-05** | `is_read` chỉ được cập nhật bởi người nhận | Người gửi không thể giả mạo trạng thái đã đọc |
| **BR-MSG-06** | Admin không can thiệp vào tin nhắn cá nhân | Admin không đọc được nội dung tin nhắn, chỉ có thể ẩn khi có báo cáo vi phạm |

---

## 8. 🎫 Hỗ Trợ & Ticket (`BR-TICKET`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-TICKET-01** | Tất cả người dùng có thể tạo ticket | Admin, Instructor, Learner đều được phép gửi yêu cầu hỗ trợ |
| **BR-TICKET-02** | Ticket mới mặc định là `open` và `medium` priority | Giá trị mặc định khi tạo mới |
| **BR-TICKET-03** | Chỉ Admin mới thay đổi trạng thái ticket | Người dùng không thể tự đóng hoặc đổi trạng thái ticket của mình |
| **BR-TICKET-04** | Admin phải gán `assigned_to` trước khi chuyển sang `in_progress` | Không thể xử lý ticket mà không có người phụ trách |
| **BR-TICKET-05** | Ticket `resolved` phải có `resolved_at` | Hệ thống tự set thời điểm giải quyết |
| **BR-TICKET-06** | Người dùng được xem lại ticket của chính mình | Chỉ xem, không sửa sau khi đã gửi |
| **BR-TICKET-07** | Ticket `closed` không thể mở lại | Người dùng phải tạo ticket mới nếu cần |
| **BR-TICKET-08** | Tiêu đề ticket tối thiểu 10 ký tự | `subject.length >= 10` |

---

## 9. 🔔 Thông Báo (`BR-NOTIF`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-NOTIF-01** | Hệ thống tự tạo thông báo khi có sự kiện quan trọng | Không cần Admin kích hoạt thủ công |
| **BR-NOTIF-02** | Sự kiện kích hoạt thông báo | Đăng ký khóa học, nhận tin nhắn mới, ticket được cập nhật, hoàn thành khóa học |
| **BR-NOTIF-03** | Thông báo chỉ gửi đến đúng người liên quan | Learner A không nhận được thông báo của Learner B |
| **BR-NOTIF-04** | `is_read` mặc định là `false` | Chỉ cập nhật thành `true` khi người dùng mở xem |
| **BR-NOTIF-05** | Thông báo không thể xóa bởi người dùng | Chỉ Admin mới có quyền xóa notification hàng loạt (maintenance) |
| **BR-NOTIF-06** | Giữ lại thông báo tối đa 90 ngày | Sau 90 ngày, hệ thống tự xóa để giảm tải CSDL |

---

## 10. 🛡️ Kiểm Duyệt & Vận Hành (`BR-OPS`)

| Mã | Ràng Buộc | Mô Tả |
|----|-----------|-------|
| **BR-OPS-01** | Admin có quyền cao nhất trong hệ thống | Admin có thể đọc, sửa, ẩn bất kỳ dữ liệu nào |
| **BR-OPS-02** | Admin không thể xóa vĩnh viễn dữ liệu người dùng | Tuân thủ GDPR / Nghị định 13/2023/NĐ-CP — chỉ vô hiệu hóa tài khoản |
| **BR-OPS-03** | Mọi hành động quan trọng của Admin đều được ghi `audit_log` | Bao gồm: publish/archive course, lock/unlock user, change role |
| **BR-OPS-04** | Audit log chỉ đọc, không ai được sửa | Kể cả Admin cũng không thể chỉnh sửa lịch sử log |
| **BR-OPS-05** | Admin kiểm duyệt khóa học trước khi public | (Tùy cấu hình) Instructor publish → Admin duyệt → Hiển thị công khai |
| **BR-OPS-06** | Nội dung vi phạm bị archive, không xóa | Dữ liệu vi phạm được lưu làm bằng chứng khi cần |
| **BR-OPS-07** | Admin xem được tất cả thống kê hệ thống | Số người dùng, lượt đăng ký, khóa học phổ biến, ticket chưa xử lý |
| **BR-OPS-08** | Hệ thống phải tuân thủ WCAG 2.1 AA | Giao diện phải accessible cho người dùng khuyết tật |

---

## 📊 Ma Trận Quyền Hạn Tổng Hợp

> ✅ Được phép | ❌ Không được phép | ⚠️ Có điều kiện

| Hành Động | Learner | Instructor | Admin |
|-----------|---------|------------|-------|
| Đăng ký tài khoản | ✅ | ✅ | ✅ |
| Tạo khóa học | ❌ | ✅ | ❌ |
| Sửa khóa học | ❌ | ⚠️ (của mình) | ✅ |
| Publish khóa học | ❌ | ✅ | ✅ |
| Archive khóa học | ❌ | ⚠️ (chưa có enrollment) | ✅ |
| Xóa khóa học | ❌ | ⚠️ (draft + chưa enroll) | ❌ |
| Đăng ký học | ✅ | ⚠️ (nếu có role learner) | ❌ |
| Xem bài học miễn phí | ✅ | ✅ | ✅ |
| Xem bài học trả phí | ⚠️ (đã enroll) | ⚠️ (của mình) | ✅ |
| Nhắn tin | ⚠️ (với Instructor của khóa) | ⚠️ (với Learner của mình) | ❌ |
| Tạo Support Ticket | ✅ | ✅ | ✅ |
| Xử lý Ticket | ❌ | ❌ | ✅ |
| Khóa tài khoản | ❌ | ❌ | ✅ |
| Gán vai trò | ❌ | ❌ | ✅ |
| Xem Audit Log | ❌ | ❌ | ✅ |

---

## 🔗 Liên Kết với Collection Schema

| Business Rule | Collection Liên Quan | Thuộc Tính Kiểm Soát |
|--------------|---------------------|---------------------|
| BR-AUTH-01 | `users` | `email` (unique index) |
| BR-AUTH-05 | `users` | `is_active` |
| BR-ROLE-07 | `users` | `roles` |
| BR-COURSE-03 | `courses` | `status = draft` |
| BR-COURSE-06 | `courses` | `status = published` |
| BR-COURSE-10 | `courses` | `price >= 0` |
| BR-LESSON-02 | `lessons` | `type` enum |
| BR-ENROLL-02 | `enrollments` | unique `(learner_id, course_id)` |
| BR-PROGRESS-01 | `enrollments` | `progress_percent` |
| BR-PROGRESS-07 | `lesson_progress` | `last_position_sec` |
| BR-TICKET-02 | `support_tickets` | `status`, `priority` |
| BR-OPS-03 | `audit_logs` | `action`, `actor_id` |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
