# Observability & Incident Response

> **Mục đích:** Định nghĩa yêu cầu log, metric, tracing, alert và quy trình phản ứng sự cố cho production.  
> **Phạm vi:** Frontend, API, database, upload, notification, admin actions.
> **Evidence:** Trước Go production cần lưu dashboard, log trace và alert test trong `Production-Evidence-Checklist.md`.

---

## 1. Observability Signals

| Signal | Bắt buộc thu thập | Ví dụ |
|---|---|---|
| Logs | Request, error, auth failure, admin action, upload failure | `requestId`, `userId`, `operationName` |
| Metrics | Latency, throughput, error rate, DB query time, queue retry | p95/p99, 5xx rate |
| Traces | GraphQL resolver/service/DB calls | detect N+1, slow resolver |
| Audit | Security/business actions bất biến | role change, lock user, archive course |
| Frontend telemetry | JS error, route load, GraphQL error | screen, browser, user role |

---

## 2. Logging Requirements

| Mã | Yêu cầu |
|---|---|
| `OBS-LOG-001` | Mọi request có `requestId` duy nhất |
| `OBS-LOG-002` | GraphQL log có `operationName`, actor role, duration, status |
| `OBS-LOG-003` | Error log có stack trace nội bộ nhưng không trả stack trace cho client |
| `OBS-LOG-004` | Auth failure log không chứa password hoặc raw token |
| `OBS-LOG-005` | Upload log có endpoint, file type, size, result, reason fail |
| `OBS-LOG-006` | Audit log tách khỏi application log và không sửa/xóa qua UI |

---

## 3. Metrics & Dashboards

| Dashboard | Metrics chính |
|---|---|
| API Health | RPS, p95/p99 latency, 4xx/5xx rate, top slow operations |
| GraphQL | depth/cost rejected, resolver duration, N+1 suspicion |
| Auth | login success/fail, locked account attempts, refresh failures |
| Learning | enroll success, mark complete, video position update failures |
| Upload | upload success rate, average size, timeout/failure reasons |
| Support | open tickets, in_progress tickets, resolved time |
| Infra | CPU, memory, DB connection, disk/storage usage |

---

## 4. Alert Rules

| Alert | Severity | Trigger |
|---|---|---|
| API 5xx spike | SEV-2 | 5xx > 3% trong 10 phút |
| API unavailable | SEV-1 | Health check fail 3 lần liên tiếp |
| Login failure spike | SEV-2 | Login fail tăng bất thường |
| DB latency high | SEV-2 | DB p95 > 500ms trong 15 phút |
| Upload failure spike | SEV-3 | Upload fail > 10% trong 30 phút |
| Backup missing | SEV-1 | Không có backup mới trong RPO |
| Audit write failure | SEV-1 | Admin action không ghi được audit |
| Storage near full/quota | SEV-2 | Dung lượng/quota > 80% |

---

## 5. Incident Severity

| Severity | Định nghĩa | Response target |
|---|---|---|
| SEV-1 | Mất dịch vụ, mất dữ liệu, audit/security critical | Acknowledge <= 15 phút |
| SEV-2 | Chức năng chính lỗi diện rộng, performance nặng | Acknowledge <= 30 phút |
| SEV-3 | Lỗi một module hoặc nhóm user nhỏ | Acknowledge <= 4 giờ |
| SEV-4 | Bug nhỏ, không ảnh hưởng nghiệp vụ chính | Theo sprint |

---

## 6. Incident Workflow

1. Detect: alert, report user hoặc monitoring phát hiện.
2. Triage: xác định severity, phạm vi, module, actor bị ảnh hưởng.
3. Mitigate: rollback, disable feature flag, scale, block abusive traffic.
4. Communicate: cập nhật stakeholder theo severity.
5. Resolve: fix root cause, verify SLO ổn định.
6. Postmortem: viết RCA cho SEV-1/SEV-2 trong 48 giờ.

---

## 7. Runbook Tối Thiểu

| Sự cố | Runbook |
|---|---|
| API down | Kiểm tra health, logs, deploy gần nhất, rollback nếu cần |
| DB chậm | Kiểm tra slow query, index, connection pool, traffic spike |
| Upload lỗi | Kiểm tra storage provider, file size/type, timeout, quota |
| User không login được | Kiểm tra auth logs, token/cookie, account status |
| Course không publish | Kiểm tra BR course/lesson, resolver error, audit |
| Không ghi audit | Tạm dừng admin destructive actions nếu audit writer lỗi |
| Backup fail | Chạy backup thủ công, kiểm tra quyền/quota, mở SEV-1 nếu vượt RPO |

---

## 8. Postmortem Template

| Mục | Nội dung |
|---|---|
| Incident ID | `INC-YYYYMMDD-XX` |
| Severity | SEV-1/2/3/4 |
| Timeline | Detect, acknowledge, mitigate, resolve |
| Impact | Users/modules/data affected |
| Root cause | Technical/business/process cause |
| What went well | Điểm tốt |
| What went wrong | Điểm cần sửa |
| Action items | Owner + deadline |
