# Environment & Config Matrix

> **Mục đích:** Chuẩn hóa môi trường, biến cấu hình, secret, provider và rule kiểm tra để backend/frontend/DevOps triển khai nhất quán.
> **Phạm vi:** Local, Dev, Staging, Production cho Microlearning App.
> **Nguồn:** `Release-Deployment-Requirements.md`, `Security-Requirements.md`, `../08-backend-implementation/Backend-Module-Plan.md`, `../09-frontend-implementation/GraphQL-Client-Spec.md`.
> **Phiên bản:** 1.0 | Ngày tạo: 23/06/2026

---

## 1. Environment Model

| Environment | Mục đích | Data | Provider mode | Security expectation |
|---|---|---|---|---|
| Local | Dev cá nhân | Seed/mock | Local/mock | Secrets giả, debug được bật, không dùng data thật |
| Dev | Tích hợp nhanh | Test data | Shared dev provider hoặc mock | Auth/rate/basic logs bật |
| Staging | UAT/release candidate | Masked/anonymized nếu cần | Gần production nhất | Cookie secure, CORS allowlist, monitoring, backup test |
| Production | User thật | Real data | Production provider | Least privilege, secret manager, monitoring/alert/backup bắt buộc |

---

## 2. Backend Environment Variables

Không commit giá trị thật vào repo. File `.env.example` chỉ chứa tên biến và placeholder an toàn.

| Variable | Local | Dev/Staging | Production | Secret | Ghi chú |
|---|---|---|---|---:|---|
| `NODE_ENV` | `development` | `development/staging` | `production` | No | Điều khiển error/introspection/log level |
| `PORT` | `4000` | Theo platform | Theo platform | No | Backend HTTP port |
| `APP_BASE_URL` | `http://localhost:5173` | URL dev/staging | Public app URL | No | Dùng cho email/reset link |
| `API_BASE_URL` | `http://localhost:4000` | URL API env | Public API URL | No | Dùng cho CORS/email/debug |
| `MONGODB_URI` | Local/test DB | Dev/staging DB | Production DB | Yes | Không log connection string |
| `JWT_ACCESS_SECRET` | Dev secret | Secret manager | Secret manager | Yes | Rotate nếu lộ |
| `JWT_REFRESH_SECRET` | Dev secret | Secret manager | Secret manager | Yes | Khác access secret |
| `RESET_TOKEN_SECRET` | Dev secret | Secret manager | Secret manager | Yes | Hash/reset token signing nếu dùng |
| `COOKIE_DOMAIN` | `localhost` hoặc empty | Env domain | Production domain | No | Cấu hình cookie auth |
| `COOKIE_SECURE` | `false` | `true` trên HTTPS | `true` | No | Production bắt buộc true |
| `CSRF_SECRET` | Dev secret | Secret manager | Secret manager | Yes | Nếu dùng cookie auth |
| `CORS_ALLOWED_ORIGINS` | localhost list | Env URLs | Production app URLs | No | Không dùng `*` production |
| `GRAPHQL_INTROSPECTION` | `true` | `false/controlled` | `false` | No | Có thể bật có kiểm soát cho staging |
| `GRAPHQL_DEPTH_LIMIT` | `8` | `8` | `8` hoặc thấp hơn | No | Theo security testing |
| `GRAPHQL_COMPLEXITY_LIMIT` | `1000` | Tuned | Tuned | No | Cần đo thực tế |
| `RATE_LIMIT_PUBLIC` | Relaxed | Configured | Strict | No | Ví dụ req/min/IP |
| `RATE_LIMIT_AUTH` | Configured | Configured | Strict | No | Login/reset riêng thấp hơn |
| `PAYMENT_SESSION_TTL_MINUTES` | `10` | Configured | Configured | No | Countdown checkout mô phỏng |
| `PAYMENT_MOCK_CHECKOUT_ENABLED` | `true` | Theo scope/UAT | Theo scope release | No | Bật/tắt payment session mô phỏng |
| `PAYMENT_PROVIDER_ENABLED` | `false` | `false/sandbox` nếu P2 | Chỉ bật khi có provider thật | No | Không bật trong MVP nếu chưa có ngân hàng/provider |
| `UPLOAD_PROVIDER` | `local` | `s3/cloudinary` | `s3/cloudinary` | No | Provider abstraction |
| `UPLOAD_MAX_IMAGE_MB` | `5` | `5` | `5` | No | Avatar/thumbnail |
| `UPLOAD_MAX_VIDEO_MB` | `500` | `500` | Theo plan | No | Có thể giảm/tăng theo infra |
| `STORAGE_BUCKET` | Local folder/mock | Bucket env | Bucket prod | No | Không chứa secret |
| `STORAGE_REGION` | Optional | Required nếu S3 | Required nếu S3 | No | Provider-specific |
| `STORAGE_ACCESS_KEY_ID` | Dev/mock | Secret manager | Secret manager | Yes | Không commit |
| `STORAGE_SECRET_ACCESS_KEY` | Dev/mock | Secret manager | Secret manager | Yes | Không commit |
| `CLOUDINARY_CLOUD_NAME` | Optional | If Cloudinary | If Cloudinary | No | Provider-specific |
| `CLOUDINARY_API_KEY` | Optional | Secret manager | Secret manager | Yes | Provider-specific |
| `CLOUDINARY_API_SECRET` | Optional | Secret manager | Secret manager | Yes | Provider-specific |
| `EMAIL_PROVIDER` | `mock` | `smtp/sendgrid/...` | Approved provider | No | Email service abstraction |
| `EMAIL_FROM` | Local test | Env sender | Verified domain sender | No | Reset password email |
| `SMTP_HOST` / provider key | Optional | Secret manager | Secret manager | Yes | Theo provider |
| `LOG_LEVEL` | `debug` | `info` | `info/warn` | No | Không log secret |
| `SENTRY_DSN` / APM key | Optional | Env-specific | Production | Yes/No | Tùy provider phân loại |
| `BACKUP_ENABLED` | `false` | `true` staging drill | `true` | No | Có thể nằm ngoài app |
| `JOB_SCHEDULER_ENABLED` | `false/true` | `true` | `true` | No | Cleanup/purge jobs |

---

## 3. Frontend Environment Variables

Frontend env không được chứa secret. Mọi biến `VITE_*` có thể bị bundle vào client.

| Variable | Local | Staging/Production | Secret | Ghi chú |
|---|---|---|---:|---|
| `VITE_APP_ENV` | `local` | `staging/production` | No | Hiển thị/log nội bộ nếu cần |
| `VITE_APP_BASE_URL` | `http://localhost:5173` | App URL | No | Router/canonical |
| `VITE_API_BASE_URL` | `http://localhost:4000` | API URL | No | REST upload |
| `VITE_GRAPHQL_URL` | `/graphql` hoặc full URL | `/graphql` hoặc API URL | No | Apollo Client |
| `VITE_UPLOAD_URL` | `/api/upload` hoặc full URL | Upload base URL | No | REST upload client |
| `VITE_ENABLE_MOCKS` | `true/false` | `false` | No | Không bật production |
| `VITE_SENTRY_DSN` | Optional | Public DSN nếu dùng | No | Không phải secret theo nhiều provider |

---

## 4. Provider Decision Matrix

| Capability | Local | Staging | Production | Quyết định mặc định |
|---|---|---|---|---|
| Database | Local MongoDB/Test container | Managed/staging MongoDB | Managed production MongoDB | MongoDB là database chính |
| File storage | Local filesystem/mock | S3/Cloudinary staging | S3/Cloudinary production | Dùng `storage.service` abstraction |
| Email | Mock/log email | Sandbox/verified test domain | Verified sender/domain | Dùng `email.service` abstraction |
| Monitoring/APM | Console/log local | Staging dashboard | Production dashboard + alert | Provider chốt khi triển khai |
| Backup | Optional/manual | Scheduled drill | Automated scheduled backup | Bắt buộc trước Go production |
| Malware scan | Optional/mock | Optional/quarantine test | Required nếu public upload rộng | Có thể bật theo risk |
| CDN/media | Optional | Staging CDN/provider | Production CDN/provider | Required cho video lớn |
| Payment provider thật | Disabled | Disabled/sandbox nếu P2 | Provider thật khi mở P2 | Ngoài MVP; payment session mô phỏng dùng DB nội bộ |

---

## 5. Secret Classification

| Loại | Ví dụ | Lưu ở đâu | Log được không |
|---|---|---|---|
| Public config | App URL, GraphQL URL, upload size limit | Env/config | Có |
| Internal sensitive | DB URI, JWT secret, storage secret, SMTP key | Secret manager/env protected | Không |
| User secret | Password, raw token, reset token | Không lưu raw; lưu hash | Không |
| PII | Email, name, message/ticket content | Database theo privacy policy | Chỉ log metadata tối thiểu |
| Operational secret | Provider API key, backup credential | Secret manager | Không |

---

## 6. Config Validation Rules

App phải fail fast khi thiếu config bắt buộc theo environment.

| Rule | Local | Staging | Production |
|---|---:|---:|---:|
| Required env schema validation | Yes | Yes | Yes |
| `MONGODB_URI` required | Yes | Yes | Yes |
| JWT/CSRF secrets required | Yes | Yes | Yes |
| CORS allowlist explicit | Recommended | Yes | Yes |
| Cookie secure true | No | Yes nếu HTTPS | Yes |
| GraphQL introspection disabled | No | Recommended | Yes |
| Upload provider configured | Local/mock OK | Yes | Yes |
| Email provider configured | Mock OK | Yes for UAT reset flow | Yes |
| Monitoring configured | Optional | Yes | Yes |
| Backup configured | Optional | Restore drill required | Yes |

---

## 7. `.env.example` Minimum Shape

```text
NODE_ENV=development
PORT=4000
APP_BASE_URL=http://localhost:5173
API_BASE_URL=http://localhost:4000
MONGODB_URI=mongodb://localhost:27017/microlearning_dev

JWT_ACCESS_SECRET=replace-with-dev-secret
JWT_REFRESH_SECRET=replace-with-dev-secret
RESET_TOKEN_SECRET=replace-with-dev-secret
CSRF_SECRET=replace-with-dev-secret

COOKIE_DOMAIN=
COOKIE_SECURE=false
CORS_ALLOWED_ORIGINS=http://localhost:5173

GRAPHQL_INTROSPECTION=true
GRAPHQL_DEPTH_LIMIT=8
GRAPHQL_COMPLEXITY_LIMIT=1000
RATE_LIMIT_PUBLIC=100
RATE_LIMIT_AUTH=10

UPLOAD_PROVIDER=local
UPLOAD_MAX_IMAGE_MB=5
UPLOAD_MAX_VIDEO_MB=500
STORAGE_BUCKET=local-dev
STORAGE_REGION=
STORAGE_ACCESS_KEY_ID=
STORAGE_SECRET_ACCESS_KEY=

EMAIL_PROVIDER=mock
EMAIL_FROM=no-reply@example.test
SMTP_HOST=
SMTP_USER=
SMTP_PASS=

LOG_LEVEL=debug
SENTRY_DSN=
JOB_SCHEDULER_ENABLED=false
BACKUP_ENABLED=false
```

Frontend `.env.example`:

```text
VITE_APP_ENV=local
VITE_APP_BASE_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:4000
VITE_GRAPHQL_URL=http://localhost:4000/graphql
VITE_UPLOAD_URL=http://localhost:4000/api/upload
VITE_ENABLE_MOCKS=false
VITE_SENTRY_DSN=
```

---

## 8. Production Readiness Checklist

- [ ] `.env.example` có đủ tên biến, không có secret thật.
- [ ] Production secrets nằm trong secret manager hoặc env protected.
- [ ] CORS allowlist không dùng `*`.
- [ ] Cookie auth dùng `HttpOnly`, `Secure`, `SameSite` phù hợp.
- [ ] GraphQL introspection/depth/complexity/rate limit cấu hình đúng.
- [ ] Upload provider, email provider, monitoring provider đã chốt.
- [ ] Backup/restore config có evidence trong `Production-Evidence-Checklist.md`.
- [ ] Log scanner không phát hiện password/token/raw secret.
- [ ] Config change có rollback path theo `Release-Deployment-Requirements.md`.

---

*Tài liệu được soạn theo vai trò: **DevOps / Backend Lead / Security**.*  
*Phiên bản: 1.0 | Ngày tạo: 23/06/2026*
