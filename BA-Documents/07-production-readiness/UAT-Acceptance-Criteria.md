# UAT & Acceptance Criteria

> **Mục đích:** Định nghĩa tiêu chí nghiệm thu theo actor, critical path và production gate trước khi release.
> **Phạm vi:** Microlearning App MVP, production readiness baseline, các module future được đánh dấu riêng.
> **Nguồn:** `../06-testing/Test-Cases.md`, `Traceability-Matrix.md`, `Production-Evidence-Checklist.md`.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026

---

## 1. Entry Criteria

UAT chỉ bắt đầu khi các điều kiện sau đạt:

| Điều kiện | Bắt buộc | Evidence |
|---|---:|---|
| Staging environment sẵn sàng và gần production config | Yes | URL staging, version, env matrix |
| Seed data đủ `admin`, `instructor`, `learner`, course, lesson, ticket | Yes | Seed log hoặc fixture report |
| API contract và GraphQL schema freeze cho release candidate | Yes | Schema artifact hoặc commit SHA |
| Critical bugs P0 đã đóng | Yes | Bug tracker filter |
| Test accounts và quyền actor rõ ràng | Yes | Account matrix |
| Monitoring/log cơ bản bật ở staging | Yes | Dashboard/log screenshot |
| Backup snapshot trước UAT nếu dùng dữ liệu thật/masked | Conditional | Backup evidence |
| Release note draft đã có risk/migration/rollback | Yes | Release note link |

---

## 2. Exit Criteria

Production Go chỉ được đề xuất khi:

| Điều kiện | Target |
|---|---|
| Critical UAT scenarios | 100% pass |
| High priority bugs | 0 open, hoặc có risk acceptance bằng văn bản |
| Security P0/P1 | 0 open |
| Accessibility critical | 0 open |
| Backup restore drill | Pass và có RTO/RPO thực tế |
| Release rollback drill | Pass hoặc runbook được duyệt |
| Observability smoke | Log/metric/alert requestId pass |
| Stakeholder sign-off | BA/PO, QA, Tech Lead, Ops/DevOps; Legal nếu public user thật |

No-Go ngay nếu có một trong các tình huống:

| No-Go condition | Lý do |
|---|---|
| Bypass auth/RBAC hoặc lộ dữ liệu user khác | Security/compliance critical |
| Không đăng nhập, không enroll, không học được critical path | Core value fail |
| Upload/video gây mất dữ liệu hoặc file orphan không kiểm soát | Storage/data risk |
| Không có backup hoặc restore chưa từng test | Production data risk |
| Audit log không ghi được cho admin destructive action | Investigation/compliance risk |

---

## 3. UAT Scenarios

### 3.1 Auth & Account

| Mã | Scenario | Actor | Acceptance Criteria | Test Ref |
|---|---|---|---|---|
| `UAT-AUTH-01` | Guest đăng ký tài khoản learner | Guest | Tạo user, role mặc định learner, không lộ password hash | `TC-AUTH-01..03` |
| `UAT-AUTH-02` | User đăng nhập, refresh, logout | All | Session ổn định, logout revoke refresh token hiện tại | `TC-AUTH-04..08` |
| `UAT-AUTH-03` | Forgot/reset password | Guest | Message không lộ email tồn tại; token hết hạn/đã dùng bị từ chối | `TC-AUTH-09..10` |
| `UAT-PROFILE-01` | Xem/cập nhật hồ sơ và avatar | All signed-in | Name/bio/avatar cập nhật đúng; email read-only; không xem profile user khác | `TC-PROFILE-01..05` |

### 3.2 Learner

| Mã | Scenario | Acceptance Criteria | Test Ref |
|---|---|---|---|
| `UAT-LEARNER-01` | Tìm, lọc và xem chi tiết course | Catalog chỉ hiển thị published; filter đúng; detail có outline và preview | `TC-COURSE-01..03` |
| `UAT-LEARNER-02` | Enroll khóa miễn phí và paid checkout mô phỏng | Free course tạo enrollment active; paid course mở checkout mô phỏng, thanh toán thành công thì enrollment active; duplicate bị chặn | `TC-ENROLL-01..06`, `TC-PAY-01..04` |
| `UAT-LEARNER-03` | Học video và resume | Lưu vị trí mỗi 10 giây, mở lại đúng vị trí | `TC-PROGRESS-01..02` |
| `UAT-LEARNER-04` | Hoàn thành lesson/course | Video chỉ complete sau ngưỡng, course completed khi 100%, notification tạo đúng | `TC-PROGRESS-03..07` |
| `UAT-LEARNER-05` | Học flashcard/article | Content đúng type, sanitize article, trạng thái complete đúng | `TC-LESSON-04..08` |
| `UAT-LEARNER-06` | Nhắn tin instructor | Chỉ nhắn trong course hợp lệ, unread badge/read state đúng | `TC-MSG-01..06` |
| `UAT-LEARNER-07` | Tạo và xem ticket | Ticket open, user chỉ xem ticket của mình, validation rõ | `TC-TICKET-01..03` |
| `UAT-LEARNER-08` | Xem notification | List đúng user, mark read/mark all read, badge cập nhật | `TC-NOTIF-01..05` |

### 3.3 Instructor

| Mã | Scenario | Acceptance Criteria | Test Ref |
|---|---|---|---|
| `UAT-INSTRUCTOR-01` | Tạo course draft | Course owner đúng, field hợp lệ, thumbnail upload nếu có | `TC-COURSE-04`, `TC-UPLOAD-02` |
| `UAT-INSTRUCTOR-02` | Tạo section và lesson | Video/flashcard/article validation đúng, reorder không mất dữ liệu | `TC-LESSON-01..08` |
| `UAT-INSTRUCTOR-03` | Upload video lesson | Type/size hợp lệ upload thành công, file lỗi bị từ chối | `TC-UPLOAD-03..06` |
| `UAT-INSTRUCTOR-04` | Publish course | Publish chỉ pass khi đủ section/lesson, checklist lỗi rõ | `TC-COURSE-06` |
| `UAT-INSTRUCTOR-05` | Quản lý course của mình | Không sửa course instructor khác, archive/delete theo rule | `TC-COURSE-05`, `TC-COURSE-08` |
| `UAT-INSTRUCTOR-06` | Xem thống kê và nhắn learner | Stats đúng dữ liệu enrollment/progress; message theo course scope | `TC-MSG-01..06` |

### 3.4 Admin

| Mã | Scenario | Acceptance Criteria | Test Ref |
|---|---|---|---|
| `UAT-ADMIN-01` | Quản lý user và role | Filter/pagination đúng, không self-lock, không mất admin cuối cùng | `TC-ADMIN-01..04` |
| `UAT-ADMIN-02` | Khóa/mở user | User bị khóa không login được; refresh token bị revoke theo policy | `TC-AUTH-05`, `TC-ADMIN-02` |
| `UAT-ADMIN-03` | Archive course vi phạm | Course ẩn public, enrollment/progress giữ nguyên, audit có reason | `TC-COURSE-07` |
| `UAT-ADMIN-04` | Xử lý ticket | Assign -> in_progress -> resolved -> closed đúng lifecycle | `TC-TICKET-04..06` |
| `UAT-ADMIN-05` | Xem audit log | Audit read-only, filter đúng, không có update/delete audit | `TC-ADMIN-06..07` |
| `UAT-ADMIN-06` | Kiểm tra RBAC admin API | Learner/instructor không truy cập được admin operations | `TC-ADMIN-05`, `TC-SEC-01` |

### 3.5 System/Ops & Production

| Mã | Scenario | Acceptance Criteria | Test Ref |
|---|---|---|---|
| `UAT-NOTIF-01` | Notification lifecycle | Event tạo notification, read/unread đúng, purge quá 90 ngày | `TC-NOTIF-01..06` |
| `UAT-UPLOAD-01` | Upload lifecycle và cleanup | Upload hợp lệ attach đúng, orphan cleanup chạy được | `TC-UPLOAD-01..08` |
| `UAT-SEC-01` | Security smoke | Auth/RBAC/rate limit/CSRF/depth/error masking pass | `TC-SEC-01..08` |
| `UAT-A11Y-01` | Keyboard/accessibility smoke | Login, catalog, learning, admin table dùng được bằng keyboard | `TC-UI-04..06` |
| `UAT-OPS-01` | Health/readiness và requestId | `/health`, `/ready`, log/error response có requestId | `TC-OPS-01..02`, `TC-OPS-05` |
| `UAT-OPS-02` | Job monitoring | Job token/notification/upload/audit có log, failure có alert | `TC-OPS-03..06` |
| `UAT-OPS-03` | Backup restore drill | Restore staging/test từ backup và kiểm tra users/courses/enrollments/files/audit | `TC-OPS-07..08` |
| `UAT-REL-01` | Release/rollback smoke | Smoke test sau deploy pass, rollback path trong 30 phút cho app-level issue | `Release-Deployment-Requirements.md` |

---

## 4. Future Scope Acceptance

Các scenario sau không chặn MVP. Khi mở scope, phải bổ sung API/UI/backend/frontend/test chi tiết trước khi code.

| Module | Scenario future | Điều kiện để chuyển vào release gate |
|---|---|---|
| Moderation/report | Report content/message, moderation queue, hide/restore | Có report data model, API contract, UI queue, test `TC-MOD-*` |
| Engagement | Bookmark, note, reminder, streak, continue learning nâng cao | Có collection/API/UI và notification policy |
| Quiz/certificate | Quiz attempt, scoring, certificate verification | Có quiz/certificate schema, scoring rule, retake rule |
| Review/feedback | Rating/review, instructor feedback view, report review | Có review policy, abuse handling, moderation path |
| Privacy self-service | Export/anonymize/deactivate request | Có privacy request collection, signed URL, admin workflow, legal review |
| Payment provider thật | Checkout provider/webhook/refund/revenue | Có order/payment model, idempotency, webhook signature, refund policy |

---

## 5. Acceptance Criteria Theo Module

| Module | Must pass |
|---|---|
| Auth | Register/login/logout/refresh/reset/locked account/session revoke |
| Profile | Profile read/update/avatar upload/email read-only/privacy guard |
| Course | Search/detail/create/edit/publish/archive/delete rule |
| Lesson | Section/lesson CRUD, video/flashcard/article validation, reorder |
| Enrollment | Enroll/cancel/re-enroll/check duplicate/paid checkout mô phỏng |
| Learning | Save video position/complete/progress/course completion |
| Messaging | Send/read/unread count/permission/pagination |
| Ticket | Create/assign/resolve/close/final closed |
| Notification | Create/list/read/count/purge policy |
| Admin | User role/lock/course moderation/audit read-only |
| Upload | Type/size/magic bytes/attach/orphan cleanup |
| Security | Auth, RBAC, CSRF, rate limit, GraphQL abuse, error masking |
| Production | Health, logs, metrics, alerts, backup, restore, rollback |

---

## 6. Bug Severity Trong UAT

| Severity | Định nghĩa | Go/No-Go |
|---|---|---|
| P0 | Mất dữ liệu, bypass quyền, lộ dữ liệu, không login/học được diện rộng | No-Go |
| P1 | Critical path lỗi nhưng có workaround hạn chế | No-Go nếu chưa có risk acceptance |
| P2 | Lỗi chức năng phụ hoặc UI ảnh hưởng nhỏ | Có thể Go nếu có owner và deadline sửa |
| P3 | Text/cosmetic nhỏ | Không chặn Go |

Bug triage phải ghi:

| Field | Bắt buộc |
|---|---|
| Module/screen/API | Yes |
| Severity/priority | Yes |
| Repro steps | Yes |
| Expected/actual result | Yes |
| Owner | Yes |
| Fix version hoặc risk acceptance | Yes |

---

## 7. Sign-off Template

| Vai trò | Người ký | Ngày ký | Evidence bắt buộc | Quyết định |
|---|---|---|---|---|
| BA/PO | `<Tên BA/PO>` | `<YYYY-MM-DD>` | Traceability và scope review | Go / No-Go / Conditional Go |
| QA | `<Tên QA Lead>` | `<YYYY-MM-DD>` | UAT report, bug triage, test summary | Go / No-Go / Conditional Go |
| Tech Lead | `<Tên Tech Lead>` | `<YYYY-MM-DD>` | Security/performance/schema/release gate | Go / No-Go / Conditional Go |
| Ops/DevOps | `<Tên Ops>` | `<YYYY-MM-DD>` | Monitoring, backup, restore, rollback evidence | Go / No-Go / Conditional Go |
| Legal/Compliance | `<Tên reviewer>` | `<YYYY-MM-DD>` | Privacy/terms/vendor review nếu launch public | Go / No-Go / Conditional Go |

Conditional Go chỉ hợp lệ khi có:

| Điều kiện | Bắt buộc |
|---|---|
| Danh sách issue được chấp nhận rủi ro | Yes |
| Owner chịu trách nhiệm | Yes |
| Deadline sửa rõ | Yes |
| Rollback/mitigation nếu issue xấu đi | Yes |

---

*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
