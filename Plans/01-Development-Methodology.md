# 01 - Development Methodology

> **Mục đích:** Xác định phương pháp code hiệu quả cho Microlearning App trước khi chia sprint chi tiết.

---

## 1. Phương Pháp Chính

| Phương pháp | Áp dụng trong dự án |
|---|---|
| Contract-first development | GraphQL schema, input/output, error code, validation được chốt trước khi code sâu |
| Vertical slice development | Mỗi sprint tạo ra luồng chạy được từ UI -> API -> Service -> DB -> Test |
| Modular monolith | Backend chia module rõ nhưng vẫn deploy một app để giảm độ phức tạp MVP |
| Security-first | Auth, RBAC, CSRF, validation, upload security, rate limit làm từ sớm |
| Test-as-you-build | Mỗi module có test chính và negative path ngay trong sprint |
| Production-aware development | CI, env, health check, logging, monitoring, backup mindset có từ đầu |

---

## 2. Contract-First Workflow

```mermaid
flowchart LR
    BA["BA Requirement"] --> API["GraphQL Contract"]
    API --> BE["Backend Resolver/Service"]
    API --> FE["Frontend Query/Mutation"]
    BE --> Test["Integration Test"]
    FE --> E2E["UI/E2E Test"]
    Test --> Demo["Vertical Slice Demo"]
    E2E --> Demo
```

Quy tắc:

| Rule | Nội dung |
|---|---|
| CF-01 | Không code UI gọi API nếu operation chưa có trong schema hoặc mock contract |
| CF-02 | Không code resolver nếu input/output/error code chưa rõ |
| CF-03 | Nếu contract đổi, phải cập nhật API doc, frontend query và test |
| CF-04 | Field API giữ nhất quán với GraphQL schema final và data model |

---

## 3. Vertical Slice Workflow

Một vertical slice chuẩn gồm:

| Lớp | Output |
|---|---|
| Requirement | BR/FR rõ, acceptance criteria rõ |
| Database | Model/index/seed/migration nếu cần |
| Backend | Resolver, service, guard, validation, error handling |
| Frontend | Route, screen, component, state, form |
| Test | Unit/integration/e2e/negative path |
| Demo | Luồng chạy được với data thật hoặc seed |

Ví dụ slice tốt: `Learner enroll free course`.

| Thành phần | Công việc |
|---|---|
| API | `enrollCourse(courseId)` |
| DB | `enrollments`, `courses`, indexes |
| Backend | Guard course published/free, prevent duplicate, audit/notification |
| Frontend | Course detail CTA, dashboard enrollment state |
| Test | Free enroll success, paid checkout session success, expired payment session, duplicate enroll, unauthenticated rejected |

---

## 4. Modular Monolith Strategy

Backend nên chia module theo domain:

```text
modules/
├── auth/
├── users/
├── courses/
├── sections/
├── lessons/
├── upload/
├── enrollments/
├── progress/
├── messages/
├── tickets/
├── notifications/
└── audit/
```

Quy tắc module:

| Rule | Nội dung |
|---|---|
| MM-01 | Resolver chỉ gọi service, không gọi trực tiếp Mongoose model tràn lan |
| MM-02 | Business rule nằm ở service/domain layer |
| MM-03 | Validation input nằm trước service hoặc trong service boundary |
| MM-04 | Cross-module side effect đi qua event/service rõ ràng |
| MM-05 | Không tách microservice trong MVP nếu chưa có bottleneck thật |

---

## 5. Frontend Feature-Based Strategy

Frontend nên tổ chức theo feature:

```text
features/
├── auth/
├── catalog/
├── learner/
├── instructor/
├── admin/
├── messaging/
├── tickets/
├── notifications/
└── profile/
```

Quy tắc frontend:

| Rule | Nội dung |
|---|---|
| FE-01 | Route guard chỉ hỗ trợ UX, server vẫn quyết định quyền |
| FE-02 | Mỗi screen có loading/empty/error/forbidden state |
| FE-03 | Form validation client phải map được server field error |
| FE-04 | GraphQL query/mutation đặt ở feature hoặc graphql layer rõ |
| FE-05 | Component shared chỉ tạo khi dùng lại thật sự |

---

## 6. Testing Strategy

| Loại test | Dùng cho | Ưu tiên |
|---|---|---|
| Unit test | Service, validation, helper, pure logic | Cao |
| Integration test | Resolver + service + test DB | Rất cao |
| Component test | Form, table, modal, upload component | Trung bình/cao |
| E2E test | Auth, enroll, learning, admin critical path | Cao cho luồng chính |
| Security test | Auth/RBAC/CSRF/rate/upload negative path | Rất cao |
| Smoke test | Health, login, catalog, enroll, upload shell | Bắt buộc trước release |

Không cần test mọi chi tiết UI bằng E2E. E2E chỉ nên bảo vệ luồng nghiệp vụ quan trọng.

---

## 7. Git & Review Workflow

| Hạng mục | Khuyến nghị |
|---|---|
| Branch | `feature/<module>-<short-name>`, `fix/<short-name>`, `release/<version>` |
| PR size | Nhỏ vừa đủ, ưu tiên theo vertical slice |
| Review checklist | Contract, security, test, UX state, performance, traceability |
| Merge rule | CI pass, review pass, không có secret, không phá contract |
| Release note | Ghi module, migration, config, risk, rollback nếu có |

---

## 8. Definition Of Ready Cho Task Code

Task chỉ nên kéo vào sprint khi:

- [ ] Có BA reference.
- [ ] Có acceptance criteria.
- [ ] Có API contract nếu task đụng backend/frontend integration.
- [ ] Có data model/index/migration nếu task đụng DB.
- [ ] Có UI screen/component state nếu task đụng frontend.
- [ ] Có test case hoặc test strategy.
- [ ] Có security/privacy/ops impact nếu liên quan.

---

## 9. Definition Of Done Cho Task Code

Task chỉ xem là xong khi:

- [ ] Code pass lint/typecheck/test.
- [ ] API trả đúng data/error contract.
- [ ] Authorization/validation negative path được test.
- [ ] Frontend xử lý loading/empty/error/forbidden state.
- [ ] Không tạo gap mới với BA traceability.
- [ ] Docs/schema/test được cập nhật nếu contract thay đổi.
- [ ] Có evidence nếu task thuộc production gate.

---

## 10. Kết Luận

Phương pháp phù hợp nhất cho dự án này là contract-first + vertical slice + modular monolith. Nhịp làm việc này giúp backend/frontend/QA đi song song, giảm rủi ro lệch tài liệu, và vẫn đủ thực tế để đưa MVP lên production baseline.
