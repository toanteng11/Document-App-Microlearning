# 03 - Database, GraphQL & API Plan

> **Mục đích:** Phân tích các việc nền liên quan database, GraphQL và API contract trong Sprint 0.  
> **Nguồn:** `../../BA-Documents/02-data-model/`, `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`, `../../BA-Documents/11-deployment-cloud-architecture/Database-Deployment.md`.

---

## 1. Database Goal

Sprint 0 chưa cần implement toàn bộ 14 collections. Mục tiêu là:

- Chạy được MongoDB local/dev.
- Backend kết nối được MongoDB.
- Có convention cho model, migration, seed, fixture.
- Có test DB convention để không đụng data thật.
- Chuẩn bị nền cho User/Auth model ở Sprint 1.

---

## 2. Database Tasks

| Task ID | Task | Output | Acceptance Criteria |
|---|---|---|---|
| DB-00-01 | Chốt local DB strategy | Mongo local hoặc container | Dev chạy được DB local |
| DB-00-02 | Tạo DB connection config | `Backend/src/config/db.ts` | Connect/disconnect rõ |
| DB-00-03 | Tạo model folder convention | `Backend/src/models/` | Có naming rule cho model |
| DB-00-04 | Tạo migration folder convention | `Backend/src/db/migrations/` hoặc tương đương | Có version naming rõ |
| DB-00-05 | Tạo seed folder convention | `Backend/src/db/seeds/` hoặc tương đương | Chuẩn bị seed admin Sprint 1 |
| DB-00-06 | Tạo test DB convention | test env/database name riêng | Test không dùng production/dev data thật |
| DB-00-07 | Tạo sample fixture convention | `tests/fixtures/` | Fixture có chỗ đặt rõ |

---

## 3. Model Convention

| Rule | Nội dung |
|---|---|
| DB-MODEL-00-01 | Model file dùng tên rõ: `User.model.ts`, `Course.model.ts` |
| DB-MODEL-00-02 | Field database theo BA hiện dùng snake_case |
| DB-MODEL-00-03 | Index phải trace được về `Database-Indexes-And-Queries.md` |
| DB-MODEL-00-04 | Không bật uncontrolled `autoIndex` ở production |
| DB-MODEL-00-05 | Business rule không nhồi hết vào model hook |

Sprint 0 chỉ cần convention, Sprint 1 mới implement `User`, `RefreshToken`, `PasswordResetToken`.

---

## 4. GraphQL Goal

Sprint 0 cần GraphQL server chạy được để frontend/backend có contract nền:

- `POST /graphql` hoạt động.
- Context có `requestId`.
- Error format baseline hoạt động.
- Có query bootstrap để smoke test.
- Chưa cần full business query/mutation. Ngoại lệ sau BA update: mock payment session contract/dev demo được thêm để frontend-backend không lệch luồng paid-course MVP.

---

## 5. GraphQL Bootstrap Schema

Gợi ý schema kỹ thuật:

```graphql
scalar Date

type ServerInfo {
  name: String!
  environment: String!
  requestId: String!
  time: Date!
}

type Query {
  serverInfo: ServerInfo!
}
```

Sau BA update về paid-course mock checkout, Sprint 0 được phép có thêm contract/dev demo cho:

- `createPaymentSession(courseId)`
- `getPaymentSession(id)`
- `confirmPaymentSession(id)`

Ngoại lệ này chỉ dùng để validate contract/UI flow; chưa thay thế implementation thật với MongoDB `payment_sessions` và `enrollments` transaction ở Sprint 4.

Quy định:

| Rule | Nội dung |
|---|---|
| GQL-00-01 | `serverInfo` là bootstrap query, không tính vào API nghiệp vụ |
| GQL-00-02 | Không thêm business field nửa vời trong Sprint 0, trừ mock payment session contract/dev demo đã được BA update |
| GQL-00-03 | Error trả theo GraphQL error envelope |
| GQL-00-04 | Production mode không trả stack trace |
| GQL-00-05 | Context chuẩn bị cho auth Sprint 1 nhưng `user` hiện là `null` |

---

## 6. Operational Endpoints

| Endpoint | Mục tiêu | Response tối thiểu |
|---|---|---|
| `GET /health` | Kiểm tra app alive | `{ status, requestId, uptime }` |
| `GET /ready` | Kiểm tra app ready phục vụ request | `{ status, requestId, checks: { database } }` |
| `POST /graphql` | GraphQL API endpoint | GraphQL JSON response |

`/health` không check dependency nặng. `/ready` được phép check DB nhẹ.

---

## 7. API Error Baseline

| Code | Dùng khi |
|---|---|
| `BAD_USER_INPUT` | Input không hợp lệ |
| `UNAUTHENTICATED` | Chưa đăng nhập |
| `FORBIDDEN` | Không đủ quyền |
| `NOT_FOUND` | Không tìm thấy resource |
| `CONFLICT` | Trùng dữ liệu/trạng thái không hợp lệ |
| `RATE_LIMITED` | Bị giới hạn request |
| `INTERNAL_SERVER_ERROR` | Lỗi hệ thống |

Sprint 0 cần tạo class/mapper, chưa cần dùng hết trong business flow.

---

## 8. API Tasks

| Task ID | Task | Output | Acceptance Criteria |
|---|---|---|---|
| API-00-01 | Tạo `/health` contract | Endpoint + response shape | Không cần DB vẫn trả alive |
| API-00-02 | Tạo `/ready` contract | Endpoint + DB check | DB lỗi thì not-ready |
| API-00-03 | Tạo GraphQL bootstrap | `serverInfo` query | Frontend gọi smoke được |
| API-00-04 | Tạo error envelope | Error mapper | Có `extensions.code`, `requestId` |
| API-00-05 | Tạo CORS/credentials baseline | Backend config | Frontend local gọi được |
| API-00-06 | Tạo requestId convention | Header/log/response | Trace được request |
| API-00-07 | BA sync mock payment session contract | GraphQL type/query/mutation dev demo | Tạo/get/confirm session mô phỏng chạy được bằng integration test |

---

## 9. Test Plan

| Test ID | Test | Expected |
|---|---|---|
| DBT-00-01 | Connect MongoDB local | Success |
| DBT-00-02 | Wrong MongoDB URI | Ready endpoint báo not-ready |
| APIT-00-01 | `/health` | 200 |
| APIT-00-02 | `/ready` DB connected | 200 |
| APIT-00-03 | `/ready` DB disconnected | 503 hoặc not-ready |
| GQLT-00-01 | GraphQL `serverInfo` | Có `name`, `environment`, `requestId`, `time` |
| GQLT-00-02 | GraphQL mock payment session | Create pending session, get session, confirm paid và trả enrollment active |
| ERRT-00-01 | Throw controlled error | Có code/requestId |

---

## 10. Definition Of Done

- [x] MongoDB local/dev có hướng dẫn chạy.
- [x] Backend connect/disconnect DB được.
- [x] Có convention model/migration/seed/test fixture.
- [x] `/health`, `/ready`, `/graphql` hoạt động.
- [x] Error baseline khớp API contract.
- [x] GraphQL context có `requestId`.
- [x] GraphQL bootstrap chạy được; sau BA update, có thêm mock payment session contract/dev demo để frontend-backend không lệch luồng paid-course MVP.

---

## 11. Kết Luận

Database/API/GraphQL trong Sprint 0 chỉ cần đủ nền để các sprint sau phát triển chắc. Tránh cám dỗ implement business schema quá sớm khi auth, model và validation chưa sẵn sàng.
