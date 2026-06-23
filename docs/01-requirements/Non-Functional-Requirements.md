# ⚙️ Non-Functional Requirements — Microlearning App

> **Mục đích:** Đặc tả yêu cầu phi chức năng cho hiệu năng, bảo mật, khả dụng, mở rộng, UX, bảo trì, tuân thủ và quan sát vận hành.  
> **Phiên bản:** 1.1 | Ngày cập nhật: 22/06/2026 | **Tác giả:** Business Analyst

---

## 📌 Phân Loại NFR

| Nhóm | Ký Hiệu | Nội Dung |
|---|---|---|
| Hiệu năng | `NFR-PERF` | Tốc độ phản hồi, tải trang, video/upload |
| Bảo mật | `NFR-SEC` | Auth, RBAC, CSRF, GraphQL, upload, secret |
| Khả dụng | `NFR-AVAIL` | Uptime, retry, backup, deploy |
| Khả năng mở rộng | `NFR-SCALE` | Scale backend, DB, media, cache |
| Khả năng sử dụng | `NFR-UX` | Responsive, accessibility, loading/error |
| Khả năng bảo trì | `NFR-MAINT` | Code quality, test, config, API docs |
| Tuân thủ | `NFR-COMP` | Privacy, copyright, retention, data rights |
| Quan sát vận hành | `NFR-OBS` | Logging, metrics, tracing, alert, incident |

---

## 🚀 Nhóm 1: Hiệu Năng (`NFR-PERF`)

| Mã | Yêu Cầu | Chỉ Số Cụ Thể | Ghi Chú |
|---|---|---|---|
| **NFR-PERF-01** | Thời gian phản hồi API | GraphQL query thông thường ≤ 500ms P95 | Đo tại server, không tính network |
| **NFR-PERF-02** | Thời gian tải trang | Catalog/course detail tải ≤ 2 giây trên 4G phổ biến | Lazy loading, code splitting |
| **NFR-PERF-03** | Thời gian bắt đầu video | Video bắt đầu phát ≤ 3 giây sau khi nhấn play | CDN; HLS/transcoding là P1 nếu dùng video lớn |
| **NFR-PERF-04** | Người dùng đồng thời | MVP chịu được 500 concurrent users | Load test trước UAT production |
| **NFR-PERF-05** | Upload video | File ≤ 500MB có timeout rõ và progress UI | Multipart/resumable upload là P1 |
| **NFR-PERF-06** | Database query | Query trọng yếu ≤ 100ms P95 trên dataset mục tiêu | Index theo `Database-Indexes-And-Queries.md` |
| **NFR-PERF-07** | Kích thước response | List response thông thường ≤ 1MB | Pagination bắt buộc, default limit 20 |

---

## 🔒 Nhóm 2: Bảo Mật (`NFR-SEC`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|---|---|---|---|
| **NFR-SEC-01** | Xác thực JWT | Access token ngắn hạn, refresh token 7 ngày, lưu refresh token hash server-side | Cookie HttpOnly là mode chính |
| **NFR-SEC-02** | Mã hóa mật khẩu | Hash bằng bcrypt/argon2 với cost cấu hình được | Không log plain password |
| **NFR-SEC-03** | RBAC & ownership | API kiểm tra role và owner/resource relationship | UI guard không thay thế server guard |
| **NFR-SEC-04** | Validate & sanitize input | Tất cả GraphQL/REST input được validate | Article HTML phải sanitize |
| **NFR-SEC-05** | Rate limiting | Public API 100 req/phút/IP; login/reset/upload limit riêng thấp hơn | Có thông báo `RATE_LIMITED` |
| **NFR-SEC-06** | HTTPS bắt buộc | Production dùng TLS 1.2+; HTTP redirect HTTPS | Không truyền token qua HTTP |
| **NFR-SEC-07** | CORS allowlist | Không dùng `*` ở production | Theo environment |
| **NFR-SEC-08** | Security headers | Helmet/CSP/X-Frame-Options/referrer policy | CSP cần test với storage/CDN |
| **NFR-SEC-09** | Không lộ nội bộ | Error production không trả stack trace/internal message | Có requestId để support |
| **NFR-SEC-10** | Audit trail | Admin/security action phải audit append-only | Audit write fail thì fail admin destructive action |
| **NFR-SEC-11** | CSRF protection | Nếu dùng cookie auth cho mutation, cần CSRF double-submit hoặc cơ chế tương đương | Bearer token chỉ dùng dev/test |
| **NFR-SEC-12** | GraphQL abuse protection | Giới hạn depth, complexity, max variables/payload; tắt introspection production | Theo API Contract |
| **NFR-SEC-13** | Upload security | MIME allowlist, extension check, magic bytes, size limit, server filename, optional malware scan | Không log raw file |

---

## 🟢 Nhóm 3: Khả Dụng (`NFR-AVAIL`)

| Mã | Yêu Cầu | Chỉ Số | Ghi Chú |
|---|---|---|---|
| **NFR-AVAIL-01** | Uptime hệ thống | MVP/Early production ≥ 99.5%/tháng | Có monitoring uptime |
| **NFR-AVAIL-02** | Graceful error | Frontend không trắng trang khi backend lỗi | Error boundary + fallback state |
| **NFR-AVAIL-03** | Retry có kiểm soát | Retry tối đa 3 lần cho network timeout an toàn | Không retry mutation không idempotent tùy tiện |
| **NFR-AVAIL-04** | Health check | `GET /health` kiểm tra app, DB và dependency tối thiểu | Không lộ secret |
| **NFR-AVAIL-05** | Backup database | Tối thiểu 7 daily + 4 weekly + 3 monthly cho production | MVP demo có thể thấp hơn nhưng phải biết RPO/RTO |
| **NFR-AVAIL-06** | Zero-downtime deploy | Rolling/blue-green hoặc equivalent | Có rollback plan |
| **NFR-AVAIL-07** | Restore drill | Production phải test restore tối thiểu mỗi quý | Có evidence và thời gian restore thực tế |

---

## 📈 Nhóm 4: Khả Năng Mở Rộng (`NFR-SCALE`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|---|---|---|---|
| **NFR-SCALE-01** | Backend stateless | Không lưu session memory bắt buộc; session state nằm ở token store/DB | Scale ngang dễ hơn |
| **NFR-SCALE-02** | DB index đúng query | Query list/search/progress/ticket/audit có index rõ | Không dựa vào collection scan |
| **NFR-SCALE-03** | File storage tách biệt | Ảnh/video không lưu trên server app | Dùng S3/Cloudinary/local mock dev |
| **NFR-SCALE-04** | CDN cho media | Media public/streaming qua CDN hoặc provider tương đương | Video lớn cần strategy riêng |
| **NFR-SCALE-05** | Pagination bắt buộc | Offset pagination cho MVP; cursor pagination có thể dùng cho feed lớn | Không trả unbounded list |
| **NFR-SCALE-06** | Module architecture | Code tách module auth/course/lesson/enrollment/message/ticket | Chuẩn bị tách service sau này |
| **NFR-SCALE-07** | Cache chiến lược | Cache catalog/course detail nếu có traffic cao, TTL rõ ràng | Invalidate khi publish/archive/update |

---

## 🎨 Nhóm 5: Khả Năng Sử Dụng (`NFR-UX`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|---|---|---|---|
| **NFR-UX-01** | Responsive design | Desktop/tablet/mobile từ 320px trở lên | Không vỡ layout/table/form |
| **NFR-UX-02** | Accessibility WCAG 2.2 AA | Contrast, keyboard, focus visible, ARIA, target size | Kiểm tra bằng a11y test |
| **NFR-UX-03** | Lỗi rõ bằng tiếng Việt | Validation hiển thị field cụ thể và cách sửa | Không hiển thị mã kỹ thuật đơn độc |
| **NFR-UX-04** | Loading/empty/error state | Không để màn hình trống hoặc layout shift lớn | Skeleton/empty illustration phù hợp |
| **NFR-UX-05** | Tiếng Việt là mặc định | Chuẩn bị i18n cho tiếng Anh sau | Không hardcode text rải rác |
| **NFR-UX-06** | Ghi nhớ phiên học | Tự refresh token và giữ vị trí học/video | Không dùng localStorage cho token |
| **NFR-UX-07** | Upload UX | Có progress, cancel/retry nếu được, cảnh báo rời trang khi upload video | Hiển thị file size/type rõ |

---

## 🔧 Nhóm 6: Khả Năng Bảo Trì (`NFR-MAINT`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|---|---|---|---|
| **NFR-MAINT-01** | Layer rõ ràng | Resolver/controller mỏng, service chứa nghiệp vụ, repository/model chứa truy cập DB | Không viết business logic trong UI |
| **NFR-MAINT-02** | Logging có cấu trúc | JSON log gồm timestamp, level, requestId, actorId khi có | Không log secret/token/raw file |
| **NFR-MAINT-03** | Config qua environment | DB URL, secret, provider key nằm ở env/secret manager | Có `.env.example` |
| **NFR-MAINT-04** | API docs | GraphQL schema/input/error được mô tả đủ | Đồng bộ với API Contract |
| **NFR-MAINT-05** | Error handling tập trung | App error code thống nhất GraphQL/REST | Không throw raw DB error ra client |
| **NFR-MAINT-06** | Test coverage | Core business logic ≥ 80%, overall backend/frontend target ≥ 70% | Progress/auth/rbac/payment/moderation ưu tiên |
| **NFR-MAINT-07** | Migration versioning | Database migration có version, status, rollback/backout plan | Không sửa migration đã chạy production |
| **NFR-MAINT-08** | Dependency hygiene | Package dependency được lock version và scan vulnerability trước release | Có process update định kỳ |

---

## ⚖️ Nhóm 7: Tuân Thủ Pháp Lý & Tiêu Chuẩn (`NFR-COMP`)

| Mã | Yêu Cầu | Chi Tiết | Tiêu Chuẩn/Ghi Chú |
|---|---|---|---|
| **NFR-COMP-01** | Bảo vệ dữ liệu cá nhân | Email, tên, progress, message, ticket được bảo vệ theo privacy policy | GDPR/NĐ 13 baseline nếu có user thật |
| **NFR-COMP-02** | Quyền export/delete/anonymize | Có quy trình xử lý request dữ liệu cá nhân | FR-089..094 |
| **NFR-COMP-03** | Bản quyền nội dung | Instructor cam kết có quyền upload nội dung | Có report/moderation |
| **NFR-COMP-04** | Token theo chuẩn | JWT tuân RFC 7519; OAuth 2.0 chỉ áp dụng nếu thêm social login/third-party auth | Không ghi OAuth nếu chưa triển khai |
| **NFR-COMP-05** | GraphQL design | Nullable/error/pagination theo contract | GraphQL Spec/GraphQL over HTTP |
| **NFR-COMP-06** | Mã hóa truyền tải | TLS 1.2+ hoặc 1.3 | Production bắt buộc |
| **NFR-COMP-07** | Data retention | Token, notification, upload, audit, ticket có retention rõ | Đồng bộ production readiness |
| **NFR-COMP-08** | Vendor disclosure | Nếu dùng storage/email/logging SaaS, phải liệt kê vendor và loại dữ liệu | Privacy notice |

---

## 📡 Nhóm 8: Quan Sát Vận Hành (`NFR-OBS`)

| Mã | Yêu Cầu | Chi Tiết | Ghi Chú |
|---|---|---|---|
| **NFR-OBS-01** | RequestId bắt buộc | Mọi request/error có requestId để trace | Trả trong error extension/REST error |
| **NFR-OBS-02** | Metrics trọng yếu | API latency, error rate, DB latency, upload fail, job fail, login fail | Có dashboard |
| **NFR-OBS-03** | Alert production | Alert khi error/latency/backup/job vượt ngưỡng | Có owner nhận alert |
| **NFR-OBS-04** | Audit và app log tách mục đích | Audit phục vụ truy vết nghiệp vụ; app log phục vụ debug | Không trộn secret |
| **NFR-OBS-05** | Incident severity | Có SEV-1..SEV-4 và response owner | Đồng bộ incident response |
| **NFR-OBS-06** | Postmortem | Sự cố nghiêm trọng cần ghi nguyên nhân, impact, action item | Không đổ lỗi cá nhân |

---

## 📊 Bảng Tổng Hợp NFR

| Nhóm | Số NFR | Mức Độ Ưu Tiên |
|---|---:|---|
| Hiệu năng | 7 | Cao |
| Bảo mật | 13 | Rất cao |
| Khả dụng | 7 | Cao |
| Scalability | 7 | Trung bình - cao |
| Khả năng dùng | 7 | Cao |
| Bảo trì | 8 | Cao |
| Tuân thủ | 8 | Rất cao nếu có user thật |
| Quan sát vận hành | 6 | Cao cho production |
| **Tổng** | **63 NFR** | |

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 22/06/2026*
