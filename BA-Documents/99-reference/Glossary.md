# 📖 Glossary — Bảng Thuật Ngữ Microlearning App

> **Mục đích:** Định nghĩa rõ ràng các thuật ngữ chuyên môn được sử dụng xuyên suốt tài liệu BA của đồ án.  
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026 | **Tác giả:** Business Analyst

---

## 📌 Hướng Dẫn Đọc

- **Thuật ngữ** được nhóm theo chữ cái; các thuật ngữ production bổ sung được đặt gần cuối để dễ rà soát
- Mỗi thuật ngữ có: Tên gốc (tiếng Anh) → Tên tiếng Việt → Định nghĩa → Ví dụ trong hệ thống

---

## 🅐

### Actor
**Diễn viên / Tác nhân**  
Một thực thể bên ngoài (người dùng hoặc hệ thống khác) tương tác với hệ thống. Trong đồ án có 4 actor chính: Guest, Learner, Instructor, Admin.

### API (Application Programming Interface)
**Giao diện lập trình ứng dụng**  
Tập hợp các quy tắc cho phép các phần mềm giao tiếp với nhau. Trong đồ án dùng GraphQL làm API chính và REST cho upload file.

### Article
**Bài viết**  
Một trong 3 loại bài học trong hệ thống. Bài học dạng văn bản rich text, phù hợp với nội dung lý thuyết. Tham chiếu: `lessons.type = "article"`.

### Audit Log
**Nhật ký kiểm tra**  
Bản ghi lưu lại tất cả hành động quan trọng trong hệ thống (ai làm gì, lúc nào, từ đâu). Chỉ Admin được xem và không ai được sửa.  
*Ví dụ: Admin khóa tài khoản → ghi vào audit_log.*

---

## 🅑

### BA (Business Analyst)
**Chuyên viên phân tích nghiệp vụ**  
Người có trách nhiệm phân tích nhu cầu kinh doanh, xác định yêu cầu hệ thống và làm cầu nối giữa stakeholder và đội kỹ thuật.

### bcrypt
**Thuật toán mã hóa mật khẩu**  
Hàm hash một chiều dùng để mã hóa mật khẩu trước khi lưu vào CSDL. Với `salt rounds = 12`, rất khó brute-force.  
*Ví dụ: `password_hash` trong collection `users`.*

### Business Rule (BR)
**Quy tắc nghiệp vụ**  
Các ràng buộc, điều kiện hoặc chính sách định nghĩa cách hệ thống hoạt động.  
*Ví dụ: BR-ENROLL-02 — Mỗi Learner chỉ được đăng ký một khóa học một lần.*

---

## 🅒

### CDN (Content Delivery Network)
**Mạng phân phối nội dung**  
Hệ thống phân tán máy chủ trên toàn cầu để phục vụ nội dung (đặc biệt là video) từ vị trí gần người dùng nhất, giảm độ trễ.

### Collection
**Bộ sưu tập (MongoDB)**  
Tương đương với "Table" trong SQL. Mỗi collection chứa các documents có cấu trúc linh hoạt.  
*Ví dụ: collection `users`, `courses`, `lessons`.*

### Course
**Khóa học**  
Đơn vị nội dung lớn nhất trong hệ thống. Một Course có thể chứa nhiều Section, mỗi Section chứa nhiều Lesson.  
*Cấu trúc: Course → Section → Lesson.*

### CRUD
**Create, Read, Update, Delete**  
4 thao tác cơ bản với dữ liệu: Tạo mới, Đọc, Cập nhật, Xóa.

### Cursor-based Pagination
**Phân trang theo con trỏ**  
Kỹ thuật phân trang dùng ID của record cuối cùng thay vì số trang, hiệu quả hơn với dataset lớn.

---

## 🅓

### Dashboard
**Bảng điều khiển**  
Màn hình tổng hợp hiển thị các chỉ số quan trọng. Mỗi role có dashboard riêng: Admin, Instructor, Learner.

### Denormalized
**Phi chuẩn hóa**  
Kỹ thuật lưu dữ liệu dư thừa (copy FK) để tăng tốc query, tránh JOIN phức tạp trong MongoDB.  
*Ví dụ: `lessons.course_id` được lưu dù đã có qua `section_id`.*

### Document
**Tài liệu (MongoDB)**  
Tương đương với "Row" trong SQL. Mỗi document là một object JSON lưu trong collection.

### Drop-off Rate
**Tỷ lệ bỏ học**  
Phần trăm học viên bỏ dở tại một bài học cụ thể. Instructor dùng chỉ số này để cải thiện nội dung.

---

## 🅔

### EdTech
**Education Technology**  
Lĩnh vực ứng dụng công nghệ vào giáo dục. Hệ thống Microlearning App thuộc phân khúc EdTech.

### Enrollment
**Đăng ký học**  
Hành động và dữ liệu ghi nhận việc Learner tham gia học một khóa học cụ thể. Lưu trong collection `enrollments`.

### Entity
**Thực thể**  
Đối tượng dữ liệu quan trọng trong hệ thống được lưu vào CSDL.  
*Ví dụ: User, Course, Lesson, Enrollment.*

### Evidence
**Bằng chứng kiểm chứng**  
Artifact chứng minh một yêu cầu đã được kiểm thử hoặc vận hành đúng, ví dụ test report, security scan, backup snapshot, restore drill, dashboard screenshot hoặc UAT sign-off.

### ERD (Entity Relationship Diagram)
**Sơ đồ quan hệ thực thể**  
Sơ đồ thể hiện các entity và mối quan hệ giữa chúng trong CSDL.  
*Tham chiếu: `../02-data-model/Document-Schema-Diagram.md`.*

---

## 🅕

### FK (Foreign Key)
**Khóa ngoại**  
Trường trong một collection tham chiếu đến `_id` của collection khác.  
*Ví dụ: `courses.instructor_id` tham chiếu `users._id`.*

### Flashcard
**Thẻ ghi nhớ**  
Một trong 3 loại bài học. Mỗi bài gồm nhiều cặp thẻ Hỏi–Đáp (front/back). Phù hợp học từ vựng, khái niệm.

### Free Preview
**Xem thử miễn phí**  
Bài học được đánh dấu `is_free_preview = true`, cho phép Guest và Learner chưa enroll xem trước.

### FR (Functional Requirement)
**Yêu cầu chức năng**  
Mô tả những gì hệ thống phải làm được.  
*Tham chiếu: `../01-requirements/Functional-Requirements.md`.*

---

## 🅖

### GDPR
**General Data Protection Regulation**  
Quy định bảo vệ dữ liệu cá nhân của Liên minh Châu Âu. Hệ thống cần tuân thủ khi xử lý dữ liệu người dùng.

### Go/No-Go
**Quyết định phát hành**  
Cuộc đánh giá cuối trước production để quyết định được phát hành, không được phát hành, hoặc phát hành có điều kiện.

### GraphQL
**Ngôn ngữ truy vấn API**  
Công nghệ API cho phép client yêu cầu chính xác dữ liệu cần thiết, linh hoạt hơn REST. Là API chính của đồ án.

### Guest
**Khách / Người dùng ẩn danh**  
Người truy cập hệ thống chưa đăng nhập. Chỉ xem được nội dung công khai và trang free preview.

---

## 🅗

### Hash / Hashing
**Mã hóa một chiều**  
Quá trình biến đổi dữ liệu (mật khẩu) thành chuỗi ký tự cố định, không thể giải mã ngược.

### HttpOnly Cookie
**Cookie chỉ HTTP**  
Loại cookie không thể truy cập bằng JavaScript, an toàn hơn để lưu JWT token chống XSS.

---

## 🅘

### Index (Database)
**Chỉ mục CSDL**  
Cấu trúc dữ liệu đặc biệt tăng tốc độ tìm kiếm. Tương đương với index sách.  
*Ví dụ: Unique index trên `users.email`.*

### Instructor
**Giảng viên**  
Actor tạo và quản lý khóa học, tương tác với Learner qua tin nhắn.

---

## 🅙

### JWT (JSON Web Token)
**Token xác thực**  
Chuỗi ký tự mã hóa chứa thông tin người dùng (userId, roles). Dùng để xác thực không cần lưu session phía server.  
*Gồm: Access Token (1h) + Refresh Token (7d).*

---

## 🅛

### Learner
**Học viên**  
Actor đăng ký và hoàn thành các khóa học trên nền tảng.

### Lesson
**Bài học**  
Đơn vị học tập nhỏ nhất. Có 3 loại: Video, Flashcard, Article. Thuộc về một Section.

### Lesson Progress
**Tiến độ bài học**  
Dữ liệu ghi nhận trạng thái học của Learner với từng Lesson riêng lẻ. Lưu trong `lesson_progress`.

### LMS (Learning Management System)
**Hệ thống quản lý học tập**  
Phần mềm quản lý toàn bộ quá trình học tập. Đồ án xây dựng một LMS dạng Microlearning.

---

## 🅜

### Microlearning
**Học tập vi mô**  
Phương pháp học chia nội dung thành các đơn vị ngắn (3–10 phút), tập trung vào một kỹ năng cụ thể.

### MongoDB
**Cơ sở dữ liệu NoSQL**  
CSDL document-based được dùng trong đồ án. Linh hoạt với schema, phù hợp nội dung đa dạng.

### MOOC
**Massive Open Online Course**  
Khóa học trực tuyến mở quy mô lớn. Ví dụ: Coursera, Udemy. Đồ án thuộc phân khúc nhỏ hơn (Microlearning).

### Mutation (GraphQL)
**Truy vấn thay đổi dữ liệu**  
Loại GraphQL operation dùng để tạo, cập nhật, xóa dữ liệu (tương đương POST/PUT/DELETE trong REST).

### MVP (Minimum Viable Product)
**Sản phẩm khả thi tối thiểu**  
Phiên bản đủ tính năng cốt lõi để ra mắt và thu thập phản hồi. Đồ án tập trung xây dựng MVP.

---

## 🅝

### NFR (Non-Functional Requirement)
**Yêu cầu phi chức năng**  
Mô tả chất lượng của hệ thống: hiệu năng, bảo mật, khả dụng...  
*Tham chiếu: `../01-requirements/Non-Functional-Requirements.md`.*

### NoSQL
**Not Only SQL**  
Loại CSDL không dùng cấu trúc bảng quan hệ truyền thống. MongoDB là NoSQL dạng document.

---

## 🅞

### ObjectId
**Định danh đối tượng MongoDB**  
Kiểu dữ liệu đặc biệt của MongoDB, 12-byte, tự động sinh khi tạo document. Dùng làm `_id` (khóa chính).

### Order
**Thứ tự**  
Trường số nguyên xác định vị trí hiển thị của Section hoặc Lesson trong danh sách.

---

## 🅟

### Pagination
**Phân trang**  
Kỹ thuật chia kết quả danh sách thành các trang nhỏ để tránh trả về quá nhiều dữ liệu cùng lúc.

### PK (Primary Key)
**Khóa chính**  
Trường định danh duy nhất của mỗi document. Trong MongoDB là `_id` (ObjectId).

### Payment Session MVP
**Phiên thanh toán mô phỏng**  
Phiên checkout nội bộ cho khóa học trả phí trong MVP. Session có số tiền, countdown, trạng thái `pending/paid/expired/cancelled`; không tích hợp ngân hàng hoặc payment provider thật.

### Production Evidence Pack
**Bộ bằng chứng production**  
Tập hợp artifact bắt buộc trước khi Go production, được quản lý trong `Production-Evidence-Checklist.md`.

### Progress Percent
**Phần trăm tiến độ**  
Chỉ số tự động tính = (số bài đã hoàn thành / tổng số bài) × 100. Lưu trong `enrollments.progress_percent`.

---

## 🅡

### RBAC (Role-Based Access Control)
**Kiểm soát truy cập theo vai trò**  
Mô hình phân quyền dựa trên vai trò của người dùng (admin, instructor, learner).

### Rate Limiting
**Giới hạn tốc độ**  
Kỹ thuật giới hạn số lượng request trong một khoảng thời gian để chống tấn công brute-force và DDoS.

### REST API
**Representational State Transfer**  
Kiến trúc API truyền thống dùng HTTP methods (GET, POST, PUT, DELETE). Trong đồ án chỉ dùng cho upload file.

### Rich Text
**Văn bản định dạng phong phú**  
Nội dung văn bản hỗ trợ định dạng: in đậm, in nghiêng, danh sách, tiêu đề, hình ảnh...

### RPO (Recovery Point Objective)
**Mục tiêu điểm khôi phục**  
Khoảng dữ liệu tối đa có thể mất khi xảy ra sự cố. Ví dụ RPO 24 giờ nghĩa là có thể khôi phục về bản backup không cũ hơn 24 giờ.

### RTO (Recovery Time Objective)
**Mục tiêu thời gian khôi phục**  
Thời gian tối đa để khôi phục dịch vụ sau sự cố. Ví dụ RTO 4 giờ nghĩa là hệ thống phải được khôi phục trong 4 giờ.

---

## 🅢

### Section
**Chương học**  
Nhóm các bài học liên quan trong một khóa học. Một Course có nhiều Section.

### Stakeholder
**Bên liên quan**  
Cá nhân hoặc tổ chức có ảnh hưởng hoặc bị ảnh hưởng bởi hệ thống.  
*Ví dụ: Learner, Instructor, Admin, doanh nghiệp.*

### State Diagram
**Sơ đồ trạng thái**  
Sơ đồ UML thể hiện các trạng thái của entity và điều kiện chuyển trạng thái.  
*Tham chiếu: `../04-api-system/State-Diagram.md`.*

### Support Ticket
**Phiếu hỗ trợ**  
Yêu cầu hỗ trợ do người dùng gửi lên Admin để giải quyết vấn đề.

---

## 🅣

### TLS (Transport Layer Security)
**Bảo mật tầng truyền tải**  
Giao thức mã hóa dữ liệu truyền giữa client và server. HTTPS = HTTP + TLS.

### Token
**Mã xác thực**  
Chuỗi ký tự được cấp sau đăng nhập, dùng để xác minh danh tính trong các request tiếp theo.

### Transcript
**Phụ đề / Script**  
Văn bản nội dung của bài học Video. Tùy chọn, hỗ trợ người học đọc thay vì nghe.

### Traceability Matrix
**Ma trận truy vết**  
Bảng nối BR, FR, API, UI, data model, test case và UAT để kiểm soát coverage và tránh bỏ sót yêu cầu.

---

## 🅤

### UC (Use Case)
**Ca sử dụng**  
Mô tả một kịch bản tương tác giữa Actor và hệ thống để đạt được mục tiêu cụ thể.  
*Tham chiếu: `../01-requirements/Use-Case-Diagram.md`.*

### UI (User Interface)
**Giao diện người dùng**  
Phần giao tiếp trực quan giữa người dùng và hệ thống. Đồ án dùng React làm UI.

### Unique Index
**Chỉ mục duy nhất**  
Ràng buộc CSDL đảm bảo giá trị của trường (hoặc tổ hợp trường) không bị trùng lặp.  
*Ví dụ: Unique index `(learner_id, course_id)` trong `enrollments`.*

### Upsert
**Cập nhật hoặc Tạo mới**  
Thao tác CSDL: nếu document tồn tại thì update, nếu chưa thì insert.  
*Ví dụ: Cập nhật `lesson_progress` khi Learner xem video.*

### UAT (User Acceptance Testing)
**Kiểm thử nghiệm thu người dùng**  
Giai đoạn stakeholder hoặc đại diện nghiệp vụ xác nhận hệ thống đáp ứng mục tiêu sử dụng thực tế trước release.

---

## 🅥

### Validation
**Kiểm tra hợp lệ**  
Quá trình kiểm tra dữ liệu đầu vào đúng định dạng và ràng buộc trước khi xử lý.

### Video
**Bài học dạng video**  
Một trong 3 loại bài học. Lưu `video_url` trỏ đến Cloud Storage. Hỗ trợ lưu vị trí dừng (`last_position_sec`).

## 🅦

### WCAG 2.2
**Web Content Accessibility Guidelines 2.2**  
Tiêu chuẩn quốc tế về khả năng tiếp cận web cho người khuyết tật. Hệ thống nhắm đến chuẩn Level AA.

---

## 📊 Thống Kê

| Danh Mục | Số Thuật Ngữ |
|----------|-------------|
| Kỹ thuật / Công nghệ | 22+ |
| Nghiệp vụ / BA | 18+ |
| Hệ thống / Entity | 12+ |
| Bảo mật / Production | 10+ |
| Tổng | **~60 thuật ngữ** |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
