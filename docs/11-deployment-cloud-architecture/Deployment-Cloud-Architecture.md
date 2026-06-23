# 11.0 Deployment & Cloud Architecture

> **Mục đích:** Mô tả kiến trúc triển khai cloud cho Microlearning App, làm cầu nối giữa BA, Backend, Frontend, DevOps và Production Owner.  
> **Phạm vi:** Web App MVP dùng React + Node.js + GraphQL + MongoDB, có thể triển khai trên AWS/GCP/Azure hoặc nền tảng cloud tương đương.  
> **Trạng thái:** Production deployment baseline.

---

## 1. Mục Tiêu Kiến Trúc Triển Khai

| Mục tiêu | Yêu cầu triển khai |
|---|---|
| Chạy ổn định MVP production | Có môi trường staging/production riêng, release gate rõ ràng |
| Dễ mở rộng | Backend stateless, database managed, object storage/CDN tách khỏi app server |
| An toàn | TLS, WAF/rate limit, secret manager, least privilege IAM, audit log |
| Dễ rollback | Artifact versioning, database migration có rollback/restore plan, feature flag |
| Quan sát được | Log/metric/trace tập trung, alert theo SLO, runbook xử lý sự cố |
| Kiểm soát chi phí | Scale theo tải, retention log hợp lý, storage lifecycle policy |

---

## 2. Sơ Đồ Kiến Trúc Tổng Quan

```mermaid
flowchart LR
    User["Guest / Learner / Instructor / Admin"] --> DNS["DNS + TLS"]
    DNS --> CDN["CDN / Edge Cache"]
    CDN --> FE["React SPA Hosting"]
    FE --> WAF["WAF / API Gateway / Load Balancer"]
    WAF --> API["Node.js GraphQL API"]
    WAF --> Upload["REST Upload API"]
    API --> Mongo["Managed MongoDB Cluster"]
    API --> ObjectStore["Object Storage"]
    Upload --> ObjectStore
    API --> Email["Email Provider"]
    API --> Jobs["Scheduled Jobs / Worker"]
    Jobs --> Mongo
    Jobs --> ObjectStore
    API --> Obs["Logs / Metrics / Traces"]
    Upload --> Obs
    Jobs --> Obs
    CICD["CI/CD Pipeline"] --> Registry["Build Artifacts / Container Registry"]
    Registry --> FE
    Registry --> API
```

---

## 3. Nguyên Tắc Thiết Kế Cloud

| Nguyên tắc | Quyết định |
|---|---|
| Provider-neutral | Tài liệu không khóa vào AWS/GCP/Azure; mapping provider nằm ở phần cloud infrastructure |
| Stateless backend | Backend không lưu session/file local lâu dài; mọi trạng thái nằm ở MongoDB, object storage hoặc cache/job store |
| Managed database | Production dùng managed MongoDB để có backup, monitoring, scaling và patching |
| Upload tách luồng | File binary đi qua REST upload, metadata được ghi vào `upload_assets` |
| Secret không nằm trong code | Secret được inject từ Secret Manager hoặc environment secret của platform |
| Release có gate | Mỗi deploy production phải có build, test, security scan, migration check, smoke test và rollback plan |
| Observability là yêu cầu bắt buộc | Mọi request có `requestId`; log có cấu trúc; dashboard và alert được cấu hình trước go-live |

---

## 4. Topology Theo Giai Đoạn

| Giai đoạn | Topology đề xuất | Khi nào dùng |
|---|---|---|
| Local/dev | Frontend dev server, backend local, MongoDB local/container, object storage mock | Dev cá nhân, chạy test nhanh |
| Shared dev | Frontend preview, backend dev, database dev, storage dev bucket | Tích hợp sớm giữa frontend/backend |
| Staging | Hạ tầng gần giống production, data giả/ẩn danh, domain staging | UAT, regression test, performance smoke |
| Production MVP | CDN + frontend static hosting, backend service 2 instance tối thiểu, managed MongoDB replica, object storage, monitoring | Public beta hoặc production nhỏ |
| Production scale-up | Autoscaling backend, queue/worker tách, cache, read scaling, multi-AZ, DR drill định kỳ | Khi traffic, video upload hoặc job tăng |

---

## 5. Component Deployment

| Component | Deployment unit | Ghi chú |
|---|---|---|
| React SPA | Static build artifact | Deploy qua CDN/static hosting, cache bust bằng filename hash |
| GraphQL API | Container hoặc app service | Stateless, horizontal scale, health check `/health` |
| REST Upload API | Cùng backend service hoặc service route riêng | Áp dụng size limit, MIME validation, malware scan nếu production public |
| Scheduled Jobs | Worker/scheduler riêng hoặc cron managed | Cleanup token/upload, notification, retention jobs |
| MongoDB | Managed cluster | Backup tự động, PITR nếu provider hỗ trợ |
| Object Storage | Bucket/container cloud | Lưu avatar, thumbnail, lesson video; public access qua signed URL/CDN policy |
| Email Provider | External integration | Dùng cho reset password, notification future |
| Observability | Managed logs/metrics/traces | Dashboard theo API, upload, DB, job, error |

---

## 6. Ranh Giới Với Tài Liệu Khác

| Tài liệu | Vai trò liên quan |
|---|---|
| `07-production-readiness/Environment-Config-Matrix.md` | Danh sách biến môi trường, secret và phân loại nhạy cảm |
| `07-production-readiness/Release-Deployment-Requirements.md` | Gate release, rollback, feature flag ở mức yêu cầu |
| `07-production-readiness/Production-NFR-SLO.md` | SLO latency, availability, reliability |
| `07-production-readiness/Data-Retention-Backup-Recovery.md` | Retention, backup, restore drill ở mức chính sách |
| `08-backend-implementation/Backend-Architecture.md` | Kiến trúc code backend chạy trong deployment unit |
| `09-frontend-implementation/Frontend-Architecture.md` | Kiến trúc code frontend và routing |

Nhóm tài liệu số 11 biến các yêu cầu production ở nhóm 07 thành kiến trúc triển khai cụ thể hơn: môi trường, cloud component, database deployment, CI/CD, security backup, monitoring và runbook.

---

## 7. Production Readiness Gate Cho Cloud

| Gate | Tiêu chí pass |
|---|---|
| Infrastructure | Staging và production được tạo bằng IaC hoặc checklist triển khai có kiểm soát |
| Domain/TLS | Domain trỏ đúng, TLS hợp lệ, HTTPS-only, HSTS khi sẵn sàng |
| Database | Cluster production riêng, backup bật, restore drill có evidence |
| Storage | Bucket không public write, lifecycle policy có cấu hình, signed URL hoặc CDN policy rõ |
| CI/CD | Pipeline có test, build, scan, deploy, smoke test, rollback step |
| Security | Secret không hard-code, IAM least privilege, WAF/rate limit cơ bản |
| Observability | Log/metric/alert/dashboard chạy được trước khi mở public |
| Rollback | Có bản build trước đó, migration plan, feature flag hoặc restore path |

---

## 8. Quyết Định Cần Chốt Trước Khi Code Production

| Quyết định | Khuyến nghị baseline |
|---|---|
| Cloud provider | Chọn 1 provider chính trước sprint triển khai hạ tầng |
| Hosting frontend | Static hosting + CDN |
| Hosting backend | Container app service hoặc managed app platform |
| Database provider | MongoDB Atlas hoặc managed MongoDB tương đương |
| Object storage | S3/GCS/Azure Blob hoặc Cloudinary cho media MVP |
| CI/CD | GitHub Actions/GitLab CI/Azure DevOps, ưu tiên một pipeline thống nhất |
| Observability | Managed cloud monitoring hoặc OpenTelemetry + log aggregation |
| IaC | Terraform/Pulumi/CDK cho production thật; MVP có thể bắt đầu bằng checklist nhưng nên chuyển sang IaC sớm |

---

## 9. Kết Luận

Kiến trúc deployment cho Microlearning App nên bắt đầu bằng mô hình đơn giản nhưng đúng nguyên tắc: frontend static, backend stateless, database managed, object storage tách riêng, CI/CD có gate và monitoring hoạt động từ ngày đầu lên staging. Cách này đủ gọn cho MVP nhưng vẫn mở đường để scale dần sang worker, cache, autoscaling, DR và multi-region khi sản phẩm có người dùng thật.
