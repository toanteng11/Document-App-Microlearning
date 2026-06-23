# 11.6 Monitoring, Logging & Runbook

> **Mục đích:** Thiết kế hệ thống quan sát production cho Microlearning App, gồm log, metric, trace, dashboard, alert và runbook xử lý sự cố.

---

## 1. Observability Objectives

| Mục tiêu | Ý nghĩa |
|---|---|
| Phát hiện lỗi sớm | Alert khi API lỗi, latency cao, upload fail, job fail |
| Điều tra nhanh | Log có `requestId`, `userId` dạng an toàn, operation name, duration |
| Chứng minh SLO | Dashboard latency/error/availability có dữ liệu lịch sử |
| Hỗ trợ incident | Có severity, owner, runbook và postmortem |
| Kiểm soát chi phí | Theo dõi compute, DB, storage, CDN bandwidth, log volume |

---

## 2. Logging Standard

| Field | Bắt buộc | Ghi chú |
|---|---|---|
| `timestamp` | Có | ISO-8601 |
| `level` | Có | `debug`, `info`, `warn`, `error` |
| `environment` | Có | dev/staging/production |
| `service` | Có | frontend, backend-api, worker |
| `requestId` | Có với request | Sinh ở edge/backend và truyền qua log |
| `operationName` | Có với GraphQL | Ví dụ `Login`, `CourseDetail`, `EnrollCourse` |
| `route` | Có với REST | Ví dụ `/api/upload/video` |
| `statusCode` | Có | HTTP status hoặc app result |
| `durationMs` | Có | Thời gian xử lý |
| `userId` | Có nếu auth | Không log email/token |
| `role` | Có nếu auth | learner/instructor/admin |
| `errorCode` | Có khi lỗi | Theo API contract |

Không log password, access token, refresh token, reset token, cookie, storage secret, full database connection string hoặc nội dung message riêng tư.

---

## 3. Metrics Catalogue

| Nhóm | Metric | Alert gợi ý |
|---|---|---|
| API | RPS, p50/p95/p99 latency, error rate | p95 vượt SLO 10 phút |
| GraphQL | Operation latency, operation error count, complexity reject count | Operation quan trọng lỗi tăng bất thường |
| Auth | Login failure rate, refresh failure, reset password request | Spike login fail hoặc reset abuse |
| Upload | Upload success/fail, size, duration, storage error | Upload fail rate > 5% trong 10 phút |
| Database | CPU, memory, connection, query latency, slow query | Connection > 80% hoặc slow query tăng |
| Worker/job | Job success/fail, duration, lag | Job critical fail liên tiếp |
| Frontend | JS error, route load error, API error surfaced | Error spike theo release |
| Business | Enrollment count, lesson completion event, ticket created | Dùng dashboard product, không alert kỹ thuật mặc định |
| Cost | Storage growth, bandwidth, compute usage | Vượt budget threshold |

---

## 4. Tracing

| Trace span | Khi nào cần |
|---|---|
| HTTP request span | Mọi request API/upload |
| GraphQL resolver span | Resolver chậm hoặc gọi nhiều DB query |
| Database query span | Query quan trọng, dashboard/admin stats |
| Object storage span | Upload/download/signed URL |
| Email provider span | Reset password/notification |
| Worker job span | Cleanup/notification/retention jobs |

MVP có thể bắt đầu bằng structured logs + metrics. Khi API phức tạp hoặc cần điều tra latency, thêm OpenTelemetry tracing.

---

## 5. Dashboard Bắt Buộc

| Dashboard | Nội dung |
|---|---|
| API Health | Uptime, RPS, latency p95, error rate, top failing operations |
| GraphQL Operations | Operation latency/error theo operation name |
| Upload Health | Upload count, fail rate, storage error, average file size |
| Database Health | CPU, memory, connection, disk, slow query |
| Worker Jobs | Job success/fail, duration, next run, backlog |
| Frontend Health | JS errors, route errors, API errors visible to user |
| Security Signals | Login fail spike, rate limit reject, auth/authorization error |
| Cost & Capacity | Compute, DB, storage, CDN bandwidth, log volume |

---

## 6. Alert Severity

| Severity | Định nghĩa | Ví dụ | Phản ứng |
|---|---|---|---|
| SEV1 | Người dùng không dùng được hệ thống hoặc mất dữ liệu | API down, DB unavailable, data corruption | On-call xử lý ngay, update stakeholder |
| SEV2 | Chức năng chính lỗi đáng kể | Login/enroll/learning/upload lỗi diện rộng | Xử lý trong giờ hoặc ngay nếu public |
| SEV3 | Lỗi hạn chế, có workaround | Một admin report lỗi, job non-critical fail | Tạo ticket, xử lý theo sprint/hotfix |
| SEV4 | Cảnh báo thấp | Cost tăng nhẹ, warning log tăng | Theo dõi và tối ưu |

---

## 7. Alert Rules Baseline

| Alert | Điều kiện gợi ý | Severity |
|---|---|---|
| API down | Health check fail 3 lần liên tiếp | SEV1 |
| API error rate high | 5xx > 2% trong 10 phút | SEV2 |
| API latency high | p95 > SLO trong 10 phút | SEV2 |
| Database unavailable | Backend không connect DB | SEV1 |
| Database connection high | Connection > 80% trong 15 phút | SEV2 |
| Upload fail high | Upload fail > 5% trong 10 phút | SEV2 |
| Auth abuse | Login fail spike/rate limit reject tăng mạnh | SEV2/SEV3 |
| Job critical fail | Cleanup/security/retention job fail 3 lần | SEV2 |
| Backup fail | Backup job/snapshot fail | SEV2 |
| Cost spike | Usage vượt budget threshold | SEV3 |

Ngưỡng chính xác cần hiệu chỉnh sau khi có traffic thật.

---

## 8. Incident Runbook Chung

| Bước | Hành động |
|---|---|
| 1 | Xác nhận alert thật hay false positive |
| 2 | Xác định severity, impacted users và thời điểm bắt đầu |
| 3 | Gán incident owner và kênh liên lạc |
| 4 | Kiểm tra dashboard API/DB/upload/frontend/job |
| 5 | Xem log theo `requestId`, operation, release version |
| 6 | Khoanh vùng nguyên nhân: deploy mới, database, storage, provider, traffic spike |
| 7 | Mitigation: rollback, scale, disable feature flag, restore service, rate limit |
| 8 | Smoke test sau mitigation |
| 9 | Theo dõi 30-60 phút hoặc theo severity |
| 10 | Viết postmortem và action item |

---

## 9. Runbook Theo Sự Cố

### 9.1. API 5xx Tăng Cao

| Bước | Kiểm tra |
|---|---|
| 1 | Xem top operation lỗi trong GraphQL dashboard |
| 2 | So sánh với release gần nhất |
| 3 | Kiểm tra DB connection/slow query |
| 4 | Kiểm tra log error code và stack trace nội bộ |
| 5 | Nếu do release mới, rollback backend |
| 6 | Nếu do traffic, scale backend/rate limit |

### 9.2. Upload Fail

| Bước | Kiểm tra |
|---|---|
| 1 | Xem storage provider status và error code |
| 2 | Kiểm tra upload size/type bị reject có hợp lệ không |
| 3 | Kiểm tra storage credential/permission |
| 4 | Kiểm tra bucket quota/bandwidth |
| 5 | Rollback nếu lỗi do release upload mới |

### 9.3. Database Latency Cao

| Bước | Kiểm tra |
|---|---|
| 1 | Xem slow query và top collection |
| 2 | Kiểm tra index thiếu hoặc query không dùng index |
| 3 | Kiểm tra connection pool và instance count backend |
| 4 | Tạm giảm traffic/feature gây tải nếu cần |
| 5 | Tạo hotfix index/query sau khi dry-run |

### 9.4. Login/Auth Lỗi Diện Rộng

| Bước | Kiểm tra |
|---|---|
| 1 | Kiểm tra JWT/refresh secret có rotate sai không |
| 2 | Kiểm tra cookie domain, `Secure`, `SameSite`, CORS, CSRF |
| 3 | Kiểm tra frontend gọi đúng API URL |
| 4 | Kiểm tra rate limit có chặn nhầm không |
| 5 | Rollback config/release nếu lỗi sau deploy |

---

## 10. Postmortem Template

| Mục | Nội dung |
|---|---|
| Incident ID | `INC-yyyyMMdd-nnn` |
| Severity | SEV1/SEV2/SEV3/SEV4 |
| Thời gian bắt đầu/kết thúc | UTC + local time |
| Ảnh hưởng | Số user/chức năng bị ảnh hưởng |
| Nguyên nhân gốc | Root cause |
| Timeline | Alert, phát hiện, mitigation, khôi phục |
| Điều đã làm tốt | Điểm hiệu quả |
| Điều cần cải thiện | Gap về code, test, monitoring, process |
| Action items | Owner, due date, priority |

---

## 11. Kết Luận

Monitoring và logging phải được triển khai trước khi production mở cho người dùng thật. Mục tiêu không chỉ là biết hệ thống đang lỗi, mà còn biết lỗi ở đâu, ảnh hưởng ai, có rollback hay mitigation nào và bằng chứng nào chứng minh hệ thống đã phục hồi.
