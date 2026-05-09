# 🖥️ Screen List — Microlearning App

> **Mục đích:** Liệt kê toàn bộ các màn hình trong hệ thống, mục đích từng màn hình và Actor nào được phép truy cập.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026  
> **Tác giả:** Business Analyst

---

## 📌 Ký Hiệu Actor

| Ký Hiệu | Actor | Mô Tả |
|---------|-------|-------|
| 🌐 | **Public** | Người dùng chưa đăng nhập |
| 🎓 | **Learner** | Học viên đã đăng nhập |
| 👨‍🏫 | **Instructor** | Giảng viên đã đăng nhập |
| 🛡️ | **Admin** | Quản trị viên |

---

## 📂 Nhóm 1: Màn Hình Xác Thực (Authentication)

| STT | Mã Màn Hình | Tên Màn Hình | Mục Đích | Actor |
|-----|------------|-------------|---------|-------|
| 1 | `SCR-AUTH-01` | **Trang Đăng Nhập** | Cho phép người dùng đăng nhập bằng email và mật khẩu. Hiển thị thông báo lỗi nếu sai thông tin. | 🌐 Public |
| 2 | `SCR-AUTH-02` | **Trang Đăng Ký** | Cho phép người dùng tạo tài khoản mới với email, mật khẩu và họ tên. Mặc định gán role Learner. | 🌐 Public |
| 3 | `SCR-AUTH-03` | **Quên Mật Khẩu** | Cho phép người dùng nhập email để nhận link reset mật khẩu qua hộp thư. | 🌐 Public |
| 4 | `SCR-AUTH-04` | **Đặt Lại Mật Khẩu** | Cho phép người dùng tạo mật khẩu mới thông qua link được gửi qua email. | 🌐 Public |

---

## 📂 Nhóm 2: Màn Hình Chung (Shared)

| STT | Mã Màn Hình | Tên Màn Hình | Mục Đích | Actor |
|-----|------------|-------------|---------|-------|
| 5 | `SCR-CMN-01` | **Trang Chủ (Home)** | Hiển thị khóa học nổi bật, danh mục phổ biến và banner giới thiệu nền tảng. Là điểm đến đầu tiên khi vào hệ thống. | 🌐 🎓 👨‍🏫 |
| 6 | `SCR-CMN-02` | **Trang Tìm Kiếm Khóa Học** | Cho phép lọc và tìm khóa học theo từ khóa, danh mục, trình độ và giá. Hiển thị kết quả dạng danh sách/lưới. | 🌐 🎓 👨‍🏫 |
| 7 | `SCR-CMN-03` | **Trang Chi Tiết Khóa Học** | Hiển thị đầy đủ thông tin khóa học: mô tả, danh sách chương/bài, thông tin giảng viên và nút đăng ký học. | 🌐 🎓 👨‍🏫 |
| 8 | `SCR-CMN-04` | **Trang Hồ Sơ Cá Nhân** | Cho phép người dùng xem và cập nhật thông tin cá nhân: tên, ảnh đại diện, bio, mật khẩu. | 🎓 👨‍🏫 🛡️ |
| 9 | `SCR-CMN-05` | **Trang Thông Báo** | Hiển thị toàn bộ thông báo của người dùng theo thời gian, phân biệt đã đọc / chưa đọc. | 🎓 👨‍🏫 🛡️ |

---

## 📂 Nhóm 3: Màn Hình Học Viên — Learner

| STT | Mã Màn Hình | Tên Màn Hình | Mục Đích | Actor |
|-----|------------|-------------|---------|-------|
| 10 | `SCR-LRN-01` | **Dashboard Học Viên** | Tổng quan các khóa học đang học, tiến độ % từng khóa và bài học tiếp theo được gợi ý. | 🎓 |
| 11 | `SCR-LRN-02` | **Danh Sách Khóa Học Của Tôi** | Liệt kê tất cả khóa học Learner đã đăng ký, kèm trạng thái: đang học / hoàn thành / đã hủy. | 🎓 |
| 12 | `SCR-LRN-03` | **Trình Học Video** | Màn hình phát video bài học toàn màn hình, hỗ trợ dừng/tiếp tục, lưu vị trí dừng và đánh dấu hoàn thành. | 🎓 |
| 13 | `SCR-LRN-04` | **Trình Học Flashcard** | Màn hình học thẻ ghi nhớ, cho phép lật thẻ xem câu trả lời và điều hướng qua lại giữa các thẻ. | 🎓 |
| 14 | `SCR-LRN-05` | **Trình Đọc Article** | Màn hình hiển thị bài viết dạng văn bản, hỗ trợ cuộn trang và nút đánh dấu hoàn thành bài. | 🎓 |
| 15 | `SCR-LRN-06` | **Tiến Độ Khóa Học** | Hiển thị chi tiết tiến độ của từng Section và Lesson trong một khóa học cụ thể. | 🎓 |
| 16 | `SCR-LRN-07` | **Hộp Thư Nhắn Tin** | Giao diện chat giữa Learner và Instructor trong phạm vi một khóa học. Hiển thị lịch sử hội thoại. | 🎓 |
| 17 | `SCR-LRN-08` | **Tạo Support Ticket** | Form cho phép Learner gửi yêu cầu hỗ trợ đến Admin với tiêu đề, mô tả và phân loại vấn đề. | 🎓 |
| 18 | `SCR-LRN-09` | **Lịch Sử Support Ticket** | Liệt kê tất cả ticket Learner đã tạo, kèm trạng thái xử lý hiện tại. | 🎓 |

---

## 📂 Nhóm 4: Màn Hình Giảng Viên — Instructor

| STT | Mã Màn Hình | Tên Màn Hình | Mục Đích | Actor |
|-----|------------|-------------|---------|-------|
| 19 | `SCR-INS-01` | **Dashboard Giảng Viên** | Tổng quan các chỉ số: tổng số học viên, tổng khóa học, tỷ lệ hoàn thành trung bình và tin nhắn chưa đọc. | 👨‍🏫 |
| 20 | `SCR-INS-02` | **Danh Sách Khóa Học Của Tôi** | Hiển thị tất cả khóa học do Instructor tạo, kèm trạng thái (draft/published/archived) và số học viên. | 👨‍🏫 |
| 21 | `SCR-INS-03` | **Tạo Khóa Học Mới** | Form nhập thông tin khóa học mới: tiêu đề, mô tả, danh mục, trình độ, ảnh bìa, giá. Lưu nháp sau khi tạo. | 👨‍🏫 |
| 22 | `SCR-INS-04` | **Chỉnh Sửa Khóa Học** | Cho phép Instructor cập nhật toàn bộ thông tin cơ bản của khóa học đã tạo. | 👨‍🏫 |
| 23 | `SCR-INS-05` | **Quản Lý Nội Dung Khóa Học** | Màn hình chính để thêm/sửa/xóa/sắp xếp Section và Lesson trong khóa học. Hỗ trợ drag-and-drop. | 👨‍🏫 |
| 24 | `SCR-INS-06` | **Tạo / Chỉnh Sửa Bài Học Video** | Form tạo bài học loại Video: tiêu đề, upload file video, thời lượng, script/phụ đề. | 👨‍🏫 |
| 25 | `SCR-INS-07` | **Tạo / Chỉnh Sửa Bài Học Flashcard** | Form tạo bài học loại Flashcard: nhập các cặp thẻ Hỏi–Đáp, thêm/xóa thẻ tự do. | 👨‍🏫 |
| 26 | `SCR-INS-08` | **Tạo / Chỉnh Sửa Bài Học Article** | Form soạn bài viết dạng rich text: tiêu đề, nội dung, thời gian đọc ước tính. | 👨‍🏫 |
| 27 | `SCR-INS-09` | **Thống Kê Khóa Học** | Báo cáo chi tiết cho một khóa học: số học viên đăng ký, tỷ lệ hoàn thành, bài học có drop-off cao. | 👨‍🏫 |
| 28 | `SCR-INS-10` | **Hộp Thư Nhắn Tin** | Giao diện quản lý tất cả cuộc hội thoại với Learner trong các khóa học của mình. | 👨‍🏫 |
| 29 | `SCR-INS-11` | **Tạo Support Ticket** | Form gửi yêu cầu hỗ trợ kỹ thuật hoặc chính sách đến Admin. | 👨‍🏫 |

---

## 📂 Nhóm 5: Màn Hình Quản Trị — Admin

| STT | Mã Màn Hình | Tên Màn Hình | Mục Đích | Actor |
|-----|------------|-------------|---------|-------|
| 30 | `SCR-ADM-01` | **Dashboard Admin** | Tổng quan sức khỏe hệ thống: tổng người dùng, khóa học, ticket chưa xử lý, hoạt động trong ngày. | 🛡️ |
| 31 | `SCR-ADM-02` | **Quản Lý Người Dùng** | Danh sách toàn bộ tài khoản, cho phép tìm kiếm, lọc theo role và xem chi tiết từng user. | 🛡️ |
| 32 | `SCR-ADM-03` | **Chi Tiết Người Dùng** | Xem thông tin đầy đủ của một user: vai trò, trạng thái, lịch sử hoạt động. Cho phép khóa tài khoản hoặc thay đổi role. | 🛡️ |
| 33 | `SCR-ADM-04` | **Quản Lý Khóa Học** | Danh sách tất cả khóa học trong hệ thống, lọc theo trạng thái, Instructor, danh mục. | 🛡️ |
| 34 | `SCR-ADM-05` | **Chi Tiết Khóa Học (Admin View)** | Xem toàn bộ thông tin một khóa học bao gồm nội dung, số học viên và lịch sử thay đổi. Cho phép archive khóa học. | 🛡️ |
| 35 | `SCR-ADM-06` | **Quản Lý Support Ticket** | Danh sách tất cả ticket với bộ lọc theo trạng thái, mức ưu tiên, ngày tạo. | 🛡️ |
| 36 | `SCR-ADM-07` | **Chi Tiết Support Ticket** | Xem chi tiết một ticket, gán người xử lý, cập nhật trạng thái và ghi chú nội bộ. | 🛡️ |
| 37 | `SCR-ADM-08` | **Audit Log** | Hiển thị toàn bộ lịch sử hành động trong hệ thống với bộ lọc theo người thực hiện, loại hành động, thời gian. | 🛡️ |

---

## 📊 Tổng Hợp Theo Actor

### 🌐 Public (Chưa đăng nhập) — 6 màn hình
`SCR-AUTH-01` `SCR-AUTH-02` `SCR-AUTH-03` `SCR-AUTH-04` `SCR-CMN-01` `SCR-CMN-02` `SCR-CMN-03`

### 🎓 Learner — 17 màn hình
`SCR-CMN-01` đến `SCR-CMN-05` + `SCR-LRN-01` đến `SCR-LRN-09`

### 👨‍🏫 Instructor — 16 màn hình
`SCR-CMN-01` đến `SCR-CMN-05` + `SCR-INS-01` đến `SCR-INS-11`

### 🛡️ Admin — 13 màn hình
`SCR-CMN-04` `SCR-CMN-05` + `SCR-ADM-01` đến `SCR-ADM-08`

---

## 📋 Bảng Tổng Hợp Toàn Bộ

| Nhóm | Số Màn Hình | Actor |
|------|------------|-------|
| Xác thực | 4 | 🌐 Public |
| Chung | 5 | 🌐 🎓 👨‍🏫 🛡️ |
| Learner | 9 | 🎓 |
| Instructor | 11 | 👨‍🏫 |
| Admin | 8 | 🛡️ |
| **Tổng** | **37 màn hình** | |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
