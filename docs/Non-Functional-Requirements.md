# ⚙️ Non-Functional Requirements — Microlearning App

> **Mục đích:** Đặc tả các yêu cầu phi chức năng — hiệu năng, bảo mật, khả dụng, khả năng mở rộng và các tiêu chuẩn kỹ thuật.  
> **Phiên bản:** 1.0 | Ngày: 09/05/2026 | **Tác giả:** Business Analyst

---

## 📌 Phân Loại NFR

| Nhóm | Ký Hiệu | Nội Dung |
|------|---------|---------|
| Hiệu năng | `NFR-PERF` | Tốc độ phản hồi, thông lượng |
| Bảo mật | `NFR-SEC` | Xác thực, phân quyền, mã hóa |
| Khả dụng | `NFR-AVAIL` | Uptime, xử lý lỗi |
| Khả năng mở rộng | `NFR-SCALE` | Scale theo tải, kiến trúc |
| Khả năng sử dụng | `NFR-UX` | Giao diện, trải nghiệm |
| Khả năng bảo trì | `NFR-MAINT` | Code quality, tài liệu |
| Tuân thủ | `NFR-COMP` | Pháp lý, tiêu chuẩn |

---

## 🚀 Nhóm 1: Hiệu Năng (`NFR-PERF`)

| Mã | Yêu Cầu | Chỉ Số Cụ Thể | Ghi Chú |
|----|---------|--------------|---------|
| **NFR-PERF-01** | Thời gian phản hồi API | GraphQL query thông thường ≤ **500ms** (P95) | Đo tại server, không tính network |
| **NFR-PERF-02** | Thời gian tải trang | Trang chủ, trang danh sách khóa học tải ≤ **2 giây** trên kết nối 4G | Sử dụng lazy loading, code splitting |
| **NFR-PERF-03** | Thời gian phát video | Video bắt đầu phát trong ≤ **3 giây** sau khi nhấn play | CDN + HLS streaming |
| **NFR-PERF-04** | Thông lượng đồng thời | Hệ thống xử lý được **500 concurrent users** trong giai đoạn MVP | Node.js non-blocking I/O |
| **NFR-PERF-05** | Tốc độ upload video | Upload file ≤ 500MB trong ≤ **5 phút** với kết nối 10Mbps | Multipart upload lên Cloud Storage |
| **NFR-PERF-06** | Database query | Các query thường dùng ≤ **100ms** nhờ đánh index đúng | Compound index theo Collection Schema |
| **NFR-PERF-07** | Kích thước response | GraphQL response tối đa **1MB** — pagination bắt buộc cho danh sách | Default page size: 20 item |

---

## 🔒 Nhóm 2: Bảo Mật (`NFR-SEC`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|----|---------|---------|---------|
| **NFR-SEC-01** | Xác thực JWT | Access Token hết hạn sau **1 giờ**. Refresh Token hết hạn sau **7 ngày**. Ký bằng RS256. | Token được lưu trong HttpOnly cookie |
| **NFR-SEC-02** | Mã hóa mật khẩu | Mật khẩu phải hash bằng **bcrypt** với salt rounds ≥ 12 trước khi lưu vào DB. | Không bao giờ log plain text password |
| **NFR-SEC-03** | Phân quyền RBAC | Mọi API đều kiểm tra JWT và role trước khi xử lý. Sai role → trả HTTP 403. | Middleware xác thực tập trung |
| **NFR-SEC-04** | Bảo vệ khỏi Injection | Tất cả input phải được validate và sanitize. Dùng thư viện `validator.js` + mongoose schema validation. | Không dùng raw string query |
| **NFR-SEC-05** | Rate Limiting | Giới hạn **100 request/phút/IP** cho public API. Giới hạn **10 lần thử đăng nhập/phút** để chống brute force. | Dùng `express-rate-limit` |
| **NFR-SEC-06** | HTTPS bắt buộc | Tất cả traffic phải qua **HTTPS (TLS 1.2+)**. HTTP redirect về HTTPS. | SSL certificate qua Let's Encrypt |
| **NFR-SEC-07** | CORS | Chỉ cho phép các origin trong whitelist. Không dùng `*` trên production. | Config theo môi trường |
| **NFR-SEC-08** | Bảo mật headers | Cấu hình **Helmet.js**: X-Frame-Options, X-XSS-Protection, Content-Security-Policy. | Áp dụng cho mọi response |
| **NFR-SEC-09** | Không lộ thông tin nhạy cảm | API error response không trả stack trace, SQL error, hay internal message trên production. | Log chi tiết lưu phía server |
| **NFR-SEC-10** | Audit trail | Mọi hành động quan trọng của Admin đều được ghi `audit_log` với IP, timestamp, actor. | Không thể sửa/xóa audit log |

---

## 🟢 Nhóm 3: Khả Dụng (`NFR-AVAIL`)

| Mã | Yêu Cầu | Chỉ Số | Ghi Chú |
|----|---------|--------|---------|
| **NFR-AVAIL-01** | Uptime hệ thống | **99.5% uptime/tháng** — tương đương ≤ 3.6 giờ downtime/tháng | Monitored bằng UptimeRobot |
| **NFR-AVAIL-02** | Xử lý lỗi graceful | Khi backend lỗi, frontend hiển thị thông báo rõ ràng thay vì trang trắng. | Error boundary trong React |
| **NFR-AVAIL-03** | Tự động retry | Client tự retry tối đa 3 lần khi network timeout trước khi báo lỗi cho user. | Exponential backoff |
| **NFR-AVAIL-04** | Health check endpoint | API `GET /health` trả về trạng thái server và kết nối DB. | Dùng cho load balancer |
| **NFR-AVAIL-05** | Backup database | Backup MongoDB tự động **hàng ngày**, lưu trữ trong **7 ngày**. | MongoDB Atlas automated backup |
| **NFR-AVAIL-06** | Zero-downtime deploy | Deploy phiên bản mới không gây gián đoạn dịch vụ. | Rolling update / Blue-green |

---

## 📈 Nhóm 4: Khả Năng Mở Rộng (`NFR-SCALE`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|----|---------|---------|---------|
| **NFR-SCALE-01** | Kiến trúc stateless | Backend không lưu session state trên server — dùng JWT để xác thực. Dễ scale ngang. | Chuẩn bị cho load balancer |
| **NFR-SCALE-02** | Thiết kế DB có thể scale | MongoDB schema-flexible, dùng index đúng cách. Chuẩn bị sharding khi cần. | Tránh $lookup phức tạp |
| **NFR-SCALE-03** | Lưu trữ file tách biệt | Video, ảnh lưu trên **Cloud Storage** (Cloudinary/AWS S3), không lưu trên server. | Server chỉ lưu URL |
| **NFR-SCALE-04** | CDN cho media | Video phục vụ qua **CDN** để giảm tải server và tăng tốc độ toàn cầu. | Cloudinary có CDN tích hợp |
| **NFR-SCALE-05** | Phân trang bắt buộc | Tất cả API trả danh sách phải hỗ trợ **cursor-based pagination** hoặc **offset pagination**. | Tránh trả toàn bộ dữ liệu |
| **NFR-SCALE-06** | Kiến trúc module | Code tổ chức theo module độc lập (auth, course, lesson...) để dễ tách thành microservice sau. | Hiện tại là monolith |
| **NFR-SCALE-07** | Caching chiến lược | Cache các query phổ biến (danh sách khóa học, chi tiết course) với TTL = 5 phút. | Redis hoặc in-memory cache |

---

## 🎨 Nhóm 5: Khả Năng Sử Dụng (`NFR-UX`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|----|---------|---------|---------|
| **NFR-UX-01** | Responsive Design | Giao diện hiển thị tốt trên mọi thiết bị: Desktop (≥1280px), Tablet (768px-1279px), Mobile (320px-767px). | CSS Grid + Flexbox |
| **NFR-UX-02** | Accessibility WCAG 2.1 AA | Đảm bảo: contrast ratio ≥ 4.5:1, alt text cho ảnh, điều hướng bằng bàn phím, ARIA labels. | Tuân thủ WCAG 2.1 Level AA |
| **NFR-UX-03** | Thông báo lỗi rõ ràng | Mọi lỗi validation phải hiển thị thông báo cụ thể bằng tiếng Việt, chỉ rõ trường nào sai. | Không dùng mã lỗi kỹ thuật |
| **NFR-UX-04** | Loading state | Hiển thị skeleton loader hoặc spinner khi dữ liệu đang tải. Không để trang trống. | Tránh Cumulative Layout Shift |
| **NFR-UX-05** | Đa ngôn ngữ | Giao diện hỗ trợ **Tiếng Việt** là ngôn ngữ chính. Chuẩn bị i18n cho Tiếng Anh sau. | i18n framework |
| **NFR-UX-06** | Ghi nhớ phiên học | Sau khi đăng nhập, giữ nguyên phiên làm việc cho đến khi logout hoặc token hết hạn. | Refresh token tự động |

---

## 🔧 Nhóm 6: Khả Năng Bảo Trì (`NFR-MAINT`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|----|---------|---------|---------|
| **NFR-MAINT-01** | Cấu trúc code rõ ràng | Code tổ chức theo layer: Controller → Service → Repository. Không viết business logic trong Controller. | MVC / Clean Architecture |
| **NFR-MAINT-02** | Logging có cấu trúc | Log theo level: `error`, `warn`, `info`, `debug`. Log gồm: timestamp, level, message, context. | Dùng Winston hoặc Pino |
| **NFR-MAINT-03** | Biến môi trường | Tất cả config (DB URL, secret key, API key) lưu trong `.env`, không hard-code trong source code. | `.env.example` làm template |
| **NFR-MAINT-04** | Tài liệu API | Mọi GraphQL schema phải có comment mô tả. REST endpoint có JSDoc. | Schema-first design |
| **NFR-MAINT-05** | Xử lý lỗi tập trung | Dùng global error handler thống nhất, không xử lý lỗi rải rác trong từng route. | Express error middleware |
| **NFR-MAINT-06** | Kiểm thử tự động | Unit test cho business logic quan trọng (tính progress, validate business rules). Coverage ≥ 60%. | Jest framework |

---

## ⚖️ Nhóm 7: Tuân Thủ Pháp Lý & Tiêu Chuẩn (`NFR-COMP`)

| Mã | Yêu Cầu | Chi Tiết | Tiêu Chuẩn |
|----|---------|---------|-----------|
| **NFR-COMP-01** | Bảo vệ dữ liệu cá nhân | Dữ liệu người dùng (email, tên, tiến độ học) được bảo vệ. Không chia sẻ với bên thứ 3 khi chưa có consent. | GDPR / NĐ 13/2023/NĐ-CP |
| **NFR-COMP-02** | Quyền xóa dữ liệu | Người dùng có quyền yêu cầu xóa dữ liệu cá nhân (right to be forgotten). | GDPR Article 17 |
| **NFR-COMP-03** | Bản quyền nội dung | Hệ thống không cho phép copy nội dung khóa học. Instructor cam kết sở hữu nội dung upload. | Copyright / DMCA |
| **NFR-COMP-04** | Xác thực API chuẩn | Dùng **JWT + OAuth 2.0** cho xác thực. Token format tuân theo RFC 7519. | RFC 7519 |
| **NFR-COMP-05** | API Design | GraphQL schema tuân theo **GraphQL Best Practices**: nullable fields, error handling, pagination. | GraphQL Spec |
| **NFR-COMP-06** | Mã hóa dữ liệu truyền tải | Tất cả dữ liệu truyền giữa client và server được mã hóa qua **TLS 1.2+**. | TLS 1.2 / 1.3 |

---

## 📊 Bảng Tổng Hợp NFR

| Nhóm | Số NFR | Mức Độ Ưu Tiên |
|------|--------|---------------|
| 🚀 Hiệu năng | 7 | Cao — ảnh hưởng trực tiếp trải nghiệm |
| 🔒 Bảo mật | 10 | **Rất cao** — rủi ro pháp lý nếu thiếu |
| 🟢 Khả dụng | 6 | Cao — downtime = mất người dùng |
| 📈 Scalability | 7 | Trung bình — cần thiết kế đúng từ đầu |
| 🎨 Khả năng dùng | 6 | Cao — quyết định retention |
| 🔧 Bảo trì | 6 | Trung bình — ảnh hưởng team kỹ thuật |
| ⚖️ Tuân thủ | 6 | **Rất cao** — rủi ro pháp lý |
| **Tổng** | **48 NFR** | |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)***  
*Phiên bản: 1.0 | Ngày: 09/05/2026*
