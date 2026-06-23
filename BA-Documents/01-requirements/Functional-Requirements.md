# 📋 Functional Requirements — Microlearning App

> **Mục đích:** Đặc tả yêu cầu chức năng của hệ thống Microlearning App ở mức đủ rõ để BA, Backend, Frontend và QA cùng dùng làm nguồn sự thật.  
> **Phiên bản:** 1.1 | Ngày cập nhật: 22/06/2026 | **Tác giả:** Business Analyst

---

## Quy Ước

| Mức Ưu Tiên | Ký Hiệu | Ý Nghĩa |
|---|---|---|
| Bắt buộc | `[MUST]` | Phải có trong MVP hoặc bắt buộc để hệ thống vận hành an toàn |
| Nên có | `[SHOULD]` | Quan trọng cho production/P1 nhưng có thể tách phase nếu thiếu thời gian |
| Tùy chọn | `[COULD]` | Nâng cao, thuộc backlog sau MVP |

Phạm vi MVP:
- MVP tập trung vào khóa học ngắn dạng `video`, `flashcard`, `article`, enrollment miễn phí, progress, messaging, ticket, notification, admin/audit.
- Khóa học `price > 0` có checkout mô phỏng trong MVP: Learner thấy số tiền, thời gian thanh toán còn lại, bấm thanh toán và được cấp quyền học sau khi session thành công.
- Tích hợp ngân hàng/payment provider thật, webhook, refund, revenue report, quiz, certificate, review, reminder và privacy self-service là các nhóm P1/P2 được mô tả để tránh thiếu định hướng sản phẩm.

---

## 🔐 Nhóm FR-01: Xác Thực & Tài Khoản

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-001** | Đăng ký tài khoản | Người dùng nhập họ tên, email, mật khẩu. Hệ thống kiểm tra email chưa tồn tại, hash mật khẩu và tạo tài khoản role `learner`. | Guest | `[MUST]` |
| **FR-002** | Đăng nhập | Người dùng nhập email + mật khẩu. Hệ thống xác thực, kiểm tra `is_active`, tạo access token và refresh token. | Guest | `[MUST]` |
| **FR-003** | Đăng xuất | Vô hiệu hóa refresh token hiện tại và xóa cookie/token phía client. | All | `[MUST]` |
| **FR-004** | Làm mới token | Dùng refresh token hợp lệ để lấy access token mới mà không cần đăng nhập lại. | All | `[MUST]` |
| **FR-005** | Quên mật khẩu | Người dùng nhập email; hệ thống gửi link reset có thời hạn 15 phút và không tiết lộ email có tồn tại hay không. | Guest | `[MUST]` |
| **FR-006** | Đặt lại mật khẩu | Dùng token reset một lần để đặt mật khẩu mới; sau khi thành công revoke toàn bộ refresh token của user. | Guest | `[MUST]` |
| **FR-007** | Đổi mật khẩu | Người dùng đã đăng nhập nhập mật khẩu cũ + mật khẩu mới; hệ thống đổi mật khẩu và revoke session cũ. | All | `[MUST]` |

---

## 👤 Nhóm FR-02: Quản Lý Hồ Sơ

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-008** | Xem hồ sơ cá nhân | Hiển thị họ tên, email, ảnh đại diện, bio, danh sách vai trò. | All | `[MUST]` |
| **FR-009** | Cập nhật hồ sơ | Cho phép sửa họ tên và bio. Email không thể thay đổi sau khi đăng ký trong MVP. | All | `[MUST]` |
| **FR-010** | Upload ảnh đại diện | Upload ảnh hợp lệ lên storage, tạo `upload_assets`, attach URL vào `avatar_url`. | All | `[SHOULD]` |
| **FR-011** | Admin xem danh sách user | Lấy danh sách tài khoản có phân trang, tìm kiếm, lọc role và trạng thái. | Admin | `[MUST]` |
| **FR-012** | Admin thay đổi role | Admin gán/thu hồi role, không được làm mất admin cuối cùng, ghi audit log. | Admin | `[MUST]` |
| **FR-013** | Admin khóa/mở tài khoản | Chuyển `is_active`; tài khoản bị khóa không đăng nhập được và refresh token bị revoke. | Admin | `[MUST]` |

---

## 📚 Nhóm FR-03: Quản Lý Khóa Học

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-014** | Duyệt danh sách khóa học | Hiển thị course `published` với ảnh bìa, tiêu đề, instructor, level, giá, số học viên. | Guest, Learner | `[MUST]` |
| **FR-015** | Tìm kiếm khóa học | Lọc theo từ khóa, danh mục, trình độ, giá `free/paid/all`, phân trang bắt buộc. | Guest, Learner | `[MUST]` |
| **FR-016** | Xem chi tiết khóa học | Hiển thị mô tả, outline section/lesson, instructor, giá, preview và CTA enroll. | Guest, Learner | `[MUST]` |
| **FR-017** | Tạo khóa học mới | Instructor tạo course với tiêu đề, mô tả, danh mục, trình độ, giá; mặc định `status = draft`. | Instructor | `[MUST]` |
| **FR-018** | Chỉnh sửa khóa học | Instructor sửa khóa học của mình; các field service-owned như `status`, counter không sửa trực tiếp. | Instructor | `[MUST]` |
| **FR-019** | Upload ảnh bìa | Upload thumbnail, tạo `upload_assets`, attach vào `thumbnail_url` qua mutation course. | Instructor | `[SHOULD]` |
| **FR-020** | Publish khóa học | MVP: Instructor publish trực tiếp nếu course có ít nhất 1 section và mọi section có lesson. Production có thể bật review trước publish. | Instructor | `[MUST]` |
| **FR-021** | Archive khóa học | Ẩn course khỏi catalog, giữ enrollment/progress. Admin có thể archive nội dung vi phạm. | Instructor, Admin | `[MUST]` |
| **FR-022** | Xóa khóa học draft | Chỉ xóa được course `draft`, chưa có enrollment; xóa tree section/lesson và cleanup upload draft nếu an toàn. | Instructor | `[SHOULD]` |
| **FR-023** | Admin xem tất cả khóa học | Xem draft/published/archived, lọc theo status/instructor/category để vận hành và kiểm duyệt. | Admin | `[MUST]` |
| **FR-024** | Xem thống kê khóa học | Hiển thị enrollment, completion rate, bài học drop-off cao, learner list theo phân quyền. | Instructor, Admin | `[SHOULD]` |

---

## 🗂️ Nhóm FR-04: Quản Lý Section & Lesson

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-025** | Tạo Section | Instructor tạo chương học với tên, mô tả; `order` tự tăng trong course. | Instructor | `[MUST]` |
| **FR-026** | Sửa/Xóa Section an toàn | Sửa tên/mô tả. Chỉ xóa section khi course chưa published hoặc chưa phát sinh progress; nếu không thì chặn hoặc yêu cầu archive course. | Instructor | `[MUST]` |
| **FR-027** | Sắp xếp Section | Kéo thả thay đổi thứ tự; request phải gửi đầy đủ danh sách section hiện có. | Instructor | `[SHOULD]` |
| **FR-028** | Tạo bài học Video | Nhập tiêu đề, upload video mp4/webm, duration, thumbnail/script tùy chọn. | Instructor | `[MUST]` |
| **FR-029** | Tạo bài học Flashcard | Tạo ít nhất 2 cặp thẻ Hỏi-Đáp, cho phép thêm/xóa/reorder card. | Instructor | `[MUST]` |
| **FR-030** | Tạo bài học Article | Soạn nội dung rich text tối thiểu 100 ký tự, sanitize HTML trước khi lưu/hiển thị. | Instructor | `[MUST]` |
| **FR-031** | Sửa/Xóa Lesson an toàn | Cho phép sửa nội dung/thứ tự. Chỉ hard delete lesson khi chưa published hoặc chưa có progress; không tự xóa progress của learner đang học. | Instructor | `[MUST]` |
| **FR-032** | Đặt bài học free preview | Đánh dấu bài học có thể xem khi chưa enroll; mặc định bài đầu tiên của course. | Instructor | `[MUST]` |
| **FR-033** | Upload Video | Upload video qua REST, hiển thị progress, trả `asset_id/url/public_id`, attach URL qua lesson mutation. | Instructor | `[MUST]` |

---

## 🎓 Nhóm FR-05: Đăng Ký & Học Tập

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-034** | Đăng ký khóa học miễn phí | Learner enroll ngay nếu course `published` và `price = 0`. | Learner | `[MUST]` |
| **FR-035** | Kiểm tra trạng thái enrollment | Kiểm tra learner đã enroll chưa, ngăn duplicate theo `(learner_id, course_id)`. | Learner | `[MUST]` |
| **FR-036** | Hủy đăng ký | Chuyển enrollment sang `cancelled`, giữ dữ liệu phục vụ audit/khôi phục. | Learner | `[SHOULD]` |
| **FR-037** | Xem danh sách khóa học của tôi | Hiển thị enrollment, status, progress, last accessed và CTA tiếp tục học. | Learner | `[MUST]` |
| **FR-038** | Học bài Video | Phát video, lưu vị trí dừng mỗi 10 giây, tiếp tục từ vị trí gần nhất. | Learner | `[MUST]` |
| **FR-039** | Học bài Flashcard | Hiển thị mặt trước/sau, điều hướng qua lại, hỗ trợ hoàn thành sau khi xem hết. | Learner | `[MUST]` |
| **FR-040** | Đọc bài Article | Hiển thị rich text đã sanitize, hỗ trợ trạng thái loading/error. | Learner | `[MUST]` |
| **FR-041** | Đánh dấu hoàn thành bài | Learner đánh dấu hoàn thành; với video phải xem đủ ngưỡng 80%; trạng thái hoàn thành là một chiều. | Learner | `[MUST]` |
| **FR-042** | Tính tiến độ tự động | Sau mỗi thay đổi progress, tính lại `progress_percent` từ lesson hoàn thành/tổng lesson. | System | `[MUST]` |
| **FR-043** | Hoàn thành khóa học | Khi progress đạt 100%, tự chuyển enrollment `completed`, set `completed_at`, gửi thông báo. | System | `[MUST]` |
| **FR-044** | Xem tiến độ chi tiết | Hiển thị từng section, từng lesson, completed state, video position. | Learner | `[MUST]` |

---

## 💬 Nhóm FR-06: Tin Nhắn

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-045** | Gửi tin nhắn | Learner nhắn với Instructor của course đã enroll; Instructor nhắn với learner trong course mình sở hữu. | Learner, Instructor | `[MUST]` |
| **FR-046** | Xem lịch sử hội thoại | Hiển thị hội thoại trong phạm vi course, sắp xếp theo thời gian, phân trang. | Learner, Instructor | `[MUST]` |
| **FR-047** | Đánh dấu đã đọc | `is_read = true` chỉ được cập nhật bởi người nhận. | Learner, Instructor | `[MUST]` |
| **FR-048** | Đếm tin chưa đọc | Hiển thị badge số tin chưa đọc trên navigation/inbox. | Learner, Instructor | `[SHOULD]` |

---

## 🎫 Nhóm FR-07: Support Ticket

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-049** | Tạo ticket hỗ trợ | Nhập tiêu đề, mô tả, category; mặc định `open`, `medium`. | All | `[MUST]` |
| **FR-050** | Xem ticket của tôi | Liệt kê ticket của user hiện tại, xem trạng thái và chi tiết. | All | `[MUST]` |
| **FR-051** | Admin xem tất cả ticket | Xem toàn bộ ticket, lọc status/priority/category/assignee. | Admin | `[MUST]` |
| **FR-052** | Admin gán xử lý | Set `assigned_to`, chuyển `in_progress`, ghi audit. | Admin | `[MUST]` |
| **FR-053** | Admin giải quyết ticket | Chuyển `resolved`, set `resolved_at`, gửi notification cho người tạo. | Admin | `[MUST]` |
| **FR-054** | Đóng ticket | Chuyển `closed`; ticket đóng là trạng thái cuối trong MVP. | Admin | `[SHOULD]` |

---

## 🔔 Nhóm FR-08: Thông Báo

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-055** | Tạo thông báo tự động | Tạo notification khi enroll, message, ticket update, course completed, role/user status changed. | System | `[MUST]` |
| **FR-056** | Xem danh sách thông báo | Hiển thị notification mới nhất trước, phân biệt đã đọc/chưa đọc, phân trang. | All | `[MUST]` |
| **FR-057** | Đánh dấu đã đọc | Mark read một notification hoặc toàn bộ; set `read_at`. | All | `[MUST]` |
| **FR-058** | Badge thông báo chưa đọc | Hiển thị số thông báo chưa đọc trên navigation. | All | `[SHOULD]` |

---

## 🛡️ Nhóm FR-09: Quản Trị & Audit

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-059** | Dashboard Admin | Hiển thị tổng user, course published, enrollment hôm nay, ticket mở, cảnh báo vận hành. | Admin | `[MUST]` |
| **FR-060** | Ghi Audit Log | Tự động ghi audit cho hành động admin/security: role, lock, archive, ticket assignment, moderation, privacy request. | System | `[MUST]` |
| **FR-061** | Xem Audit Log | Admin xem audit log read-only, lọc actor/action/target/time/requestId. | Admin | `[MUST]` |

---

## 🚩 Nhóm FR-10: Báo Cáo & Kiểm Duyệt Nội Dung

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-062** | Báo cáo course/lesson vi phạm | Learner hoặc Guest đã đăng nhập báo cáo nội dung sai, spam, bản quyền hoặc không phù hợp. | Learner, Instructor | `[SHOULD]` |
| **FR-063** | Báo cáo tin nhắn vi phạm | Người tham gia hội thoại báo cáo message, kèm lý do và context course. | Learner, Instructor | `[SHOULD]` |
| **FR-064** | Admin xem hàng đợi report | Admin xem report queue, lọc theo loại, trạng thái, mức độ ưu tiên. | Admin | `[SHOULD]` |
| **FR-065** | Ẩn/khôi phục nội dung bị report | Admin ẩn/khôi phục message/course/lesson/review theo policy, không hard delete bằng mặc định. | Admin | `[SHOULD]` |
| **FR-066** | Thông báo kết quả kiểm duyệt | Hệ thống thông báo cho reporter hoặc owner khi report được xử lý nếu policy cho phép. | System | `[COULD]` |
| **FR-067** | Audit hành động kiểm duyệt | Mọi hành động hide/unhide/archive/reject moderation phải ghi audit. | System | `[MUST]` |

---

## ✨ Nhóm FR-11: Tăng Tương Tác Học Tập

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-068** | Lưu khóa học yêu thích | Learner lưu course vào wishlist/bookmark để học sau. | Learner | `[SHOULD]` |
| **FR-069** | Đánh dấu bài học quan trọng | Learner bookmark lesson để quay lại nhanh. | Learner | `[SHOULD]` |
| **FR-070** | Ghi chú cá nhân theo lesson | Learner tạo/sửa/xóa note riêng tư gắn với lesson. | Learner | `[SHOULD]` |
| **FR-071** | Continue learning dashboard | Trang học tập ưu tiên course/lesson đang học dở, sắp xếp theo `last_accessed_at`. | Learner | `[SHOULD]` |
| **FR-072** | Cài đặt nhắc học | Learner bật/tắt reminder theo ngày/giờ mong muốn. | Learner | `[COULD]` |
| **FR-073** | Daily goal & streak | Hệ thống ghi nhận mục tiêu học hằng ngày và chuỗi ngày học liên tiếp. | Learner, System | `[COULD]` |
| **FR-074** | Lịch sử hoạt động học tập | Learner xem activity timeline: enroll, lesson completed, quiz completed, certificate. | Learner | `[SHOULD]` |
| **FR-075** | Gợi ý khóa học | Gợi ý course theo category đã học, progress và popular course. | System | `[COULD]` |

---

## 🧪 Nhóm FR-12: Quiz, Đánh Giá Kiến Thức & Hoàn Thành

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-076** | Tạo quiz/knowledge check | Instructor tạo quiz ngắn trong course/section với câu hỏi trắc nghiệm và đáp án đúng. | Instructor | `[SHOULD]` |
| **FR-077** | Làm quiz | Learner làm quiz sau lesson/section, submit câu trả lời. | Learner | `[SHOULD]` |
| **FR-078** | Tính điểm quiz | Hệ thống tính score, pass/fail theo ngưỡng cấu hình. | System | `[SHOULD]` |
| **FR-079** | Xem kết quả quiz | Learner xem điểm, đáp án đúng/sai nếu Instructor cho phép. | Learner | `[SHOULD]` |
| **FR-080** | Quy định làm lại quiz | Instructor cấu hình số lần làm lại hoặc cho phép retry không giới hạn. | Instructor | `[COULD]` |
| **FR-081** | Điều kiện hoàn thành có quiz | Nếu course bật required quiz, completion cần đủ lesson + quiz pass. | System | `[SHOULD]` |
| **FR-082** | Tạo chứng nhận hoàn thành | Hệ thống tạo certificate khi course completed và policy cho phép. | System | `[COULD]` |
| **FR-083** | Tải chứng nhận | Learner tải/xem certificate với mã xác thực. | Learner | `[COULD]` |

---

## ⭐ Nhóm FR-13: Đánh Giá Khóa Học & Phản Hồi

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-084** | Đánh giá khóa học | Learner đã enroll có thể rating và viết review sau khi học một phần hoặc hoàn thành course. | Learner | `[SHOULD]` |
| **FR-085** | Sửa/Xóa review của mình | Learner sửa hoặc ẩn review của chính mình theo policy. | Learner | `[SHOULD]` |
| **FR-086** | Instructor xem feedback | Instructor xem rating trung bình, review list và phản hồi tổng hợp cho course của mình. | Instructor | `[SHOULD]` |
| **FR-087** | Báo cáo review vi phạm | Người dùng báo cáo review spam, xúc phạm, sai sự thật. | Learner, Instructor | `[COULD]` |
| **FR-088** | Admin kiểm duyệt review | Admin ẩn/khôi phục review vi phạm và ghi audit. | Admin | `[SHOULD]` |

---

## 🔐 Nhóm FR-14: Quyền Riêng Tư & Dữ Liệu Cá Nhân

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-089** | Yêu cầu export dữ liệu | User gửi yêu cầu xuất dữ liệu cá nhân: profile, enrollments, progress, tickets, messages liên quan. | All | `[SHOULD]` |
| **FR-090** | Tải file export | User tải file JSON/CSV khi export hoàn tất, link có thời hạn. | All | `[SHOULD]` |
| **FR-091** | Yêu cầu vô hiệu hóa tài khoản | User yêu cầu deactivate account; hệ thống xác nhận và khóa đăng nhập theo policy. | All | `[SHOULD]` |
| **FR-092** | Yêu cầu xóa/anonymize dữ liệu | User gửi yêu cầu xóa/anonymize dữ liệu theo retention và ràng buộc audit/legal. | All | `[SHOULD]` |
| **FR-093** | Admin xử lý privacy request | Admin xem, duyệt, từ chối hoặc hoàn thành privacy request với lý do. | Admin | `[SHOULD]` |
| **FR-094** | Audit privacy request | Mọi hành động export/delete/anonymize phải ghi audit và requestId. | System | `[MUST]` |

---

## 💳 Nhóm FR-15: Thanh Toán & Khóa Học Trả Phí

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-095** | Tạo phiên thanh toán mô phỏng cho khóa trả phí | Khi Learner bấm đăng ký khóa `price > 0`, hệ thống tạo payment session có số tiền, course, learner và thời hạn thanh toán. | Learner, System | `[MUST]` |
| **FR-096** | Màn hình thanh toán mô phỏng | Hiển thị tên khóa học, số tiền, thời gian đếm ngược, nút thanh toán và trạng thái hết hạn. Không tích hợp ngân hàng trong MVP. | Learner | `[MUST]` |
| **FR-097** | Xác nhận thanh toán mô phỏng | Khi Learner bấm nút thanh toán trong thời hạn, session chuyển `paid`, hệ thống tạo enrollment active và cấp quyền học course. | Learner, System | `[MUST]` |
| **FR-098** | Hết hạn phiên thanh toán | Nếu countdown hết hạn trước khi thanh toán, session chuyển `expired`, không tạo enrollment và Learner phải tạo session mới. | System | `[MUST]` |
| **FR-099** | Thanh toán thật qua provider | Tạo checkout thật, webhook, xác thực chữ ký và idempotency khi mở scope thương mại. | Learner, System | `[COULD]` |
| **FR-100** | Lịch sử giao dịch, refund và doanh thu | Learner xem payment history; Admin xử lý refund; Instructor xem revenue/payout khi có payment provider thật. | Learner, Admin, Instructor | `[COULD]` |

---

## ♻️ Nhóm FR-16: System Jobs & Data Maintenance

| Mã | Tên Chức Năng | Mô Tả Chi Tiết | Actor | Ưu Tiên |
|---|---|---|---|---|
| **FR-101** | Cleanup orphan upload | Job xóa file và metadata `upload_assets` chưa attach quá grace period. | System | `[MUST]` |
| **FR-102** | Purge token hết hạn | Job/TTL xóa `refresh_tokens` và `password_reset_tokens` hết hạn hoặc đã dùng theo policy. | System | `[MUST]` |
| **FR-103** | Purge notification cũ | Job xóa notification quá 90 ngày hoặc theo `expires_at`. | System | `[MUST]` |
| **FR-104** | Theo dõi backup/restore evidence | Admin/DevOps xem trạng thái backup gần nhất và kết quả restore drill nếu có tích hợp. | Admin, System | `[SHOULD]` |
| **FR-105** | Archive audit log theo retention | Job archive audit log cũ theo policy, không sửa/xóa bản ghi tùy tiện. | System | `[SHOULD]` |
| **FR-106** | Health/status endpoint | Hệ thống cung cấp health/status cho app, DB, storage, email service để phục vụ vận hành. | System, Admin | `[SHOULD]` |

---

## 📊 Thống Kê Tổng Hợp

| Nhóm | Số FR | MUST | SHOULD | COULD |
|---|---:|---:|---:|---:|
| Xác thực | 7 | 7 | 0 | 0 |
| Hồ sơ | 6 | 4 | 2 | 0 |
| Khóa học | 11 | 8 | 3 | 0 |
| Section & Lesson | 9 | 7 | 2 | 0 |
| Đăng ký & Học tập | 11 | 10 | 1 | 0 |
| Tin nhắn | 4 | 3 | 1 | 0 |
| Support Ticket | 6 | 5 | 1 | 0 |
| Thông báo | 4 | 3 | 1 | 0 |
| Quản trị & Audit | 3 | 3 | 0 | 0 |
| Báo cáo & Kiểm duyệt | 6 | 1 | 4 | 1 |
| Tăng tương tác học tập | 8 | 0 | 5 | 3 |
| Quiz & Hoàn thành | 8 | 0 | 5 | 3 |
| Đánh giá khóa học | 5 | 0 | 4 | 1 |
| Privacy & Data Rights | 6 | 1 | 5 | 0 |
| Thanh toán | 6 | 1 | 0 | 5 |
| System Jobs | 6 | 3 | 3 | 0 |
| **Tổng** | **106** | **56** | **37** | **13** |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
