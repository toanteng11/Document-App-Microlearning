# 11.2 Cloud Infrastructure

> **Mục đích:** Mô tả các thành phần hạ tầng cloud cần có để triển khai Microlearning App, theo cách đủ cụ thể để DevOps có thể mapping sang AWS, GCP, Azure hoặc nền tảng managed tương đương.

---

## 1. Infrastructure Layers

| Layer | Thành phần | Trách nhiệm |
|---|---|---|
| Edge | DNS, TLS, CDN, WAF | Định tuyến, HTTPS, cache asset, chặn request bất thường |
| Frontend | Static hosting | Phục vụ React SPA build artifact |
| API | Load balancer/API gateway, backend app service | Nhận GraphQL/REST upload, rate limit, health check |
| Data | Managed MongoDB, backup storage | Lưu dữ liệu nghiệp vụ, backup/restore |
| Media | Object storage, CDN/signed URL | Lưu avatar, thumbnail, lesson video |
| Integration | Email provider, future payment provider | Gửi email và tích hợp dịch vụ ngoài |
| Operations | Logs, metrics, traces, alert, dashboard | Quan sát hệ thống và xử lý sự cố |
| Security | Secret manager, IAM, KMS, audit | Bảo vệ secret, phân quyền, mã hóa |

---

## 2. Provider Mapping

| Capability | AWS ví dụ | GCP ví dụ | Azure ví dụ | Managed/SaaS ví dụ |
|---|---|---|---|---|
| Static frontend | S3 + CloudFront | Cloud Storage + Cloud CDN | Static Web Apps / Blob + CDN | Vercel, Netlify, Cloudflare Pages |
| Backend app | ECS/Fargate, App Runner, Elastic Beanstalk | Cloud Run, GKE Autopilot | Container Apps, App Service | Render, Railway, Fly.io |
| API edge/WAF | ALB/API Gateway + WAF | Load Balancer + Cloud Armor | Front Door + WAF | Cloudflare |
| MongoDB | MongoDB Atlas on AWS | MongoDB Atlas on GCP | MongoDB Atlas on Azure | MongoDB Atlas |
| Object storage | S3 | Cloud Storage | Blob Storage | Cloudinary, Uploadcare |
| Secrets | Secrets Manager/SSM | Secret Manager | Key Vault | Doppler, 1Password Secrets |
| Monitoring | CloudWatch/X-Ray | Cloud Logging/Monitoring/Trace | Azure Monitor/App Insights | Datadog, New Relic, Sentry |
| CI/CD | GitHub Actions + AWS deploy | Cloud Build | Azure DevOps | GitHub Actions, GitLab CI |

Khuyến nghị baseline: dùng ít provider nhất có thể cho MVP production, ví dụ `Vercel/Netlify + Render/Fly.io + MongoDB Atlas + Cloudinary/S3 + Sentry`, hoặc dùng một cloud chính nếu đội DevOps có kinh nghiệm.

---

## 3. Network & Security Boundary

```mermaid
flowchart TB
    Internet["Internet"] --> Edge["DNS / CDN / WAF"]
    Edge --> PublicFE["Frontend Static Hosting"]
    Edge --> PublicAPI["Public API Endpoint"]
    PublicAPI --> PrivateApp["Backend Runtime"]
    PrivateApp --> PrivateDB["Managed MongoDB Private/Restricted Access"]
    PrivateApp --> PrivateStorage["Object Storage"]
    PrivateApp --> Secret["Secret Manager"]
    PrivateApp --> Monitoring["Observability Sink"]
```

| Boundary | Rule |
|---|---|
| Public internet | Chỉ frontend domain và API/upload endpoint được public |
| Backend runtime | Không expose database credential, không cho SSH public nếu không cần |
| Database | IP allowlist/private link nếu provider hỗ trợ, bắt buộc TLS |
| Storage | Không public write, public read chỉ qua signed URL/CDN policy |
| Secret | Chỉ runtime cần thiết được quyền đọc secret tương ứng |

---

## 4. Frontend Infrastructure

| Hạng mục | Yêu cầu |
|---|---|
| Build artifact | `dist/` từ React/Vite, file có content hash |
| Hosting | Static hosting có CDN |
| Cache policy | HTML `no-cache` hoặc short TTL; JS/CSS/image hashed long TTL |
| SPA fallback | Route fallback về `index.html` cho client-side routing |
| Environment config | API base URL được inject theo environment |
| Security header | `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` |
| Rollback | Giữ ít nhất 3 build artifact gần nhất |

---

## 5. Backend Infrastructure

| Hạng mục | Yêu cầu |
|---|---|
| Runtime | Node.js LTS trong container hoặc managed app service |
| Scaling | Tối thiểu 2 instance production nếu public; autoscale theo CPU/RPS/latency |
| Health check | `/health` hoặc `/ready` kiểm tra app, DB connectivity nhẹ |
| Graceful shutdown | Ngừng nhận request mới, chờ request đang chạy, đóng DB connection |
| Resource limit | CPU/memory limit rõ để tránh noisy runtime |
| Rate limit | Theo IP/user/token, đặc biệt auth, upload, GraphQL expensive query |
| Request size | GraphQL body limit nhỏ; upload endpoint có limit riêng |
| Deployment | Rolling/blue-green nếu platform hỗ trợ |

---

## 6. Object Storage & Media Delivery

| Loại file | Storage rule | Delivery rule |
|---|---|---|
| Avatar | Bucket media theo environment | Public CDN hoặc signed URL ngắn hạn |
| Course thumbnail | Bucket media theo environment | CDN cache được |
| Lesson video | Bucket video/media riêng hoặc prefix riêng | Signed URL/CDN policy, cân nhắc transcoding P1/P2 |
| Temporary upload | Prefix `tmp/` có TTL cleanup | Không expose public |
| Archived asset | Prefix `archive/` hoặc metadata trạng thái | Không xóa ngay nếu còn audit/retention |

Yêu cầu bắt buộc: metadata file phải được ghi vào collection `upload_assets`; không dựa vào storage listing để xác định file hợp lệ.

---

## 7. Background Jobs & Worker

| Job | Tần suất gợi ý | Deployment |
|---|---|---|
| Cleanup expired refresh/reset token | Mỗi giờ/ngày | Scheduler/worker |
| Cleanup orphan upload | Mỗi ngày | Scheduler/worker |
| Notification digest future | Theo chính sách sản phẩm | Worker |
| Data retention cleanup | Theo retention policy | Worker có audit |
| Backup verification | Theo lịch restore drill | DevOps job |

MVP có thể chạy scheduler trong backend nếu traffic nhỏ, nhưng production nên tách worker khi job nặng, upload tăng hoặc cần scale API độc lập.

---

## 8. Infrastructure As Code

| Mức độ | Áp dụng |
|---|---|
| MVP nhỏ | Checklist triển khai có kiểm soát, ghi evidence thủ công |
| Production public | Terraform/Pulumi/CDK hoặc platform config versioned trong repo |
| Scale-up | IaC bắt buộc, module hóa network/app/db/storage/monitoring |

Các thay đổi hạ tầng production phải có PR/review như code application.

---

## 9. Cost & Scaling Control

| Hạng mục | Kiểm soát |
|---|---|
| Backend compute | Autoscale min/max, memory limit, alert khi scale bất thường |
| Database | Index đúng, query explain cho API quan trọng, alert CPU/RAM/connection |
| Object storage | Lifecycle rule cho tmp/orphan/archive, giới hạn upload size |
| CDN | Cache hashed assets, theo dõi bandwidth video |
| Logs | Retention theo môi trường, tránh debug log production |
| Monitoring | Alert chi phí tháng và usage theo service |

---

## 10. Kết Luận

Cloud infrastructure của dự án nên được thiết kế theo từng lớp rõ ràng: edge, frontend, API, data, media, operations và security. Với cách này, đội triển khai có thể bắt đầu bằng managed services gọn nhẹ cho MVP nhưng vẫn giữ đủ đường nâng cấp lên autoscaling, worker riêng, private network, IaC và DR khi sản phẩm phát triển.
