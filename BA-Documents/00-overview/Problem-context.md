# 0.0 Overview - Microlearning App

> **Mục đích:** Cung cấp bức tranh tổng quan về sản phẩm Microlearning App trước khi đọc requirements, database, API, UI/UX, backend, frontend và production readiness.  
> **Phiên bản:** 1.4 | **Ngày cập nhật:** 23/06/2026 | **Trạng thái:** BA baseline cho MVP có định hướng production và cloud deployment

---

## 1. Executive Summary

Microlearning App là nền tảng học tập ngắn trên web, giúp người học tiếp cận các khóa học được chia nhỏ theo cấu trúc `Course -> Section -> Lesson`. Nội dung bài học trong MVP gồm `video`, `flashcard` và `article`, tập trung vào trải nghiệm học nhanh, dễ tiếp tục, có theo dõi tiến độ và có kênh trao đổi giữa Learner với Instructor.

Sản phẩm được định hướng như một web application production-ready ở mức baseline:

| Thành phần | Định hướng |
|---|---|
| Frontend | React SPA, role-based routing, 38 screens |
| Backend | Node.js, modular monolith, GraphQL là API chính |
| Upload | REST upload riêng cho avatar, thumbnail, video |
| Database | MongoDB với 14 collections, index/query pattern rõ ràng |
| Auth | JWT access token, refresh token, cookie/session hardening, CSRF baseline |
| Actor chính | Guest, Learner, Instructor, Admin, System |
| Production baseline | Security, privacy, SLO, observability, backup/recovery, release, UAT |
| Deployment/cloud | Environment, cloud infrastructure, database deployment, CI/CD, security/backup, monitoring/runbook |

Điểm cần hiểu ngay từ đầu: đây không phải LMS doanh nghiệp đầy đủ, marketplace thương mại hoàn chỉnh, mobile native app hay AI tutor. Tài liệu hiện tại tập trung vào lõi Microlearning MVP, đồng thời ghi rõ các nhóm P1/P2 để sau này mở rộng mà không phá vỡ kiến trúc.

---

## 2. Problem Context

### 2.1. Vấn đề của Learner

Người học thường gặp khó khăn khi khóa học quá dài, nội dung khó tiêu hóa, không biết đang học tới đâu hoặc không có cách tiếp tục nhanh từ điểm đã dừng. Với microlearning, bài học cần ngắn, rõ mục tiêu, dễ hoàn thành từng phần và có trạng thái tiến độ minh bạch.

Các pain point chính:

| Vấn đề | Hệ quả | Hướng xử lý trong sản phẩm |
|---|---|---|
| Nội dung dài, khó duy trì tập trung | Bỏ học giữa chừng | Chia nhỏ lesson, hỗ trợ video/flashcard/article |
| Không nhớ vị trí đang học | Trải nghiệm học bị đứt đoạn | Lưu video position, progress theo lesson |
| Không rõ tiến độ | Không có cảm giác hoàn thành | Enrollment detail, progress percent, completed state |
| Thiếu hỗ trợ khi vướng mắc | Learner rời khóa học | Messaging với Instructor, support ticket |
| Khó chọn khóa học phù hợp | Giảm tỷ lệ enroll | Catalog/search/filter, course detail, preview |

### 2.2. Vấn đề của Instructor

Instructor cần công cụ đủ đơn giản để tạo khóa học, quản lý cấu trúc học liệu và theo dõi hiệu quả khóa học mà không phải tự xây nền tảng kỹ thuật.

Các pain point chính:

| Vấn đề | Hệ quả | Hướng xử lý trong sản phẩm |
|---|---|---|
| Khó tổ chức nội dung học | Course thiếu cấu trúc | Course -> Section -> Lesson |
| Upload video/tài nguyên phức tạp | Tốn thời gian vận hành | REST upload + asset tracking |
| Không biết learner học tới đâu | Khó cải thiện nội dung | Course stats, enrollment list, progress |
| Thiếu kênh phản hồi | Học viên không được hỗ trợ | Messaging theo course |
| Xóa/sửa nội dung có thể làm mất dữ liệu học | Rủi ro dữ liệu | Safe delete/archive rules |

### 2.3. Vấn đề của Admin/Vận hành

Khi hệ thống có nhiều người dùng, khóa học, ticket và nội dung upload, Admin cần công cụ kiểm soát tài khoản, nội dung, hỗ trợ, audit và các ràng buộc production.

Các pain point chính:

| Vấn đề | Hệ quả | Hướng xử lý trong sản phẩm |
|---|---|---|
| Không kiểm soát được user/role | Rủi ro bảo mật | Admin user management, role guard, audit |
| Không xử lý được nội dung vi phạm | Rủi ro chất lượng/nội dung | Archive, moderation/report backlog |
| Không có lịch sử hành động | Khó điều tra sự cố | Append-only audit logs |
| Không có quy trình hỗ trợ | Ticket thất lạc | Support ticket workflow |
| Không có production baseline | Khó lên môi trường thật | Security, privacy, observability, release, backup docs |

---

## 3. Product Vision

### 3.1. Tầm nhìn ngắn hạn

Xây dựng một nền tảng web Microlearning có thể demo và có thể phát triển tiếp lên production, trong đó:

- Guest có thể xem catalog, tìm kiếm khóa học và xem preview.
- Learner có thể đăng ký khóa học miễn phí, thanh toán mô phỏng khóa trả phí, học bài, lưu tiến độ, nhận thông báo và trao đổi với Instructor.
- Instructor có thể tạo khóa học, tổ chức section/lesson, upload học liệu và theo dõi learner.
- Admin có thể quản lý user, course, ticket, audit và vận hành hệ thống.
- System có thể tạo notification, tính progress, cleanup token/upload và ghi audit theo rule.

### 3.2. Tầm nhìn dài hạn

Sau MVP, sản phẩm có thể mở rộng theo các hướng:

- Quiz, knowledge check và certificate.
- Review/rating, bookmark, note, reminder và learning streak.
- Payment provider thật, payment webhook, refund và revenue report.
- Recommendation/personalization.
- Mobile app, realtime messaging, notification subscription.
- RBAC chi tiết hơn cho Content Moderator, Support Staff, Finance/Ops.
- SCORM/xAPI integration nếu chuyển sang LMS/enterprise learning.

---

## 4. Actors & Personas

| Actor | Vai trò trong hệ thống | Phạm vi MVP |
|---|---|---|
| Guest | Người chưa đăng nhập | Xem catalog, search, course detail, preview, đăng ký/đăng nhập |
| Learner | Người học | Enroll khóa miễn phí, học lesson, theo dõi progress, messaging, ticket, notification |
| Instructor | Người tạo khóa học | CRUD course/section/lesson, upload, publish, xem learner/course stats, messaging |
| Admin | Người vận hành | Quản lý user/course/ticket/audit, archive nội dung, xử lý vận hành |
| System | Tác nhân tự động | Progress calculation, notification, audit, cleanup job, health/status |

Các persona như `Content Moderator`, `Support Staff`, `Finance/Ops` được xem là operational personas tương lai. Trong MVP, các trách nhiệm này được gom vào `Admin` để giữ scope và authorization matrix đủ rõ. Khi sản phẩm đi production thật, có thể tách thành RBAC chi tiết hơn.

---

## 5. Scope Theo Phase

### 5.1. MVP - Must Have

| Module | Phạm vi |
|---|---|
| M1 Content Management | Course, Section, Lesson; lesson type `video/flashcard/article`; publish/archive; safe delete |
| M2 User/Auth | Register, login, refresh/logout, forgot/reset password, profile, avatar, admin user/role/lock |
| M3 Learning & Progress | Free enrollment, enrollment status, lesson progress, video resume, course completion |
| M6 Messaging | Learner-Instructor conversation theo course, read state, unread count |
| M8 Operations | Support ticket, notification, audit log, admin dashboard, system jobs |
| Upload | Avatar, course thumbnail, lesson video qua REST upload + `upload_assets` |
| Production Baseline | Security, privacy, SLO, observability, release, backup/recovery, UAT, cloud deployment |

### 5.2. P1 - Should Have

| Nhóm | Phạm vi |
|---|---|
| Moderation/report | Report course/lesson/message/review, moderation queue, hide/unhide có audit |
| Engagement | Bookmark course/lesson, personal note, continue learning dashboard, activity timeline |
| Quiz/certificate cơ bản | Quiz, submit, score, pass/fail, required quiz, certificate nếu policy cho phép |
| Review/rating | Learner review, Instructor xem feedback, Admin ẩn review vi phạm |
| Privacy self-service | Export data, deactivate/anonymize request, admin xử lý request |

### 5.3. P2 - Could Have

| Nhóm | Phạm vi |
|---|---|
| Payment provider đầy đủ | Provider checkout, webhook, payment history, refund, instructor revenue |
| Personalization | Recommendation theo category/progress/popular course |
| Realtime | GraphQL subscription/WebSocket cho message/notification |
| Mobile native | iOS/Android hoặc React Native |
| RBAC nâng cao | Tách Support Staff, Moderator, Finance/Ops |
| Enterprise learning | SCORM/xAPI, corporate learner, organization/team management |

### 5.4. Out Of MVP

| Hạng mục | Lý do |
|---|---|
| Thanh toán provider thật | MVP chỉ có checkout mô phỏng; chưa tích hợp ngân hàng, webhook, refund hoặc doanh thu |
| AI tutor/adaptive learning | Cần dữ liệu học tập lớn và mô hình riêng |
| Marketplace/revenue sharing hoàn chỉnh | Phụ thuộc payment, thuế, payout, chính sách thương mại |
| Native mobile app | Frontend hiện tại ưu tiên web responsive |
| SCORM/xAPI | Không cần cho MVP microlearning consumer app |

---

## 6. System Boundary

```mermaid
flowchart LR
    Guest["Guest/Learner/Instructor/Admin"] --> Web["React Web App"]
    Web --> Edge["CDN / WAF / API Gateway"]
    Edge --> GQL["GraphQL API /graphql"]
    Edge --> Upload["REST Upload API /api/upload/*"]
    GQL --> Services["Backend Services"]
    Upload --> Services
    Services --> DB["MongoDB"]
    Services --> Storage["Cloud/File Storage"]
    Services --> Email["Email Provider"]
    Services --> Jobs["System Jobs"]
    Services --> Obs["Logs / Metrics / Alerts"]
```

### 6.1. Trong phạm vi hệ thống

- React web frontend và UI flow cho 38 màn hình.
- GraphQL contract cho query/mutation nghiệp vụ.
- REST upload endpoints cho avatar, thumbnail, video.
- Backend modules: auth, users, courses, sections, lessons, enrollments, progress, messages, tickets, notifications, audit, upload.
- MongoDB collections và index/query mapping.
- Production baseline: security, privacy, observability, release, backup/recovery, UAT, cloud deployment, CI/CD.

### 6.2. Ngoài phạm vi hoặc chỉ là integration point

- Payment provider thật: chỉ mô tả future, chưa triển khai trong MVP. MVP chỉ có payment session mô phỏng để cấp quyền học khóa trả phí.
- Email provider thật: cần ở production, trong BA mô tả requirement/flow.
- Cloud storage/CDN thật: có abstraction, provider cụ thể có thể là S3/Cloudinary/local mock.
- Analytics platform ngoài: chỉ là hướng mở rộng.
- Cloud provider cụ thể: tài liệu số 11 mô tả provider-neutral baseline; cần chốt AWS/GCP/Azure/SaaS trước khi triển khai hạ tầng thật.

---

## 7. Current BA Baseline

| Hạng mục | Trạng thái hiện tại |
|---|---:|
| Tài liệu/artifact | 66 |
| Business rules | 143 |
| Functional requirements | 106 |
| Non-functional requirements | 63 |
| Use cases | 80 |
| MongoDB collections | 14 |
| API endpoints | 71 business APIs = 68 GraphQL operations + 3 REST upload endpoints; thêm 2 operational endpoints |
| Screens | 38 |
| Test cases | 115 |
| Production readiness docs | 11 |
| Backend implementation docs | 10 |
| Frontend implementation docs | 10 |
| Delivery planning docs | 1 |
| Deployment/cloud architecture docs | 7 |
| Reference docs | 2 |

Các con số này phải được xem là baseline hiện tại của bộ tài liệu. Khi thêm/xóa requirement, API, collection hoặc screen, cần cập nhật đồng thời `docs/README.md` và traceability matrix.

---

## 8. Key Product & Technical Decisions

| Mã | Quyết định | Lý do |
|---|---|---|
| ADR-OV-001 | GraphQL là API chính | Frontend cần lấy dữ liệu linh hoạt cho catalog, dashboard, course detail, learning view |
| ADR-OV-002 | REST chỉ dùng cho upload file | Upload binary qua REST dễ kiểm soát multipart, size limit, storage metadata |
| ADR-OV-003 | MongoDB là database chính | Phù hợp nội dung học đa dạng và document-oriented modeling |
| ADR-OV-004 | MVP dùng 3 role chính: `admin`, `instructor`, `learner` | Giảm độ phức tạp authorization; operational personas tách sau |
| ADR-OV-005 | Paid course dùng payment session mô phỏng trong MVP | Cho phép demo luồng trả phí và cấp quyền học mà chưa tích hợp ngân hàng/provider thật |
| ADR-OV-006 | Notification/message MVP dùng polling | Đơn giản hơn realtime; có thể nâng lên subscription/WebSocket |
| ADR-OV-007 | Course publish trực tiếp trong MVP | Instructor tự publish, Admin post-moderation/archive khi vi phạm |
| ADR-OV-008 | Audit là bắt buộc cho hành động admin/security | Hỗ trợ điều tra, compliance và vận hành production |
| ADR-OV-009 | Safe delete/archive thay vì hard delete mặc định | Bảo vệ progress, audit, enrollment và dữ liệu production |

---

## 9. Success Metrics

Các metric sau dùng để đánh giá sản phẩm sau khi có bản chạy thực tế:

| Nhóm | Metric gợi ý |
|---|---|
| Acquisition | Tỷ lệ Guest đăng ký tài khoản, tỷ lệ xem course detail từ catalog/search |
| Learning activation | Tỷ lệ Learner enroll khóa miễn phí, tỷ lệ bắt đầu lesson đầu tiên |
| Learning completion | Lesson completion rate, course completion rate, video resume rate |
| Engagement | Số phiên học/tuần, số message support/instructor, notification read rate |
| Instructor success | Số course được publish, số lesson/course, completion rate theo course |
| Operations | Ticket first response time, ticket resolution time, số audit event quan trọng |
| Reliability | API p95 latency, error rate, upload failure rate, job failure rate |
| Security/privacy | Số lỗi authorization, số incident bảo mật, trạng thái backup/restore drill |

Metric cụ thể theo số mục tiêu nên chốt sau khi có dữ liệu người dùng thật và mục tiêu kinh doanh rõ hơn.

---

## 10. Assumptions & Constraints

| Loại | Nội dung |
|---|---|
| Product | MVP ưu tiên learning core, có checkout mô phỏng tối giản cho khóa trả phí |
| Business | Payment provider thật, refund và revenue là backlog; MVP chỉ cấp paid enrollment sau payment session mô phỏng thành công |
| Technical | Backend là modular monolith, có thể tách service sau khi quy mô tăng |
| API | GraphQL dùng cho nghiệp vụ; REST dùng cho upload binary |
| Data | MongoDB cần index rõ cho list/search/progress/ticket/audit |
| Security | Auth dùng JWT/refresh token; OAuth/social login là future |
| UI | Web responsive là chính; native mobile nằm ngoài MVP |
| Operations | Production thật cần provider cụ thể cho email, storage, monitoring, backup; cấu hình nằm trong environment/config matrix, deployment/cloud architecture và evidence pack |

---

## 11. Risks & Mitigation

| Rủi ro | Ảnh hưởng | Cách giảm thiểu trong tài liệu hiện tại |
|---|---|---|
| Scope creep giữa MVP/P1/P2 | Dễ code lan man, trễ tiến độ | Scope theo phase, requirement có MUST/SHOULD/COULD |
| Payment bị hiểu nhầm là giao dịch thật | Rủi ro tiền, access, refund | UI/BA ghi rõ checkout MVP là mô phỏng, không nhập thông tin ngân hàng/thẻ; provider thật là future scope |
| Xóa dữ liệu học tập ngoài ý muốn | Mất progress/audit | Safe delete/archive rules, database implementation spec |
| Upload video tốn storage/bandwidth | Chi phí và lỗi vận hành | Upload asset tracking, cleanup orphan upload, provider abstraction |
| Admin quyền quá rộng | Rủi ro privacy | Authorization matrix, audit log, rule không đọc message tùy tiện |
| Thiếu observability evidence | Khó chứng minh production đã giám sát được | Observability/incident response, requestId, metrics, logs, production evidence checklist |
| Thiếu privacy process/evidence | Rủi ro dữ liệu cá nhân | Privacy compliance, data retention, anonymize/export backlog, legal sign-off nếu public |
| API quá mở gây abuse | Rủi ro hiệu năng/bảo mật | Rate limit, depth/complexity limit, validation spec, NFR security |
| Thiếu kiến trúc cloud/deployment cụ thể | Khó triển khai production, rollback và scale | Deployment/cloud architecture, environment, CI/CD, database deployment, monitoring runbook |

---

## 12. Document Map

Để đọc tiếp theo vai trò, bắt đầu từ các tài liệu sau:

| Nhu cầu đọc | Tài liệu |
|---|---|
| Toàn bộ mục lục và thống kê | [docs/README.md](../README.md) |
| Requirements chi tiết | [Functional Requirements](../01-requirements/Functional-Requirements.md), [Business Rules](../01-requirements/Business-Rules.md), [Non-Functional Requirements](../01-requirements/Non-Functional-Requirements.md) |
| Actor/use case | [Use Case Diagram](../01-requirements/Use-Case-Diagram.md) |
| Database | [Collection Schema Design](../02-data-model/Collection-Schema-Design.md), [Database Implementation Spec](../02-data-model/Database-Implementation-Spec.md) |
| API | [API Groups](../04-api-system/Api-Groups.md), [GraphQL Contract](../04-api-system/API-Contract-GraphQL.md), [API Examples](../04-api-system/API-Examples.md), [API Traceability](../04-api-system/API-Traceability-Matrix.md) |
| UI/UX | [Screen List](../05-ui-ux/Screen-List.md), [UI Design Report](../05-ui-ux/uiuix-design/UI-Design-Report.md), [HTML Preview](../05-ui-ux/uiuix-design/index.html) |
| Backend code spec | [Backend Architecture](../08-backend-implementation/Backend-Architecture.md), [GraphQL Schema Final](../08-backend-implementation/GraphQL-Schema-Final.md) |
| Frontend code spec | [Frontend Architecture](../09-frontend-implementation/Frontend-Architecture.md), [Screen Implementation Spec](../09-frontend-implementation/Screen-Implementation-Spec.md) |
| Testing/UAT | [Test Cases](../06-testing/Test-Cases.md), [UAT Acceptance Criteria](../07-production-readiness/UAT-Acceptance-Criteria.md) |
| Production readiness | [Traceability Matrix](../07-production-readiness/Traceability-Matrix.md), [Security Requirements](../07-production-readiness/Security-Requirements.md), [Environment Config Matrix](../07-production-readiness/Environment-Config-Matrix.md), [Production Evidence Checklist](../07-production-readiness/Production-Evidence-Checklist.md) |
| Delivery planning | [Implementation Roadmap](../10-delivery-planning/Implementation-Roadmap.md) |
| Deployment/cloud architecture | [Deployment Cloud Architecture](../11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md), [Cloud Infrastructure](../11-deployment-cloud-architecture/Cloud-Infrastructure.md), [CI/CD Pipeline](../11-deployment-cloud-architecture/CI-CD-Pipeline.md), [Monitoring Runbook](../11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md) |
| Decision log | [ADR Decision Log](../99-reference/ADR-Decision-Log.md) |

---

## 13. Kết Luận

Mục `0.0 Overview` hiện nên được xem là trang định hướng đầu tiên của toàn bộ BA package. Nó không thay thế requirements chi tiết, nhưng đặt rõ:

- Sản phẩm giải quyết vấn đề gì.
- Ai là actor chính.
- MVP gồm những gì và không gồm những gì.
- GraphQL, REST upload, MongoDB, React/Node.js được dùng với vai trò nào.
- Các quyết định sản phẩm/kỹ thuật quan trọng.
- Những rủi ro cần kiểm soát khi đưa lên production.
- Kiến trúc cloud/deployment, database deployment, CI/CD, security backup và monitoring cần chuẩn bị trước go-live.

Với baseline hiện tại, overview đã đủ chặt để dẫn người đọc vào phần requirements, database, API, UI, backend, frontend, production readiness và deployment/cloud architecture mà không bị lệch scope.

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.4 | Ngày cập nhật: 23/06/2026*
