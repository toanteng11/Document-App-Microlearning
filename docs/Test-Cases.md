# 🧪 Test Cases — Microlearning App

> **Mục đích:** Liệt kê các trường hợp kiểm thử nghiệp vụ quan trọng để đảm bảo hệ thống hoạt động đúng theo Business Rules.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## 📌 Quy Ước

| Ký Hiệu | Ý Nghĩa |
|---------|---------|
| ✅ PASS | Kết quả mong đợi khi test thành công |
| ❌ FAIL | Kết quả mong đợi khi test thất bại (hệ thống xử lý đúng lỗi) |
| `TC-XXX-YY` | Mã test case: XXX = nhóm, YY = số thứ tự |

---

## 🔐 Nhóm TC-AUTH: Xác Thực

### TC-AUTH-01: Đăng ký tài khoản thành công
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-001 |
| **Điều kiện** | Email chưa tồn tại trong hệ thống |
| **Đầu vào** | name="Nguyễn Văn A", email="test@gmail.com", password="Test@1234" |
| **Bước thực hiện** | 1. Truy cập trang đăng ký → 2. Nhập thông tin → 3. Nhấn Đăng ký |
| **Kết quả mong đợi** | ✅ Tài khoản tạo thành công, roles=["learner"], is_active=true, chuyển về trang chủ |

### TC-AUTH-02: Đăng ký với email đã tồn tại
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-001, BR-AUTH-01 |
| **Điều kiện** | Email "test@gmail.com" đã có trong hệ thống |
| **Đầu vào** | email="test@gmail.com" |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Email này đã được sử dụng" |

### TC-AUTH-03: Đăng ký mật khẩu ngắn hơn 8 ký tự
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-001, BR-AUTH-03 |
| **Đầu vào** | password="123" |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Mật khẩu phải có ít nhất 8 ký tự" |

### TC-AUTH-04: Đăng nhập tài khoản bị khóa
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-002, BR-AUTH-05 |
| **Điều kiện** | Tài khoản có `is_active = false` |
| **Đầu vào** | email và mật khẩu đúng của tài khoản bị khóa |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Tài khoản của bạn đã bị khóa" |

### TC-AUTH-05: JWT Access Token hết hạn
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-004, NFR-SEC-01 |
| **Điều kiện** | Access Token đã hết hạn (>1 giờ), Refresh Token còn hợp lệ |
| **Kết quả mong đợi** | ✅ Hệ thống tự dùng Refresh Token cấp Access Token mới, người dùng không bị logout |

---

## 📚 Nhóm TC-COURSE: Khóa Học

### TC-COURSE-01: Instructor publish khóa học không có bài học
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-020, BR-COURSE-04, BR-COURSE-05 |
| **Điều kiện** | Khóa học chỉ có Section, chưa có Lesson |
| **Bước thực hiện** | Instructor nhấn nút "Publish" |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Khóa học phải có ít nhất 1 chương và 1 bài học" |

### TC-COURSE-02: Learner không thể thấy khóa học draft
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-014, BR-COURSE-06 |
| **Điều kiện** | Khóa học có `status = draft` |
| **Kết quả mong đợi** | ❌ Khóa học không xuất hiện trong trang tìm kiếm và danh sách công khai |

### TC-COURSE-03: Xóa khóa học đã có enrollment
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-COURSE-08 |
| **Điều kiện** | Khóa học đã có ít nhất 1 Enrollment |
| **Bước thực hiện** | Instructor nhấn "Xóa khóa học" |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Không thể xóa khóa học đã có học viên đăng ký" |

### TC-COURSE-04: Instructor sửa khóa học của Instructor khác
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ROLE-06 |
| **Điều kiện** | Instructor A cố sửa khóa học của Instructor B |
| **Kết quả mong đợi** | ❌ API trả về lỗi 403: "Bạn không có quyền thực hiện thao tác này" |

### TC-COURSE-05: Admin archive khóa học vi phạm
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-021, BR-OPS-03 |
| **Bước thực hiện** | 1. Admin mở chi tiết khóa học → 2. Nhấn "Archive" → 3. Xác nhận |
| **Kết quả mong đợi** | ✅ status="archived", khóa học ẩn công khai, Enrollment cũ vẫn còn, ghi Audit Log |

---

## 🗂️ Nhóm TC-LESSON: Bài Học

### TC-LESSON-01: Tạo Flashcard với ít hơn 2 thẻ
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-LESSON-04 |
| **Đầu vào** | Flashcard chỉ có 1 thẻ Hỏi-Đáp |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Bài học Flashcard cần ít nhất 2 thẻ" |

### TC-LESSON-02: Learner truy cập bài học trả phí chưa enroll
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-LESSON-06, FR-038 |
| **Điều kiện** | Lesson có `is_free_preview = false`, Learner chưa enrolled |
| **Kết quả mong đợi** | ❌ Hiển thị màn hình "Đăng ký khóa học để tiếp tục" + nút CTA |

### TC-LESSON-03: Guest xem bài học free preview
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-LESSON-05, FR-035 |
| **Điều kiện** | Lesson có `is_free_preview = true` |
| **Kết quả mong đợi** | ✅ Guest xem được nội dung bài học mà không cần đăng nhập |

### TC-LESSON-04: Thứ tự lesson trùng nhau trong cùng Section
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-LESSON-07 |
| **Điều kiện** | Section đã có Lesson với order=2 |
| **Đầu vào** | Tạo Lesson mới với order=2 trong cùng Section |
| **Kết quả mong đợi** | ❌ Hệ thống báo lỗi hoặc tự tăng order lên 3 |

---

## 🎓 Nhóm TC-ENROLL: Đăng Ký Học

### TC-ENROLL-01: Learner đăng ký khóa học lần 2
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ENROLL-02 |
| **Điều kiện** | Learner đã có enrollment active với khóa học này |
| **Bước thực hiện** | Learner nhấn "Đăng ký học" lần nữa |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Bạn đã đăng ký khóa học này rồi" |

### TC-ENROLL-02: Instructor đăng ký khóa học của chính mình
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ENROLL-03 |
| **Điều kiện** | Instructor đang xem khóa học do mình tạo |
| **Kết quả mong đợi** | ❌ Nút "Đăng ký" ẩn hoặc hiển thị thông báo "Đây là khóa học của bạn" |

### TC-ENROLL-03: Đăng ký khóa học đã archived
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ENROLL-04 |
| **Điều kiện** | Khóa học có `status = archived` |
| **Kết quả mong đợi** | ❌ API trả lỗi: "Khóa học không còn khả dụng" |

### TC-ENROLL-04: Learner hủy và đăng ký lại
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ENROLL-07 |
| **Điều kiện** | Enrollment cũ có `status = cancelled` |
| **Bước thực hiện** | Learner đăng ký lại khóa học đã hủy |
| **Kết quả mong đợi** | ✅ Tạo Enrollment mới, `progress_percent = 0`, bắt đầu lại từ đầu |

---

## 📊 Nhóm TC-PROGRESS: Tiến Độ

### TC-PROGRESS-01: Tính progress_percent sau khi hoàn thành bài
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-042, BR-PROGRESS-01 |
| **Điều kiện** | Khóa học có 10 bài, Learner đã hoàn thành 4 bài |
| **Bước thực hiện** | Learner đánh dấu hoàn thành bài thứ 5 |
| **Kết quả mong đợi** | ✅ `progress_percent = 50`, hiển thị đúng trên thanh tiến độ |

### TC-PROGRESS-02: Hoàn thành 100% tự động cập nhật enrollment
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-043, BR-PROGRESS-05 |
| **Điều kiện** | Learner đã hoàn thành 9/10 bài |
| **Bước thực hiện** | Learner đánh dấu hoàn thành bài cuối |
| **Kết quả mong đợi** | ✅ `progress_percent=100`, `enrollment.status="completed"`, hiển thị màn hình chúc mừng |

### TC-PROGRESS-03: Đánh dấu video hoàn thành khi chưa xem 80%
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-PROGRESS-03 |
| **Điều kiện** | Learner mới xem được 50% video |
| **Kết quả mong đợi** | ❌ Nút "Đánh dấu hoàn thành" chưa xuất hiện hoặc bị disable |

### TC-PROGRESS-04: Tiếp tục video từ chỗ đã dừng
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-038, BR-PROGRESS-07 |
| **Điều kiện** | Learner đã xem đến 08:30 và thoát ra |
| **Bước thực hiện** | Learner mở lại bài video đó |
| **Kết quả mong đợi** | ✅ Video tự phát từ giây 08:30 (`last_position_sec = 510`) |

### TC-PROGRESS-05: Bỏ đánh dấu bài đã hoàn thành
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-PROGRESS-04 |
| **Điều kiện** | Lesson đã có `is_completed = true` |
| **Kết quả mong đợi** | ❌ Không có nút "Bỏ hoàn thành". API không cho phép đổi về false |

---

## 💬 Nhóm TC-MSG: Tin Nhắn

### TC-MSG-01: Learner nhắn tin Instructor của khóa chưa enroll
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-MSG-01 |
| **Điều kiện** | Learner chưa enrolled khóa học này |
| **Kết quả mong đợi** | ❌ Không hiển thị option nhắn tin, hoặc API trả 403 |

### TC-MSG-02: Gửi tin nhắn trống
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-MSG-03 |
| **Đầu vào** | content = "" (chuỗi rỗng) |
| **Kết quả mong đợi** | ❌ Nút "Gửi" bị disable hoặc hiển thị lỗi "Tin nhắn không được để trống" |

### TC-MSG-03: Đánh dấu tin nhắn đã đọc
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-047, BR-MSG-05 |
| **Bước thực hiện** | Người nhận mở xem tin nhắn |
| **Kết quả mong đợi** | ✅ `is_read = true`, badge số tin chưa đọc giảm đi 1 |

---

## 🎫 Nhóm TC-TICKET: Support Ticket

### TC-TICKET-01: Tạo ticket với tiêu đề quá ngắn
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-TICKET-08 |
| **Đầu vào** | subject = "Lỗi" (5 ký tự) |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Tiêu đề phải có ít nhất 10 ký tự" |

### TC-TICKET-02: Learner tự đổi trạng thái ticket
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-TICKET-03 |
| **Điều kiện** | Learner đang xem ticket của mình |
| **Kết quả mong đợi** | ❌ Không có UI để đổi status. API trả 403 nếu gọi trực tiếp |

### TC-TICKET-03: Admin resolve ticket chưa gán người xử lý
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-TICKET-04 |
| **Điều kiện** | Ticket có `status = open`, `assigned_to = null` |
| **Bước thực hiện** | Admin gọi resolveTicket trực tiếp |
| **Kết quả mong đợi** | ❌ Hiển thị lỗi: "Phải gán người xử lý trước khi giải quyết" |

### TC-TICKET-04: Mở lại ticket đã closed
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-TICKET-07 |
| **Điều kiện** | Ticket có `status = closed` |
| **Kết quả mong đợi** | ❌ Không có nút mở lại. Hệ thống yêu cầu tạo ticket mới |

---

## 🛡️ Nhóm TC-ADMIN: Quản Trị

### TC-ADMIN-01: Admin tự khóa tài khoản của mình
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ROLE-04 |
| **Bước thực hiện** | Admin mở trang chi tiết tài khoản của chính mình → nhấn "Khóa tài khoản" |
| **Kết quả mong đợi** | ❌ Nút "Khóa" bị ẩn hoặc API trả lỗi: "Không thể khóa tài khoản của chính mình" |

### TC-ADMIN-02: Ghi Audit Log khi Admin thay đổi role
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | FR-060, BR-OPS-03 |
| **Bước thực hiện** | Admin nâng role user từ learner → instructor |
| **Kết quả mong đợi** | ✅ Bản ghi `audit_log` được tạo với action="update_role", actor_id=adminId, target_id=userId |

### TC-ADMIN-03: Learner truy cập API Admin
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-ROLE-05 |
| **Điều kiện** | User có roles=["learner"] gọi query `getAllUsers` |
| **Kết quả mong đợi** | ❌ API trả lỗi 403: "Bạn không có quyền truy cập" |

### TC-ADMIN-04: Sửa Audit Log
| Mục | Nội Dung |
|-----|---------|
| **FR liên quan** | BR-OPS-04 |
| **Điều kiện** | Kể cả Admin đang đăng nhập |
| **Kết quả mong đợi** | ❌ Không có API update/delete audit_log. Chỉ có query đọc |

---

## 📊 Thống Kê Test Cases

| Nhóm | Tổng TC | TC Pass ✅ | TC Fail ❌ |
|------|---------|-----------|-----------|
| Authentication | 5 | 2 | 3 |
| Course | 5 | 2 | 3 |
| Lesson | 4 | 1 | 3 |
| Enrollment | 4 | 2 | 2 |
| Progress | 5 | 3 | 2 |
| Messages | 3 | 1 | 2 |
| Support Ticket | 4 | 0 | 4 |
| Admin | 4 | 1 | 3 |
| **Tổng** | **34** | **12** | **22** |

> **Lưu ý:** TC Fail (❌) là test case mà hệ thống **phải xử lý đúng lỗi** — không có nghĩa là bug. Đây là các negative test case kiểm tra Business Rules.

---

## 🔗 Liên Kết Tham Khảo

| Test Case | Business Rule | Functional Requirement |
|-----------|--------------|----------------------|
| TC-AUTH-02 | BR-AUTH-01 | FR-001 |
| TC-COURSE-01 | BR-COURSE-04/05 | FR-020 |
| TC-ENROLL-01 | BR-ENROLL-02 | FR-035 |
| TC-PROGRESS-02 | BR-PROGRESS-05 | FR-043 |
| TC-PROGRESS-03 | BR-PROGRESS-03 | FR-041 |
| TC-ADMIN-01 | BR-ROLE-04 | FR-013 |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
