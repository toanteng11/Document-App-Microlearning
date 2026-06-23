# 01 - Backend Foundation Plan

> **Mục đích:** Phân tích chi tiết backend cần làm trong Sprint 0 để chuẩn bị cho Sprint 1 Auth/Profile.  
> **Nguồn:** `../../BA-Documents/08-backend-implementation/Backend-Architecture.md`, `../../BA-Documents/08-backend-implementation/Backend-Module-Plan.md`, `../../BA-Documents/07-production-readiness/Environment-Config-Matrix.md`.

---

## 1. Backend Goal

Backend trong Sprint 0 cần đạt trạng thái:

- App server boot được.
- Config/env được validate.
- MongoDB connection hoạt động.
- GraphQL endpoint bootstrap chạy được.
- Health/ready endpoint hoạt động.
- Error/requestId/logging baseline sẵn sàng.
- Folder module đúng hướng để Sprint 1 triển khai auth.

---

## 2. Backend Folder Structure

```text
Backend/
├── src/
│   ├── app/
│   │   ├── createApp.ts
│   │   └── routes.ts
│   ├── config/
│   │   ├── env.ts
│   │   ├── db.ts
│   │   ├── cors.ts
│   │   └── cookies.ts
│   ├── graphql/
│   │   ├── schema.ts
│   │   ├── context.ts
│   │   ├── typeDefs/
│   │   └── resolvers/
│   ├── middlewares/
│   │   ├── requestId.middleware.ts
│   │   ├── error.middleware.ts
│   │   └── auth-placeholder.middleware.ts
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── courses/
│   │   ├── sections/
│   │   ├── lessons/
│   │   ├── upload/
│   │   ├── enrollments/
│   │   ├── progress/
│   │   ├── messages/
│   │   ├── tickets/
│   │   ├── notifications/
│   │   └── audit/
│   ├── models/
│   ├── services/
│   │   ├── email.service.ts
│   │   ├── storage.service.ts
│   │   ├── audit.service.ts
│   │   └── notification.service.ts
│   ├── shared/
│   │   ├── errors/
│   │   ├── logger/
│   │   ├── pagination/
│   │   └── utils/
│   ├── jobs/
│   └── server.ts
├── tests/
│   ├── unit/
│   ├── integration/
│   └── fixtures/
├── .env.example
├── package.json
└── README.md
```

---

## 3. Backend Tasks

| Task ID | Task | Output | Acceptance Criteria |
|---|---|---|---|
| BE-00-01 | Khởi tạo backend package | `package.json`, tsconfig, scripts | `dev`, `build`, `test`, `lint` tồn tại |
| BE-00-02 | Tạo HTTP server | `server.ts`, `createApp.ts` | Server chạy được trên `PORT` |
| BE-00-03 | Tạo env validation | `config/env.ts`, `.env.example` | Thiếu env bắt buộc thì app fail fast |
| BE-00-04 | Tạo MongoDB connection | `config/db.ts` | Connect/disconnect được, không log full URI |
| BE-00-05 | Tạo CORS/cookie config | `config/cors.ts`, `config/cookies.ts` | Local frontend gọi backend được |
| BE-00-06 | Tạo requestId middleware | `requestId.middleware.ts` | Mọi request có `requestId` |
| BE-00-07 | Tạo error classes | `shared/errors/*` | Error có `code`, `statusCode`, `requestId` |
| BE-00-08 | Tạo `/health` endpoint | Route health | Trả 200 khi app alive |
| BE-00-09 | Tạo `/ready` endpoint | Route ready | Check DB nhẹ, trả 503 nếu DB lỗi |
| BE-00-10 | Tạo GraphQL bootstrap | `graphql/schema.ts`, `context.ts` | `POST /graphql` nhận query bootstrap |
| BE-00-11 | Tạo context skeleton | `requestId`, `user:null`, `ip`, `userAgent`, `now` | Context có đủ field nền |
| BE-00-12 | Tạo module folders | `modules/*` | Có đầy đủ module domain theo BA |
| BE-00-13 | Tạo service abstraction shell | email/storage/audit/notification | Có interface hoặc class stub |
| BE-00-14 | Tạo seed/migration convention | script/folder migration seed | Có naming convention rõ |
| BE-00-15 | Tạo backend README | hướng dẫn chạy local | Người mới chạy được backend |

---

## 4. Backend Environment Variables

Sprint 0 cần tối thiểu:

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
EMAIL_PROVIDER=mock
LOG_LEVEL=debug
JOB_SCHEDULER_ENABLED=false
BACKUP_ENABLED=false
```

Không commit `.env` thật.

---

## 5. GraphQL Bootstrap Requirement

Sprint 0 chỉ cần GraphQL chạy được. Không code full business operations; ngoại lệ là BA-sync mock payment session contract/dev demo để giữ frontend-backend khớp luồng paid-course MVP.

Query bootstrap gợi ý:

```graphql
type Query {
  serverInfo: ServerInfo!
}

type ServerInfo {
  name: String!
  environment: String!
  requestId: String!
  time: Date!
}
```

Quy tắc:

| Rule | Nội dung |
|---|---|
| GQL-00-01 | `serverInfo` chỉ là bootstrap/ops query, không tính vào 68 GraphQL business operations |
| GQL-00-02 | Response lỗi phải có `extensions.code` |
| GQL-00-03 | Production mode không trả stack trace |
| GQL-00-04 | Context không truy vấn user thật trong Sprint 0 |

---

## 6. Backend Test Plan Sprint 0

| Test ID | Test | Expected |
|---|---|---|
| BET-00-01 | Start server với env hợp lệ | Server boot |
| BET-00-02 | Start server thiếu `MONGODB_URI` | Fail fast |
| BET-00-03 | `GET /health` | 200, `status=ok` |
| BET-00-04 | `GET /ready` với DB connected | 200, DB ready |
| BET-00-05 | `GET /ready` với DB disconnected | 503 hoặc not-ready |
| BET-00-06 | GraphQL `serverInfo` | 200 GraphQL JSON |
| BET-00-07 | Error mapping | Có code/requestId, không leak stack production |

---

## 7. Backend Definition Of Done

- [x] Backend chạy local bằng một command rõ.
- [x] `.env.example` đầy đủ và không chứa secret thật.
- [x] Env validation hoạt động.
- [x] MongoDB connection module hoạt động.
- [x] `/health`, `/ready`, `/graphql` hoạt động.
- [x] RequestId có trong request/response/log.
- [x] Error class/error format baseline sẵn sàng.
- [x] Folder modules đúng với BA architecture.
- [x] README backend đủ để dev mới chạy local.

---

## 8. Kết Luận

Backend Sprint 0 không cần nhiều business logic. Điều quan trọng là dựng đúng nền: app boot, config chặt, DB sẵn, GraphQL sẵn, error/log/requestId chuẩn. Đây là nền để Sprint 1 triển khai auth/session mà không bị vướng cấu hình.
