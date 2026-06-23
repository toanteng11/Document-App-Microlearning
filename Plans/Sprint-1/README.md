# Sprint 1 - Auth, Session & Profile

> **Mục đích:** Chuyển phạm vi `M1 - Auth/Profile` từ BA và Sprint 0 backlog thành kế hoạch code rõ ràng cho backend, frontend, database/API, QA và DevOps.

---

## 1. Bộ Tài Liệu Trong Sprint 1

| File | Dùng để làm gì |
|---|---|
| `00-Sprint-1-Overview.md` | Chốt mục tiêu, phạm vi, BA references, Definition of Ready/Done và demo cuối sprint |
| `01-Backend-Auth-Profile-Plan.md` | Kế hoạch code backend: model, auth service, token/cookie, resolver, seed admin, test |
| `02-Frontend-Auth-Profile-Plan.md` | Kế hoạch code frontend: route, auth screens, AuthProvider, guards, profile UI, state/error handling |
| `03-Database-GraphQL-API-Plan.md` | Contract database, GraphQL operations, validation, error code, traceability để backend/frontend cùng code |
| `04-QA-DevOps-Execution-Checklist.md` | Checklist test, security, env, CI và manual smoke cho Sprint 1 |
| `05-Sprint-1-Task-Board.md` | Task board chi tiết có ID, priority, dependency và acceptance criteria |
| `Sprint Report.md` | Mẫu báo cáo sprint để ghi phần đã làm/chưa làm/lý do/biện pháp khi kết thúc Sprint 1 |

---

## 2. Phạm Vi Chính

Sprint 1 tập trung vào 3 lát cắt chạy được:

1. Guest đăng ký, đăng nhập, quên mật khẩu, reset mật khẩu.
2. User đã đăng nhập duy trì session, refresh token, logout, đổi mật khẩu.
3. User xem và cập nhật hồ sơ cá nhân.

Không mở rộng sang course authoring, enrollment, learning, message, ticket, admin user management đầy đủ hoặc payment provider thật trong sprint này.

---

## 3. Tài Liệu BA Bắt Buộc Đọc Trước Khi Code

| Nhóm | Tài liệu |
|---|---|
| API contract | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md` |
| Backend schema | `../../BA-Documents/08-backend-implementation/GraphQL-Schema-Final.md` |
| Backend service | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md` |
| Data model | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md` |
| Authorization | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md` |
| Validation | `../../BA-Documents/08-backend-implementation/Validation-Spec.md` |
| Frontend routes | `../../BA-Documents/09-frontend-implementation/Route-Map.md` |
| Frontend screens | `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| Frontend GraphQL | `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md` |
| Test cases | `../../BA-Documents/06-testing/Test-Cases.md` |

---

## 4. Cách Dùng Sprint 1 Để Code

Đề xuất thứ tự làm:

1. Đọc `00-Sprint-1-Overview.md` để hiểu ranh giới sprint.
2. Backend code theo `01-Backend-Auth-Profile-Plan.md` và API contract trong `03-Database-GraphQL-API-Plan.md`.
3. Frontend code song song theo mock contract trong `02-Frontend-Auth-Profile-Plan.md`.
4. QA dùng `04-QA-DevOps-Execution-Checklist.md` để tạo test trước/sau khi code.
5. Theo dõi tiến độ bằng `05-Sprint-1-Task-Board.md`.
6. Cuối sprint điền `Sprint Report.md`.

---

## 5. Quy Tắc Không Làm Lệch BA

| Chủ đề | Quy tắc |
|---|---|
| Password reset | Dùng operation chính thức `forgotPassword`, không dùng tên cũ `requestPasswordReset` nếu chưa đổi BA |
| Token browser | Không lưu JWT vào `localStorage` hoặc `sessionStorage` |
| Password/token hash | Không trả `password_hash`, `refresh token hash`, `reset token hash` qua API |
| Locked account | Backend trả `FORBIDDEN`, UI hiển thị trạng thái tài khoản bị khóa; có thể thêm `domainCode=ACCOUNT_LOCKED` trong `extensions` nếu cần QA trace |
| Avatar upload | Không chặn Sprint 1 nếu upload REST chưa hoàn tất; profile có thể update `full_name`, `bio`, `avatar_url` trước |
| Payment mock | Giữ không regression với payment mock Sprint 0, nhưng không mở rộng payment trong Sprint 1 |

