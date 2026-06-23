# Production NFR & SLO

> **Mục đích:** Chuyển NFR từ mức mô tả chung sang chỉ số production có thể đo được.  
> **Phạm vi:** Web app, GraphQL API, upload REST, database, storage, notification.
> **Evidence:** Kết quả đo trước release cần được ghi trong `Production-Evidence-Checklist.md`.

---

## 1. Service Level Objectives

| Mã | SLO | Target production | Cách đo |
|---|---|---:|---|
| `SLO-AVAIL-001` | Uptime web/API | 99.5% MVP production, 99.9% khi scale | Synthetic check + uptime monitor |
| `SLO-LAT-001` | GraphQL query p95 | <= 500ms với query phổ biến | APM latency p95 |
| `SLO-LAT-002` | GraphQL mutation p95 | <= 800ms không tính upload lớn | APM latency p95 |
| `SLO-LAT-003` | Search course p95 | <= 700ms với pagination | API metric |
| `SLO-ERR-001` | 5xx error rate | < 1% rolling 30 phút | API logs/metrics |
| `SLO-UP-001` | Avatar/thumbnail upload success | >= 98% | Upload metric |
| `SLO-UP-002` | Video upload success | >= 95% | Upload metric |
| `SLO-NOTIF-001` | Notification creation | 99% trong 60 giây sau event | Job/DB metric |
| `SLO-BACKUP-001` | RPO | <= 24 giờ MVP, <= 1 giờ khi thương mại | Backup timestamp |
| `SLO-RECOVERY-001` | RTO | <= 4 giờ MVP, <= 1 giờ khi thương mại | Restore drill |

---

## 2. Performance Requirements

| Mã | Yêu cầu | Target |
|---|---|---|
| `NFR-PERF-001` | Course list phải phân trang | `limit` max 100 |
| `NFR-PERF-002` | Tất cả list query có index phù hợp | Không full scan ở dữ liệu lớn |
| `NFR-PERF-003` | Resolver tránh N+1 | Dùng DataLoader/batching |
| `NFR-PERF-004` | Video upload không khóa request nhỏ khác | Upload route tách middleware/timeout |
| `NFR-PERF-005` | Dashboard admin không query toàn bộ raw data | Dùng aggregate/index/materialized stats nếu cần |
| `NFR-PERF-006` | Search course có debounce ở UI | Không gọi API mỗi ký tự không kiểm soát |

---

## 3. Scalability Targets

| Giai đoạn | Users | Courses | Enrollments | Ghi chú |
|---|---:|---:|---:|---|
| MVP demo | 100-500 | 50 | 1,000 | Local/staging |
| Early production | 5,000 | 500 | 25,000 | Cần monitoring thật |
| Growth | 50,000+ | 5,000+ | 500,000+ | Cần cache, queue, CDN, DB tuning |

---

## 4. Reliability Requirements

| Mã | Yêu cầu | Acceptance Criteria |
|---|---|---|
| `NFR-REL-001` | API có requestId/correlationId | Mọi response lỗi có requestId |
| `NFR-REL-002` | Mutation quan trọng idempotent hoặc chống double-submit | Double click enroll không tạo trùng |
| `NFR-REL-003` | Job notification retry được | Retry có giới hạn và dead-letter policy |
| `NFR-REL-004` | Upload fail không lưu record nửa chừng | DB không trỏ tới file hỏng |
| `NFR-REL-005` | Deploy mới có rollback path | Có thể rollback trong <= 30 phút |

---

## 5. Accessibility & UX Quality

| Mã | Yêu cầu | Target |
|---|---|---|
| `NFR-A11Y-001` | Tuân thủ WCAG 2.2 AA | Tất cả screen production |
| `NFR-A11Y-002` | Keyboard navigation | Không trap focus ngoài modal |
| `NFR-A11Y-003` | Contrast | Text/body/control đạt AA |
| `NFR-A11Y-004` | Error identification | Field lỗi có text rõ, không chỉ đổi màu |
| `NFR-A11Y-005` | Touch target | Button/link chính đủ dễ nhấn trên mobile |

---

## 6. Capacity Test Scenarios

| Scenario | Load | Pass criteria |
|---|---|---|
| Browse course catalog | 100 concurrent users | p95 <= 700ms, error < 1% |
| Login burst | 50 login/minute | Không timeout, rate limit hoạt động |
| Learning progress update | 200 learners xem video, update mỗi 10 giây | DB ổn định, không mất progress |
| Admin dashboard | 10 admin filter data | Không full scan kéo dài |
| Video upload | 10 uploads đồng thời 500MB | Không ảnh hưởng query nhỏ |

---

## 7. Production Go/No-Go

| Điều kiện | Go khi |
|---|---|
| SLO dashboard | Có dashboard theo dõi các chỉ số trên |
| Load test | Pass scenario MVP/early production |
| Backup restore | Restore drill thành công |
| Error budget | Không còn spike 5xx trong test |
| Accessibility | Không còn lỗi WCAG critical |
| Security | Không còn P0/P1 security issue |
| Evidence pack | Có test report, scan report, dashboard/log screenshot và restore evidence |
