# 11.3 Database Deployment

> **Mục đích:** Quy định cách triển khai MongoDB cho Microlearning App trên các môi trường dev, staging và production, bảo đảm dữ liệu an toàn, có thể backup/restore và không làm vỡ schema khi release.

---

## 1. Database Deployment Strategy

| Environment | Chiến lược |
|---|---|
| Local | MongoDB local/container, seed script có thể reset |
| Dev | Database riêng, seed demo, có thể reset sau khi thông báo team |
| Staging | Database riêng, production-like config, data giả hoặc ẩn danh |
| Production | Managed MongoDB cluster, backup tự động, access hạn chế |
| Restore sandbox | Database cô lập dùng để test restore backup |

---

## 2. Managed MongoDB Baseline

| Hạng mục | Production baseline |
|---|---|
| Provider | MongoDB Atlas hoặc managed MongoDB tương đương |
| Topology | Replica set, multi-AZ nếu provider hỗ trợ |
| Backup | Continuous backup/PITR nếu có, tối thiểu daily snapshot |
| TLS | Bắt buộc |
| Network access | IP allowlist/private endpoint nếu có |
| Authentication | User riêng theo app/environment, không dùng root/admin user |
| Monitoring | CPU, memory, disk, connection, operation latency, slow query |
| Version | Chốt version MongoDB trước release, upgrade có plan riêng |

---

## 3. Database Naming Convention

| Environment | Database name mẫu | Ghi chú |
|---|---|---|
| Local | `microlearning_local` | Có thể reset |
| Dev | `microlearning_dev` | Seed demo |
| Staging | `microlearning_staging` | Production-like |
| Production | `microlearning_prod` | Không reset bằng seed |
| Restore sandbox | `microlearning_restore_yyyyMMdd` | Tạm thời, cô lập |

Connection string phải nằm trong secret store hoặc environment secret, không commit vào repo.

---

## 4. Index Deployment

| Rule ID | Quy tắc |
|---|---|
| DB-IDX-001 | Mọi index production phải được khai báo trong tài liệu `Database-Indexes-And-Queries.md` và model implementation. |
| DB-IDX-002 | Không tạo index nặng trực tiếp trong peak traffic nếu collection lớn. |
| DB-IDX-003 | Index mới phải được chạy/dry-run ở staging trước production. |
| DB-IDX-004 | Không bật `autoIndex` ở production nếu dùng Mongoose; index phải quản lý qua migration/index script có kiểm soát. |
| DB-IDX-005 | Query chính phải có explain plan hoặc evidence performance trước release production lớn. |

---

## 5. Migration & Schema Change Deployment

| Loại thay đổi | Chiến lược |
|---|---|
| Thêm field optional | Backward-compatible, deploy app trước hoặc cùng migration |
| Thêm field required | Thêm optional trước, backfill, sau đó enforce validation |
| Đổi enum | Hỗ trợ cả giá trị cũ/mới trong giai đoạn chuyển tiếp |
| Xóa field | Ngừng dùng trong app, migration cleanup sau, giữ rollback window |
| Đổi index | Tạo index mới trước, chuyển query, xóa index cũ sau khi ổn định |
| Đổi quan hệ dữ liệu | Cần migration plan, dry-run staging, backup trước production |

---

## 6. Deployment Order Khi Có Database Change

```mermaid
flowchart TD
    A["Review schema/index change"] --> B["Write migration/index script"]
    B --> C["Run tests with migrated fixture"]
    C --> D["Dry-run on staging"]
    D --> E["Backup production / verify latest snapshot"]
    E --> F["Run forward-compatible migration"]
    F --> G["Deploy backend"]
    G --> H["Deploy frontend if needed"]
    H --> I["Smoke test critical flows"]
    I --> J["Monitor slow query/error"]
```

Với thay đổi không backward-compatible, phải tách thành nhiều release nhỏ.

---

## 7. Backup Policy

| Hạng mục | Baseline |
|---|---|
| RPO MVP production | Tối đa 24 giờ |
| RTO MVP production | Tối đa 4 giờ cho sự cố nghiêm trọng |
| Snapshot | Daily snapshot, retention tối thiểu 7-30 ngày tùy chi phí |
| PITR | Nên bật nếu hệ thống public và provider hỗ trợ |
| Restore drill | Ít nhất mỗi quý hoặc trước production launch |
| Backup encryption | Bắt buộc at rest và in transit |
| Backup access | Chỉ DevOps/DBA được phân quyền |

---

## 8. Restore Procedure

| Bước | Hành động |
|---|---|
| 1 | Xác định incident, thời điểm cần restore và phạm vi dữ liệu ảnh hưởng |
| 2 | Freeze write hoặc bật maintenance mode nếu cần |
| 3 | Chọn snapshot/PITR point phù hợp |
| 4 | Restore vào sandbox để kiểm tra trước |
| 5 | Validate data integrity bằng smoke query và app smoke test |
| 6 | Xin approval production restore nếu restore đè/redirect |
| 7 | Thực hiện restore hoặc switch connection theo runbook |
| 8 | Ghi audit/evidence, postmortem và action item |

Không restore đè production trực tiếp nếu chưa test bản restore ở môi trường cô lập.

---

## 9. Connection Pool & Performance

| Hạng mục | Khuyến nghị |
|---|---|
| Pool size | Cấu hình theo số instance backend và limit database provider |
| Timeout | Có server selection timeout, socket timeout và retry policy hợp lý |
| Slow query | Log query chậm trên staging/production |
| Pagination | Không dùng unbounded list; API phải có `first/after` hoặc limit rõ |
| N+1 GraphQL | Dùng DataLoader/batching cho resolver đọc nhiều document |
| Large document | Tránh nhúng dữ liệu lớn như video; lưu metadata/reference |
| Aggregation | Kiểm tra explain plan cho dashboard/admin stats |

---

## 10. Data Protection

| Nhóm dữ liệu | Bảo vệ |
|---|---|
| User PII | Không log email/token/reset token; mã hóa at rest qua provider |
| Password | Chỉ lưu hash mạnh, không lưu plain text |
| Token | Refresh/reset token nên lưu hash hoặc token identifier |
| Audit log | Append-only, hạn chế xóa/sửa, retention policy rõ |
| Message | Admin không đọc tùy tiện, chỉ theo policy/support/security |
| Upload metadata | Không expose storage key nội bộ nếu không cần |

---

## 11. Checklist Production Database

- [ ] Cluster production riêng với dev/staging.
- [ ] TLS bắt buộc.
- [ ] App database user có quyền tối thiểu.
- [ ] IP allowlist/private endpoint cấu hình đúng.
- [ ] Backup bật và retention được ghi nhận.
- [ ] Restore drill có evidence.
- [ ] Index production được apply qua script có kiểm soát.
- [ ] `autoIndex` production được tắt hoặc kiểm soát.
- [ ] Slow query monitoring bật.
- [ ] Migration rollback/restore plan được chuẩn bị trước release.

---

## 12. Kết Luận

Database deployment cần được xem là phần nhạy cảm nhất của production release. Dự án đủ điều kiện code production khi schema, index, migration, backup, restore và access control được triển khai bằng quy trình có kiểm soát, không dựa vào thao tác thủ công khó truy vết.
