# 📋 Business Rules — Microlearning App

> **Mục đích:** Tập hợp các ràng buộc nghiệp vụ cốt lõi cho hệ thống Microlearning App.  
> **Phạm vi áp dụng:** Guest, Learner, Instructor, Admin và System.  
> **Phiên bản:** 1.1 | Ngày cập nhật: 22/06/2026  
> **Tác giả:** Business Analyst

---

## 📌 Phân Loại Business Rules

| Nhóm | Ký Hiệu | Phạm Vi |
|---|---|---|
| Xác thực & Tài khoản | `BR-AUTH` | Tất cả người dùng |
| Phân quyền & Vai trò | `BR-ROLE` | Admin, Instructor, Learner |
| Khóa học | `BR-COURSE` | Instructor, Admin |
| Nội dung bài học | `BR-LESSON` | Instructor, Learner |
| Đăng ký học | `BR-ENROLL` | Learner |
| Tiến độ học tập | `BR-PROGRESS` | Learner, System |
| Tin nhắn | `BR-MSG` | Learner, Instructor |
| Hỗ trợ & Ticket | `BR-TICKET` | Tất cả người dùng, Admin |
| Thông báo | `BR-NOTIF` | System |
| Kiểm duyệt & Vận hành | `BR-OPS` | Admin, System |
| Báo cáo vi phạm | `BR-MOD` | Learner, Instructor, Admin |
| Tương tác học tập | `BR-ENGAGE` | Learner |
| Quiz & Đánh giá kiến thức | `BR-QUIZ` | Instructor, Learner, System |
| Review khóa học | `BR-REVIEW` | Learner, Instructor, Admin |
| Quyền riêng tư dữ liệu | `BR-PRIV` | Tất cả người dùng, Admin |
| Thanh toán | `BR-PAY` | Learner, System, Admin |
| System jobs | `BR-JOB` | System |

---

## 1. 🔐 Xác Thực & Tài Khoản (`BR-AUTH`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-AUTH-01** | Email phải là duy nhất | Không có 2 tài khoản dùng cùng email. |
| **BR-AUTH-02** | Email phải đúng định dạng | Hệ thống từ chối email sai format. |
| **BR-AUTH-03** | Mật khẩu tối thiểu 8 ký tự | Mật khẩu phải có ít nhất chữ và số. |
| **BR-AUTH-04** | Mật khẩu phải được hash | Không lưu hoặc log plain text password. |
| **BR-AUTH-05** | Tài khoản bị khóa không thể đăng nhập | Nếu `is_active = false`, login và protected operation bị từ chối. |
| **BR-AUTH-06** | Token có thời hạn | Access token ngắn hạn, refresh token mặc định 7 ngày. |
| **BR-AUTH-07** | Không hard delete user mặc định | Dùng deactivate/anonymize để giữ audit và dữ liệu học tập cần thiết. |
| **BR-AUTH-08** | Reset password qua token một lần | Admin không biết hoặc đặt trực tiếp mật khẩu user; reset token chỉ dùng một lần. |
| **BR-AUTH-09** | Refresh token phải revoke được | Logout, đổi mật khẩu, reset mật khẩu hoặc khóa user phải revoke refresh token liên quan. |
| **BR-AUTH-10** | Không tiết lộ email tồn tại | `forgotPassword` luôn trả response an toàn để tránh email enumeration. |

---

## 2. 👥 Phân Quyền & Vai Trò (`BR-ROLE`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-ROLE-01** | MVP có 3 vai trò cố định | `admin`, `instructor`, `learner`; chưa tạo RBAC động trong MVP. |
| **BR-ROLE-02** | Một user có thể nhiều vai trò | Ví dụ user vừa là `instructor` vừa là `learner`. |
| **BR-ROLE-03** | Chỉ Admin gán/thu hồi vai trò | Người dùng không tự nâng quyền. |
| **BR-ROLE-04** | Không được làm mất admin cuối cùng | Admin không thể tự thu hồi admin nếu là admin cuối cùng. |
| **BR-ROLE-05** | Server là nguồn phân quyền cuối | UI ẩn nút chỉ hỗ trợ UX; API vẫn phải check role/ownership. |
| **BR-ROLE-06** | Instructor chỉ quản lý nội dung của mình | Không sửa/xóa course của Instructor khác. |
| **BR-ROLE-07** | Tài khoản mới mặc định là learner | Khi đăng ký, `roles = ["learner"]`. |
| **BR-ROLE-08** | Admin không được tự khóa mình | Tránh mất quyền truy cập quản trị. |

---

## 3. 📚 Khóa Học (`BR-COURSE`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-COURSE-01** | Chỉ Instructor tạo course | Learner không có quyền tạo course. |
| **BR-COURSE-02** | Tiêu đề course có giới hạn | `title` bắt buộc, 10-200 ký tự. |
| **BR-COURSE-03** | Course mới ở trạng thái draft | Instructor phải chủ động publish. |
| **BR-COURSE-04** | Publish cần ít nhất 1 section | Course rỗng không được publish. |
| **BR-COURSE-05** | Mỗi section phải có lesson khi publish | Section trống không được tính là nội dung hợp lệ. |
| **BR-COURSE-06** | Chỉ published course hiển thị public | `draft` và `archived` ẩn khỏi catalog public. |
| **BR-COURSE-07** | Admin có thể archive course vi phạm | Archive thay vì xóa để giữ bằng chứng và audit. |
| **BR-COURSE-08** | Không hard delete course có enrollment | Phải archive để bảo toàn dữ liệu học tập. |
| **BR-COURSE-09** | Instructor chỉ xóa course draft chưa có enrollment | Điều kiện: owner, `draft`, chưa có enrollment. |
| **BR-COURSE-10** | Giá course không âm | `price >= 0`; `0` là miễn phí. |
| **BR-COURSE-11** | Đổi giá không ảnh hưởng enrollment cũ | Learner đã enroll vẫn giữ quyền học. |
| **BR-COURSE-12** | MVP cho Instructor publish trực tiếp | Nếu bật production review, thêm trạng thái/flow submit-review riêng. |
| **BR-COURSE-13** | Paid course dùng checkout mô phỏng trong MVP | Course `price > 0` được enroll sau khi payment session mô phỏng thành công. |

---

## 4. 📝 Nội Dung Bài Học (`BR-LESSON`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-LESSON-01** | Lesson thuộc đúng một section | Không có lesson trôi nổi ngoài section. |
| **BR-LESSON-02** | Có 3 loại lesson MVP | `video`, `flashcard`, `article`. |
| **BR-LESSON-03** | `content` phải đúng theo `type` | Video cần URL/duration; flashcard cần cards; article cần body. |
| **BR-LESSON-04** | Flashcard cần ít nhất 2 thẻ | Đảm bảo nội dung có ý nghĩa học tập. |
| **BR-LESSON-05** | Bài đầu tiên mặc định free preview | Lesson đầu tiên nên `is_free_preview = true`. |
| **BR-LESSON-06** | Chưa enroll chỉ xem free preview | Nội dung locked yêu cầu enrollment. |
| **BR-LESSON-07** | Thứ tự lesson unique trong section | `section_id + order` không trùng. |
| **BR-LESSON-08** | Không hard delete lesson có progress | Lesson/section đã phát sinh progress phải chặn xóa hoặc xử lý bằng archive/versioning. |
| **BR-LESSON-09** | Video phải có URL hợp lệ | `video_url` phải từ trusted storage. |
| **BR-LESSON-10** | Article phải có nội dung tối thiểu | `body` tối thiểu 100 ký tự và được sanitize nếu HTML. |
| **BR-LESSON-11** | Reorder phải gửi danh sách đầy đủ | Tránh mất hoặc trùng thứ tự khi kéo thả. |
| **BR-LESSON-12** | Upload phải attach qua business mutation | Upload chỉ tạo asset; gắn vào lesson/course/profile phải qua mutation có ownership check. |

---

## 5. 🎓 Đăng Ký Học (`BR-ENROLL`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-ENROLL-01** | Chỉ Learner enroll course | User phải có role `learner`. |
| **BR-ENROLL-02** | Mỗi learner enroll course một lần | Unique `(learner_id, course_id)`. |
| **BR-ENROLL-03** | Không enroll course của chính mình | Instructor owner không được enroll course do mình tạo. |
| **BR-ENROLL-04** | Chỉ enroll course published | Draft/archived không enroll được. |
| **BR-ENROLL-05** | Course free enroll ngay | `price = 0` không cần payment session. |
| **BR-ENROLL-06** | Enrollment không hard delete | Chỉ đổi `status`, giữ lịch sử. |
| **BR-ENROLL-07** | Cancelled có thể re-enroll | Reactivate enrollment cũ, reset progress và xóa progress attempt cũ. |
| **BR-ENROLL-08** | Enrollment quyết định quyền học | Ngoại trừ free preview. |
| **BR-ENROLL-09** | Completed enrollment vẫn xem lại được | Learner đã hoàn thành vẫn có quyền truy cập course nếu course không bị policy chặn. |

---

## 6. 📊 Tiến Độ Học Tập (`BR-PROGRESS`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-PROGRESS-01** | `progress_percent` tính tự động | Không cho client ghi trực tiếp. |
| **BR-PROGRESS-02** | Learner đánh dấu hoàn thành | System không tự hoàn thành nếu learner chưa thực hiện điều kiện. |
| **BR-PROGRESS-03** | Video phải xem đủ 80% | Mới được mark complete. |
| **BR-PROGRESS-04** | Hoàn thành lesson là một chiều | Public API không cho revert completed. |
| **BR-PROGRESS-05** | 100% thì enrollment completed | Set `completed_at`. |
| **BR-PROGRESS-06** | Progress lưu theo lesson | Không chỉ lưu tổng phần trăm. |
| **BR-PROGRESS-07** | Video position lưu định kỳ | Mặc định mỗi 10 giây hoặc khi pause/unload. |
| **BR-PROGRESS-08** | Thêm lesson vào course đã có enrollment | Progress phải tính lại; completed có thể cần chuyển về active nếu policy yêu cầu. |
| **BR-PROGRESS-09** | Progress chỉ thuộc owner enrollment | Learner không xem/sửa progress của người khác. |

---

## 7. 💬 Tin Nhắn (`BR-MSG`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-MSG-01** | Learner chỉ nhắn Instructor của course đã enroll | Không nhắn tự do toàn hệ thống. |
| **BR-MSG-02** | Instructor chỉ nhắn learner trong course của mình | Không nhắn learner ngoài course sở hữu. |
| **BR-MSG-03** | Nội dung message không rỗng | 1-2000 ký tự sau khi trim. |
| **BR-MSG-04** | Message không hard delete bởi user | Có thể soft hide theo moderation. |
| **BR-MSG-05** | Chỉ receiver mark read | Sender không giả mạo trạng thái đã đọc. |
| **BR-MSG-06** | Admin không đọc message tùy tiện | Admin chỉ xem/ẩn nội dung message khi có report, ticket, điều tra bảo mật hoặc lý do vận hành được audit. |
| **BR-MSG-07** | Message report phải giữ context | Report cần lưu course, sender, receiver và message id để xử lý. |

---

## 8. 🎫 Hỗ Trợ & Ticket (`BR-TICKET`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-TICKET-01** | User đăng nhập được tạo ticket | Guest public ticket chưa thuộc MVP. |
| **BR-TICKET-02** | Ticket mới mặc định open/medium | `status = open`, `priority = medium`. |
| **BR-TICKET-03** | Chỉ Admin đổi trạng thái ticket | User không tự resolve/close ticket. |
| **BR-TICKET-04** | In progress cần assignee | Phải set `assigned_to` trước. |
| **BR-TICKET-05** | Resolved phải có `resolved_at` | System tự set timestamp. |
| **BR-TICKET-06** | User chỉ xem ticket của mình | Admin xem tất cả. |
| **BR-TICKET-07** | Closed là final state trong MVP | Muốn tiếp tục thì tạo ticket mới. |
| **BR-TICKET-08** | Subject tối thiểu 10 ký tự | Đảm bảo ticket có ngữ cảnh. |
| **BR-TICKET-09** | Ticket không được chứa password/token | UI cảnh báo và backend/log không lưu secret cố ý. |

---

## 9. 🔔 Thông Báo (`BR-NOTIF`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-NOTIF-01** | Notification do system tạo | User không tự tạo notification tùy ý. |
| **BR-NOTIF-02** | Event tạo notification rõ ràng | Enroll, message, ticket update, course complete, role/user status. |
| **BR-NOTIF-03** | Chỉ đúng người nhận | Không lộ notification giữa user. |
| **BR-NOTIF-04** | Mặc định chưa đọc | `is_read = false`. |
| **BR-NOTIF-05** | User không xóa notification tùy ý trong MVP | System purge theo retention. |
| **BR-NOTIF-06** | Notification giữ tối đa 90 ngày | Purge bằng job hoặc TTL. |
| **BR-NOTIF-07** | Mark read phải set `read_at` | Phục vụ UX và audit nhẹ. |

---

## 10. 🛡️ Kiểm Duyệt & Vận Hành (`BR-OPS`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-OPS-01** | Admin có quyền vận hành cao nhất trong phạm vi cần thiết | Dữ liệu nhạy cảm chỉ truy cập khi có lý do hợp lệ và audit. |
| **BR-OPS-02** | Admin không hard delete dữ liệu người dùng mặc định | Ưu tiên deactivate/anonymize theo retention. |
| **BR-OPS-03** | Hành động quan trọng phải audit | Role, lock, archive, delete draft, ticket, moderation, privacy request. |
| **BR-OPS-04** | Audit log append-only | Không update/delete qua API. |
| **BR-OPS-05** | Course moderation theo cấu hình | MVP post-moderation: Instructor publish trực tiếp, Admin archive nếu vi phạm. Production có thể bật pre-review. |
| **BR-OPS-06** | Nội dung vi phạm bị archive/hide | Không xóa ngay để giữ bằng chứng. |
| **BR-OPS-07** | Admin xem thống kê vận hành | User, enrollment, course, ticket, audit, incident summary. |
| **BR-OPS-08** | UI tuân thủ WCAG 2.2 AA | Áp dụng cho màn hình chính. |
| **BR-OPS-09** | Admin destructive action cần confirm | UI/API phải giảm rủi ro thao tác nhầm. |

---

## 11. 🚩 Báo Cáo Vi Phạm (`BR-MOD`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-MOD-01** | Chỉ user liên quan mới report message | Reporter phải là sender/receiver của message. |
| **BR-MOD-02** | Course/lesson report cần lý do | Lý do thuộc controlled list hoặc mô tả tự do có giới hạn. |
| **BR-MOD-03** | Report không tự ẩn nội dung ngay | Nội dung chỉ bị ẩn khi Admin/System policy xử lý. |
| **BR-MOD-04** | Một user không spam report cùng target | Rate limit hoặc unique active report theo user-target. |
| **BR-MOD-05** | Hide/unhide phải audit | Lưu actor, target, reason, timestamp. |
| **BR-MOD-06** | Owner nội dung có thể được thông báo | Tùy policy, tránh lộ reporter nếu cần. |
| **BR-MOD-07** | Report closed phải có kết quả | `resolved`, `rejected`, hoặc `action_taken`. |
| **BR-MOD-08** | Admin không dùng report để đọc tràn lan | Chỉ xem dữ liệu cần thiết cho target bị report. |

---

## 12. ✨ Tương Tác Học Tập (`BR-ENGAGE`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-ENGAGE-01** | Bookmark course thuộc user | User chỉ xem/sửa bookmark của mình. |
| **BR-ENGAGE-02** | Bookmark lesson yêu cầu quyền xem lesson | Không bookmark lesson bị khóa nếu chưa enroll/free preview. |
| **BR-ENGAGE-03** | Note cá nhân là private | Instructor/Admin không xem note riêng nếu không có privacy/legal process. |
| **BR-ENGAGE-04** | Reminder do user bật/tắt | Không gửi nhắc học nếu user opt-out. |
| **BR-ENGAGE-05** | Streak không ảnh hưởng completion | Streak là engagement, không thay thế progress. |
| **BR-ENGAGE-06** | Recommendation không được lộ dữ liệu user khác | Gợi ý dựa trên dữ liệu tổng hợp/an toàn. |
| **BR-ENGAGE-07** | Activity timeline chỉ hiển thị event của owner | Trừ admin audit/ops view theo quyền. |

---

## 13. 🧪 Quiz & Đánh Giá Kiến Thức (`BR-QUIZ`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-QUIZ-01** | Quiz thuộc course/section/lesson hợp lệ | Không có quiz trôi nổi. |
| **BR-QUIZ-02** | Quiz phải có ít nhất 1 câu hỏi | Mỗi câu hỏi có đáp án hợp lệ. |
| **BR-QUIZ-03** | Learner chỉ làm quiz khi có quyền học | Theo enrollment/free preview/policy. |
| **BR-QUIZ-04** | Score do system tính | Client không gửi điểm cuối cùng. |
| **BR-QUIZ-05** | Pass threshold rõ ràng | Mặc định 70% nếu không cấu hình khác. |
| **BR-QUIZ-06** | Attempt limit phải được enforce | Nếu có giới hạn số lần làm, backend kiểm tra trước khi tạo attempt. |
| **BR-QUIZ-07** | Required quiz ảnh hưởng completion | Nếu quiz bắt buộc, course chỉ complete khi pass quiz. |
| **BR-QUIZ-08** | Review đáp án theo policy Instructor | Không mặc định lộ đáp án đúng nếu Instructor tắt review. |

---

## 14. ⭐ Review Khóa Học (`BR-REVIEW`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-REVIEW-01** | Chỉ learner đã enroll được review | Guest không review course. |
| **BR-REVIEW-02** | Mỗi learner một review/course | Có thể update review cũ, không tạo nhiều review spam. |
| **BR-REVIEW-03** | Rating nằm trong thang 1-5 | Review text có giới hạn độ dài. |
| **BR-REVIEW-04** | Instructor không sửa review learner | Chỉ xem và phản hồi nếu future support. |
| **BR-REVIEW-05** | Admin có thể ẩn review vi phạm | Hide/unhide phải audit. |
| **BR-REVIEW-06** | Rating trung bình là service-owned | Không cho client ghi trực tiếp. |

---

## 15. 🔐 Quyền Riêng Tư Dữ Liệu (`BR-PRIV`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-PRIV-01** | User được xem dữ liệu hồ sơ của mình | Profile là nguồn tối thiểu. |
| **BR-PRIV-02** | Export data cần xác thực | Chỉ owner hoặc admin xử lý request hợp lệ. |
| **BR-PRIV-03** | Export link có thời hạn | Không tạo link public vĩnh viễn. |
| **BR-PRIV-04** | Delete/anonymize tuân theo retention | Không xóa audit bắt buộc hoặc dữ liệu cần giữ theo policy. |
| **BR-PRIV-05** | Privacy request phải có trạng thái | `open`, `in_progress`, `completed`, `rejected`. |
| **BR-PRIV-06** | Từ chối privacy request phải có lý do | Ví dụ còn nghĩa vụ pháp lý/vận hành. |
| **BR-PRIV-07** | Privacy action phải audit | Export, deactivate, anonymize, reject. |
| **BR-PRIV-08** | Không log dữ liệu nhạy cảm trong export process | Chỉ log metadata cần thiết. |

---

## 16. 💳 Thanh Toán (`BR-PAY`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-PAY-01** | MVP dùng payment session mô phỏng | Chưa tích hợp ngân hàng/provider thật; trạng thái thanh toán do hệ thống nội bộ kiểm soát. |
| **BR-PAY-02** | Paid enrollment chỉ tạo sau session paid | Không cấp quyền học khóa trả phí khi payment session chưa thành công. |
| **BR-PAY-03** | Payment session có thời hạn | Session mặc định hết hạn sau một khoảng thời gian cấu hình; hết hạn thì không tạo enrollment. |
| **BR-PAY-04** | Số tiền lấy từ course tại thời điểm tạo session | UI không được tự gửi số tiền; backend snapshot `amount` từ `courses.price`. |
| **BR-PAY-05** | Confirm payment phải idempotent | Bấm thanh toán nhiều lần không tạo nhiều enrollment hoặc nhiều session paid. |
| **BR-PAY-06** | Payment thật là future scope | Khi tích hợp provider thật phải có webhook signature, idempotency key, refund policy và audit. |

---

## 17. ♻️ System Jobs (`BR-JOB`)

| Mã | Ràng Buộc | Mô Tả |
|---|---|---|
| **BR-JOB-01** | Orphan upload phải cleanup | Asset chưa attach quá grace period bị xóa file/metadata theo policy. |
| **BR-JOB-02** | Expired token phải purge | Refresh/reset token hết hạn không giữ vô thời hạn. |
| **BR-JOB-03** | Notification cũ phải purge | Theo retention 90 ngày. |
| **BR-JOB-04** | Job phải idempotent | Chạy lại không làm hỏng dữ liệu. |
| **BR-JOB-05** | Job lỗi phải log/alert | Không im lặng khi cleanup/backup/purge fail. |
| **BR-JOB-06** | Backup/restore phải có evidence | Production cần biết backup gần nhất và restore drill. |
| **BR-JOB-07** | Health check không lộ secret | Chỉ trả trạng thái tổng quát và requestId nếu lỗi. |

---

## 📊 Ma Trận Quyền Hạn Tổng Hợp

> ✅ Được phép | ❌ Không được phép | ⚠️ Có điều kiện

| Hành Động | Guest | Learner | Instructor | Admin |
|---|---:|---:|---:|---:|
| Xem course published | ✅ | ✅ | ✅ | ✅ |
| Xem lesson free preview | ✅ | ✅ | ✅ | ✅ |
| Đăng ký tài khoản | ✅ | ❌ | ❌ | ❌ |
| Enroll free course | ❌ | ✅ | ⚠️ nếu không phải owner | ❌ |
| Enroll paid course MVP | ❌ | ⚠️ sau payment session paid | ❌ | ❌ |
| Tạo course | ❌ | ❌ | ✅ | ❌ |
| Sửa course | ❌ | ❌ | ⚠️ owner | ✅ |
| Publish course MVP | ❌ | ❌ | ⚠️ owner + đủ nội dung | ✅ |
| Archive course | ❌ | ❌ | ⚠️ owner | ✅ |
| Xóa course draft | ❌ | ❌ | ⚠️ owner + draft + no enrollment | ❌ |
| Học nội dung locked | ❌ | ⚠️ enrolled | ⚠️ owner | ✅ |
| Nhắn tin | ❌ | ⚠️ enrolled course | ⚠️ owned course | ❌ |
| Report nội dung | ❌ | ✅ | ✅ | ✅ |
| Xem report queue | ❌ | ❌ | ❌ | ✅ |
| Tạo ticket | ❌ | ✅ | ✅ | ✅ |
| Xử lý ticket | ❌ | ❌ | ❌ | ✅ |
| Xem audit log | ❌ | ❌ | ❌ | ✅ |
| Export dữ liệu cá nhân | ❌ | ✅ | ✅ | ✅ |
| Xử lý privacy request | ❌ | ❌ | ❌ | ✅ |

---

## 🔗 Liên Kết Với Collection Schema

| Business Rule | Collection Liên Quan | Thuộc Tính Kiểm Soát |
|---|---|---|
| BR-AUTH-01 | `users` | `email` unique |
| BR-AUTH-09 | `refresh_tokens` | `revoked_at`, `expires_at` |
| BR-AUTH-10 | `password_reset_tokens` | `token_hash`, `used_at` |
| BR-ROLE-07 | `users` | `roles` |
| BR-COURSE-03 | `courses` | `status = draft` |
| BR-COURSE-13 | `courses`, `payment_sessions`, `enrollments` | `price`, `payment_sessions.status`, enrollment status |
| BR-LESSON-02 | `lessons` | `type` enum |
| BR-LESSON-12 | `upload_assets` | `status`, `attached_to` |
| BR-ENROLL-02 | `enrollments` | unique `(learner_id, course_id)` |
| BR-PROGRESS-01 | `enrollments`, `lesson_progress` | `progress_percent`, `is_completed` |
| BR-MSG-06 | `messages`, `audit_logs` | `moderation_status`, audit reason |
| BR-TICKET-02 | `support_tickets` | `status`, `priority` |
| BR-NOTIF-06 | `notifications` | `expires_at` |
| BR-MOD-05 | `audit_logs` | `action`, `target_type`, `reason` |
| BR-PRIV-07 | future `privacy_requests`, `audit_logs` | request status, audit |
| BR-JOB-01 | `upload_assets` | `status`, `expires_at` |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
