# 11.1 Deployment Environment

> **Mục đích:** Chuẩn hóa các môi trường triển khai để đội BA, Dev, QA, DevOps và PO hiểu rõ môi trường nào dùng cho việc gì, dữ liệu nào được phép dùng và điều kiện nào mới được promote lên production.

---

## 1. Danh Sách Môi Trường

| Environment | Mục đích | Dữ liệu | Người dùng | Tự động deploy |
|---|---|---|---|---|
| Local | Phát triển cá nhân | Seed local/mock | Developer | Không |
| Dev | Tích hợp sớm backend/frontend | Seed dev, có thể reset | Dev team, QA nội bộ | Có, từ branch dev/main tùy chiến lược |
| Staging | UAT, regression, pre-production check | Data giả hoặc data đã ẩn danh | QA, PO, stakeholder được duyệt | Có, sau khi pass CI |
| Production | Người dùng thật | Data thật | End user, Ops, Admin | Có kiểm soát, cần approval |
| DR/Restore sandbox | Kiểm tra restore backup | Bản restore được cô lập/ẩn danh | DevOps, DBA, Security | Theo lịch restore drill |

---

## 2. Environment URL & Domain Convention

| Environment | Frontend URL mẫu | API URL mẫu | Ghi chú |
|---|---|---|---|
| Local | `http://localhost:5173` | `http://localhost:4000/graphql` | Dùng CORS local whitelist |
| Dev | `https://dev.microlearning.example.com` | `https://api-dev.microlearning.example.com/graphql` | Có thể reset database |
| Staging | `https://staging.microlearning.example.com` | `https://api-staging.microlearning.example.com/graphql` | Gần giống production |
| Production | `https://microlearning.example.com` | `https://api.microlearning.example.com/graphql` | HTTPS-only |

Tên miền thật cần được thay bằng domain chính thức của sản phẩm khi chốt branding.

---

## 3. Quy Tắc Dữ Liệu Theo Môi Trường

| Rule ID | Quy tắc |
|---|---|
| ENV-DATA-001 | Không dùng dữ liệu production thật trong local/dev. |
| ENV-DATA-002 | Staging chỉ được dùng data giả hoặc data production đã ẩn danh nếu cần kiểm thử migration/performance. |
| ENV-DATA-003 | Production database không được reset bằng seed script. |
| ENV-DATA-004 | Backup production chỉ restore vào môi trường cô lập, không restore đè trực tiếp khi chưa có approval. |
| ENV-DATA-005 | File upload ở dev/staging phải dùng bucket/container riêng với production. |
| ENV-DATA-006 | Email/SMS ở dev/staging dùng sandbox provider hoặc allowlist người nhận. |

---

## 4. Promotion Flow

```mermaid
flowchart LR
    Feature["Feature Branch"] --> PR["Pull Request"]
    PR --> CI["CI: lint, test, build, scan"]
    CI --> Dev["Deploy Dev"]
    Dev --> QA["QA Smoke / Integration"]
    QA --> Staging["Deploy Staging"]
    Staging --> UAT["UAT + Regression + Migration Check"]
    UAT --> Approval["Release Approval"]
    Approval --> Prod["Deploy Production"]
    Prod --> Smoke["Production Smoke Test"]
    Smoke --> Monitor["Monitor SLO / Error / Logs"]
```

---

## 5. Environment Configuration Rule

| Nhóm cấu hình | Local | Dev | Staging | Production |
|---|---|---|---|---|
| `NODE_ENV` | `development` | `development` hoặc `staging-dev` | `staging` | `production` |
| GraphQL introspection | Bật | Bật có kiểm soát | Tắt hoặc chỉ admin/dev allowlist | Tắt |
| GraphQL playground | Bật | Bật nội bộ | Tắt mặc định | Tắt |
| Rate limit | Nhẹ | Bật | Gần production | Bắt buộc |
| CSRF/cookie secure | Có thể nới | Bật nếu HTTPS | Bắt buộc | Bắt buộc |
| Logging | Debug | Info/debug có kiểm soát | Info/warn/error | Info/warn/error, không log PII |
| Error detail | Chi tiết | Chi tiết nội bộ | Che stack trace | Che stack trace |
| Backup | Không bắt buộc | Snapshot tùy chọn | Backup test | Backup bắt buộc |

---

## 6. Access Control Theo Môi Trường

| Vai trò | Local | Dev | Staging | Production |
|---|---|---|---|---|
| Developer | Full local | Deploy/read logs | Read logs, deploy khi được phân quyền | Không deploy trực tiếp nếu không on-call/release owner |
| QA | Không bắt buộc | Test user | Test/UAT user | Không dùng account admin production trừ khi được duyệt |
| PO/BA | Không bắt buộc | View demo | UAT/sign-off | View production với quyền người dùng thật |
| DevOps | Setup | Setup/deploy/monitor | Setup/deploy/monitor | Full infra theo least privilege |
| Admin vận hành | Không bắt buộc | Demo admin | UAT admin | Admin app theo policy audit |

---

## 7. Release Gate Theo Environment

| Gate | Dev | Staging | Production |
|---|---|---|---|
| Build pass | Bắt buộc | Bắt buộc | Bắt buộc |
| Unit/integration test | Bắt buộc | Bắt buộc | Bắt buộc |
| E2E smoke | Nên có | Bắt buộc | Bắt buộc sau deploy |
| Security scan | Nên có | Bắt buộc | Bắt buộc |
| Migration dry-run | Không bắt buộc | Bắt buộc nếu có migration | Bắt buộc nếu có migration |
| UAT sign-off | Không | Bắt buộc cho release lớn | Bắt buộc trước release |
| Rollback plan | Không bắt buộc | Bắt buộc | Bắt buộc |

---

## 8. Feature Flag & Config Toggle

| Flag | Môi trường bật mặc định | Ghi chú |
|---|---|---|
| `ENABLE_PAID_COURSE_VIEW` | Dev/Staging/Production | Hiển thị paid course trong catalog/detail |
| `ENABLE_PAYMENT_MOCK_CHECKOUT` | Dev/Staging/Production nếu muốn demo | Checkout mô phỏng, countdown, confirm nội bộ, không gọi provider |
| `ENABLE_PAYMENT_PROVIDER_CHECKOUT` | Tắt | P2, không bật production cho MVP nếu chưa có provider thật |
| `ENABLE_REALTIME_MESSAGING` | Tắt | P2, polling là baseline |
| `ENABLE_MODERATION_QUEUE` | Dev/Staging khi triển khai P1 | Không ảnh hưởng MVP core |
| `ENABLE_DEBUG_LOG` | Local/Dev | Không bật production |
| `ENABLE_GRAPHQL_PLAYGROUND` | Local/Dev | Không bật production public |

---

## 9. Checklist Tạo Môi Trường Mới

- [ ] Domain/subdomain được tạo và trỏ DNS đúng.
- [ ] TLS certificate hợp lệ.
- [ ] Frontend environment variables đúng API endpoint.
- [ ] Backend environment variables đầy đủ.
- [ ] Secret được inject từ secret store, không hard-code.
- [ ] Database riêng theo environment.
- [ ] Object storage bucket/container riêng theo environment.
- [ ] CORS/CSRF/cookie domain đúng.
- [ ] Logging, metrics và alert tối thiểu hoạt động.
- [ ] Seed data hoặc migration baseline được chạy đúng.
- [ ] Smoke test pass sau deploy.

---

## 10. Kết Luận

Bộ môi trường triển khai phải tách rõ dev, staging và production. Staging là nơi chứng minh release có thể chạy production-like; production chỉ nhận artifact đã pass gate, có rollback plan và có monitoring. Đây là điều kiện quan trọng để tài liệu BA có thể chuyển thành kế hoạch triển khai thật.
