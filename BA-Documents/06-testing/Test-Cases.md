# Test Cases - Microlearning App

> **Mục đích:** Chuẩn hóa bộ test nghiệp vụ, API, UI, security và production smoke để kiểm soát chất lượng trước khi code, trước UAT và trước production.
> **Phạm vi:** MVP web app, production baseline và backlog P1/P2.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026 | **Tác giả:** Business Analyst

---

## 1. Quy Ước

| Ký hiệu | Ý nghĩa |
|---|---|
| `Positive` | Hệ thống xử lý thành công đúng nghiệp vụ |
| `Negative` | Hệ thống từ chối đúng rule, không phải bug |
| `Security` | Kiểm tra auth, authorization, abuse, data leak |
| `UX` | Kiểm tra trạng thái giao diện, lỗi, responsive, accessibility |
| `Ops` | Kiểm tra health, job, log, backup, release evidence |
| `MVP` | Bắt buộc cho phạm vi MVP |
| `Production` | Bắt buộc trước khi public production |
| `Future` | Chưa code trong MVP; dùng làm backlog test khi mở scope |

Một test case được xem là đủ khi có:

| Thành phần | Bắt buộc |
|---|---|
| Requirement trace | Có BR/FR/NFR hoặc tài liệu production liên quan |
| Dữ liệu test | Có fixture hoặc trạng thái ban đầu rõ |
| Expected result | Có kết quả pass/fail cụ thể, gồm error code nếu là API |
| Actor/permission | Nêu rõ actor thực hiện |
| Evidence | Có log, screenshot, API response hoặc record DB khi cần |

---

## 2. MVP & Production Test Case Matrix

### 2.1 Auth & Session

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-AUTH-01` | MVP | Positive | `FR-001`, `BR-AUTH-01..04` | Guest đăng ký bằng email mới, password hợp lệ | Tạo user role `learner`, `is_active=true`, không trả password hash |
| `TC-AUTH-02` | MVP | Negative | `FR-001`, `BR-AUTH-01` | Đăng ký bằng email đã tồn tại | API trả `CONFLICT`, UI báo email đã được sử dụng |
| `TC-AUTH-03` | MVP | Negative | `FR-001`, `BR-AUTH-03` | Password không đạt policy | API trả `BAD_USER_INPUT`, UI hiển thị lỗi tại field password |
| `TC-AUTH-04` | MVP | Positive | `FR-002` | User đăng nhập đúng email/password | Tạo access token, refresh token hash, redirect dashboard theo role |
| `TC-AUTH-05` | MVP | Negative | `FR-002`, `BR-AUTH-05` | Tài khoản `is_active=false` đăng nhập | API trả `ACCOUNT_LOCKED`, không tạo refresh token mới |
| `TC-AUTH-06` | MVP | Positive | `FR-003` | User logout | Refresh token hiện tại bị revoke, cookie/session client bị xóa |
| `TC-AUTH-07` | MVP | Positive | `FR-004` | Access token hết hạn, refresh token còn hạn | Cấp access token mới, request cũ được retry an toàn |
| `TC-AUTH-08` | MVP | Negative | `FR-004`, `BR-AUTH-09` | Refresh token đã revoke hoặc hết hạn | API trả `UNAUTHENTICATED`, client logout |
| `TC-AUTH-09` | MVP | Positive | `FR-005` | Forgot password với email bất kỳ | UI luôn báo đã gửi hướng dẫn nếu email hợp lệ, không lộ email tồn tại hay không |
| `TC-AUTH-10` | MVP | Negative | `FR-006`, `BR-AUTH-10` | Reset token đã dùng/hết hạn | API trả `BAD_USER_INPUT`, không đổi password |

### 2.2 Profile & Account

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-PROFILE-01` | MVP | Positive | `FR-008` | User xem hồ sơ của mình | Trả name, email, avatar, bio, roles; không trả password/token |
| `TC-PROFILE-02` | MVP | Positive | `FR-009` | User cập nhật name/bio hợp lệ | Profile lưu thành công, UI toast success |
| `TC-PROFILE-03` | MVP | Negative | `FR-009` | User cố đổi email trong MVP | Field email read-only hoặc API bỏ qua/từ chối theo validation |
| `TC-PROFILE-04` | MVP | Positive | `FR-010` | Upload avatar hợp lệ rồi attach vào profile | Tạo `upload_assets`, cập nhật `avatar_url`, hiển thị ảnh mới |
| `TC-PROFILE-05` | Production | Security | `NFR-COMP-01`, `PRIV-002` | User A cố đọc/sửa profile User B | API trả `FORBIDDEN` hoặc không có operation cho hành vi này |

### 2.3 Catalog & Course Authoring

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-COURSE-01` | MVP | Positive | `FR-014` | Guest xem catalog course published | Chỉ thấy course `published`, có pagination, không lộ draft |
| `TC-COURSE-02` | MVP | Positive | `FR-015` | Search theo keyword/category/level/price | Kết quả đúng filter, default limit được áp dụng |
| `TC-COURSE-03` | MVP | Positive | `FR-016` | Guest xem course detail có free preview | Thấy mô tả, outline, instructor, preview CTA |
| `TC-COURSE-04` | MVP | Positive | `FR-017` | Instructor tạo course draft | Course `draft`, owner là instructor hiện tại |
| `TC-COURSE-05` | MVP | Negative | `FR-018`, `BR-ROLE-06` | Instructor A sửa course của Instructor B | API trả `FORBIDDEN`, không đổi dữ liệu |
| `TC-COURSE-06` | MVP | Negative | `FR-020`, `BR-COURSE-04..05` | Publish course thiếu section hoặc lesson | API trả `BAD_USER_INPUT`, UI hiển thị publish checklist |
| `TC-COURSE-07` | MVP | Positive | `FR-021`, `BR-OPS-03` | Admin archive course có lý do | Course `archived`, ẩn public, giữ enrollment/progress, ghi audit |
| `TC-COURSE-08` | MVP | Negative | `FR-022`, `BR-COURSE-08` | Xóa course đã có enrollment | API trả `CONFLICT`, không hard delete course |

### 2.4 Section & Lesson

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-LESSON-01` | MVP | Positive | `FR-025` | Instructor tạo section | Section thuộc course owner, `order` đúng |
| `TC-LESSON-02` | MVP | Negative | `FR-026` | Xóa section đã có progress | API trả `CONFLICT` hoặc yêu cầu archive flow |
| `TC-LESSON-03` | MVP | Positive | `FR-027` | Reorder section với đầy đủ ID hiện có | Thứ tự được cập nhật atomically |
| `TC-LESSON-04` | MVP | Positive | `FR-028` | Tạo video lesson hợp lệ | Lesson type `video`, URL/duration hợp lệ, không lộ file raw |
| `TC-LESSON-05` | MVP | Negative | `FR-029`, `BR-LESSON-04` | Flashcard lesson có ít hơn 2 card | API trả `BAD_USER_INPUT` |
| `TC-LESSON-06` | MVP | Negative | `FR-030`, `NFR-SEC-04` | Article chứa script/HTML nguy hiểm | Nội dung bị sanitize hoặc từ chối |
| `TC-LESSON-07` | MVP | Positive | `FR-032` | Đánh dấu lesson free preview | Guest/learner chưa enroll chỉ xem được lesson preview |
| `TC-LESSON-08` | MVP | Negative | `FR-031` | Hard delete lesson published có progress | API trả `CONFLICT`, progress không bị xóa |

### 2.5 Enrollment

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-ENROLL-01` | MVP | Positive | `FR-034` | Learner enroll course free published | Tạo enrollment `active`, tạo notification nếu rule yêu cầu |
| `TC-ENROLL-02` | MVP | Negative | `FR-034`, `BR-ENROLL-02` | Learner enroll lần 2 khi đang active | API trả `CONFLICT`, không tạo duplicate |
| `TC-ENROLL-03` | MVP | Negative | `FR-034`, `BR-ENROLL-03` | Instructor enroll course của chính mình | API trả `FORBIDDEN`, UI ẩn CTA enroll |
| `TC-ENROLL-04` | MVP | Negative | `FR-034`, `BR-ENROLL-04` | Enroll course archived | API trả `CONFLICT` hoặc `NOT_FOUND` theo contract |
| `TC-ENROLL-05` | MVP | Positive | `FR-036`, `BR-ENROLL-07` | Learner cancel rồi re-enroll | Enrollment active lại, progress reset theo rule |
| `TC-ENROLL-06` | MVP | Positive | `FR-095`, `BR-PAY-01` | Learner đăng ký course `price > 0` | Hệ thống tạo payment session, chuyển sang màn hình checkout mô phỏng |

### 2.6 Learning Progress

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-PROGRESS-01` | MVP | Positive | `FR-038` | Video lưu vị trí mỗi 10 giây | `last_position_sec` cập nhật, không tạo record trùng |
| `TC-PROGRESS-02` | MVP | Positive | `FR-038` | Learner mở lại video đã học dở | Player resume từ vị trí gần nhất |
| `TC-PROGRESS-03` | MVP | Negative | `FR-041`, `BR-PROGRESS-03` | Mark complete khi xem video dưới 80% | API trả `BAD_USER_INPUT` hoặc button disabled |
| `TC-PROGRESS-04` | MVP | Positive | `FR-041` | Hoàn thành flashcard/article hợp lệ | Lesson progress `is_completed=true` |
| `TC-PROGRESS-05` | MVP | Positive | `FR-042` | Hoàn thành thêm 1 lesson trong course 10 lesson | `progress_percent` tính lại đúng |
| `TC-PROGRESS-06` | MVP | Positive | `FR-043` | Hoàn thành 100% course | Enrollment `completed`, set `completed_at`, tạo notification |
| `TC-PROGRESS-07` | MVP | Negative | `BR-PROGRESS-04` | Cố bỏ completed lesson về false | API từ chối hoặc không có operation |

### 2.7 Messaging

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-MSG-01` | MVP | Positive | `FR-045` | Learner nhắn instructor của course đã enroll | Message được tạo trong scope course, notification cho instructor |
| `TC-MSG-02` | MVP | Negative | `BR-MSG-01` | Learner chưa enroll cố nhắn instructor | API trả `FORBIDDEN` |
| `TC-MSG-03` | MVP | Negative | `BR-MSG-03` | Gửi tin nhắn rỗng/quá dài | API trả `BAD_USER_INPUT`, UI hiển thị lỗi field |
| `TC-MSG-04` | MVP | Positive | `FR-046` | Xem hội thoại có pagination | Message sắp xếp thời gian, limit được áp dụng |
| `TC-MSG-05` | MVP | Negative | `FR-047`, `BR-MSG-05` | Sender tự mark read message của mình | API trả `FORBIDDEN` hoặc không đổi `is_read` |
| `TC-MSG-06` | MVP | Positive | `FR-048` | Người nhận mở thread | Message chuyển read, unread badge giảm đúng |

### 2.8 Support Ticket

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-TICKET-01` | MVP | Positive | `FR-049` | User tạo ticket hợp lệ | Ticket `open`, priority default, user xem được trong lịch sử |
| `TC-TICKET-02` | MVP | Negative | `BR-TICKET-08` | Subject/description quá ngắn | API trả `BAD_USER_INPUT` |
| `TC-TICKET-03` | MVP | Negative | `BR-TICKET-03` | Learner tự đổi trạng thái ticket | API trả `FORBIDDEN`, UI không có action |
| `TC-TICKET-04` | MVP | Positive | `FR-052` | Admin assign ticket | `assigned_to` set, status `in_progress`, audit log |
| `TC-TICKET-05` | MVP | Negative | `BR-TICKET-04` | Resolve ticket chưa assign | API trả `BAD_USER_INPUT` |
| `TC-TICKET-06` | MVP | Negative | `BR-TICKET-07` | Reopen ticket đã closed | API không hỗ trợ hoặc trả `CONFLICT` |

### 2.9 Notifications

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-NOTIF-01` | MVP | Positive | `FR-055` | Enroll/message/ticket/course complete tạo notification | Notification đúng user, type, title/body, unread |
| `TC-NOTIF-02` | MVP | Positive | `FR-056` | User xem danh sách notification | Chỉ thấy notification của mình, sort mới nhất trước, pagination |
| `TC-NOTIF-03` | MVP | Positive | `FR-057` | Mark one notification read | `is_read=true`, `read_at` set |
| `TC-NOTIF-04` | MVP | Positive | `FR-057` | Mark all notification read | Toàn bộ notification current user read, badge về 0 |
| `TC-NOTIF-05` | MVP | Negative | `BR-NOTIF-03` | User A mark read notification User B | API trả `FORBIDDEN` hoặc `NOT_FOUND` |
| `TC-NOTIF-06` | Production | Ops | `FR-103`, `BR-NOTIF-06` | Job purge notification quá 90 ngày | Record quá hạn bị purge/archive theo policy, log job có requestId/jobId |

### 2.10 Admin & Audit

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-ADMIN-01` | MVP | Positive | `FR-011` | Admin list users với filter/pagination | Trả đúng filter, không lộ password/token |
| `TC-ADMIN-02` | MVP | Negative | `BR-ROLE-04` | Admin tự khóa tài khoản mình | API trả `BAD_USER_INPUT` hoặc action disabled |
| `TC-ADMIN-03` | MVP | Negative | `BR-ROLE-04` | Admin gỡ role admin cuối cùng | API trả `CONFLICT` |
| `TC-ADMIN-04` | MVP | Positive | `FR-012`, `FR-060` | Admin đổi role user | Role cập nhật, refresh token có thể revoke nếu policy yêu cầu, audit log |
| `TC-ADMIN-05` | MVP | Security | `BR-ROLE-05` | Learner gọi `getAllUsers` | API trả `FORBIDDEN` |
| `TC-ADMIN-06` | MVP | Positive | `FR-061` | Admin xem audit log | Audit read-only, filter actor/action/time hoạt động |
| `TC-ADMIN-07` | Production | Security | `BR-OPS-04` | Cố update/delete audit log | Không có API ghi sửa; DB/service chặn mutation |

### 2.11 Upload & Media

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-UPLOAD-01` | MVP | Positive | `FR-010` | Upload avatar đúng type/size | REST trả `asset_id`, `url`, `public_id`, status `uploaded` |
| `TC-UPLOAD-02` | MVP | Positive | `FR-019` | Upload thumbnail course | Chỉ instructor owner/admin được attach vào course |
| `TC-UPLOAD-03` | MVP | Positive | `FR-033` | Upload video lesson | Có progress UI, validate size/type, asset tạo thành công |
| `TC-UPLOAD-04` | MVP | Negative | `NFR-SEC-13` | Upload MIME/extension không thuộc allowlist | REST trả 400/415, không lưu file |
| `TC-UPLOAD-05` | Production | Security | `NFR-SEC-13` | Extension hợp lệ nhưng magic bytes sai | REST từ chối file, log reason an toàn |
| `TC-UPLOAD-06` | MVP | Negative | `NFR-PERF-05` | Upload vượt max size | REST trả lỗi size, UI giữ layout và cho retry file khác |
| `TC-UPLOAD-07` | Production | Ops | `FR-101`, `BR-JOB-01` | Asset uploaded nhưng không attach quá grace period | Cleanup job xóa file/metadata orphan |
| `TC-UPLOAD-08` | Production | Security | `NFR-SEC-13` | Malware/quarantine provider báo fail nếu bật scan | Asset không attach được, status `rejected/quarantined`, audit/log |

### 2.12 Security & API Abuse

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-SEC-01` | Production | Security | `NFR-SEC-03` | Protected operation thiếu auth | API trả `UNAUTHENTICATED` |
| `TC-SEC-02` | Production | Security | `NFR-SEC-05` | Login brute-force vượt rate limit | API trả `RATE_LIMITED`, không leak user existence |
| `TC-SEC-03` | Production | Security | `NFR-SEC-11` | Cookie mutation thiếu CSRF token | Request bị từ chối nếu CSRF enabled |
| `TC-SEC-04` | Production | Security | `NFR-SEC-12` | GraphQL query quá sâu/quá phức tạp | API trả `QUERY_TOO_COMPLEX` hoặc error configured |
| `TC-SEC-05` | Production | Security | `NFR-SEC-09` | Server throw internal error | Client nhận message an toàn + requestId, không có stack trace |
| `TC-SEC-06` | Production | Security | `NFR-SEC-07` | Origin ngoài allowlist gọi credential request | CORS chặn theo environment |
| `TC-SEC-07` | Production | Security | `NFR-SEC-08` | Response production thiếu security headers | Helmet/CSP/header baseline pass |
| `TC-SEC-08` | Production | Security | `NFR-COMP-01` | Log scanner kiểm tra secret/raw token/password | Không phát hiện secret/token/password trong log |

### 2.13 System Jobs & Operations

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-OPS-01` | Production | Ops | `FR-106`, `NFR-AVAIL-04` | `GET /health` khi app sống | Trả 200, không lộ secret |
| `TC-OPS-02` | Production | Ops | `FR-106`, `NFR-AVAIL-04` | `GET /ready` khi DB/storage/email lỗi | Trả non-2xx hoặc degraded rõ dependency lỗi |
| `TC-OPS-03` | Production | Ops | `FR-102` | Job purge expired refresh/reset token | Token hết hạn bị purge/revoke theo policy |
| `TC-OPS-04` | Production | Ops | `FR-105` | Archive audit log theo retention | Audit cũ archive immutable, không mất dữ liệu cần giữ |
| `TC-OPS-05` | Production | Ops | `NFR-OBS-01` | Request lỗi bất kỳ | Log và response có cùng `requestId` |
| `TC-OPS-06` | Production | Ops | `NFR-OBS-03` | Simulate job failure | Metric/log/alert được tạo, có owner nhận cảnh báo |
| `TC-OPS-07` | Production | Ops | `BACKUP-001..006` | Backup tự động chạy theo lịch | Có evidence snapshot, encrypted, lưu tách production |
| `TC-OPS-08` | Production | Ops | `NFR-AVAIL-07` | Restore drill vào staging/test | Restore pass dữ liệu chính, ghi RTO/RPO thực tế |

### 2.14 UI, Accessibility & Responsive

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-UI-01` | MVP | UX | `NFR-UX-04` | Mỗi screen chính ở trạng thái loading | Có skeleton/spinner, không nhảy layout lớn |
| `TC-UI-02` | MVP | UX | `NFR-UX-04` | Empty catalog/my courses/tickets/notifications | Có thông điệp rõ và next action phù hợp |
| `TC-UI-03` | MVP | UX | `NFR-UX-03` | API validation trả field error | UI map đúng field, tiếng Việt rõ ràng |
| `TC-UI-04` | MVP | UX | `NFR-UX-01` | Viewport 320px, tablet, desktop | Không overlap text/button/table; nav dùng được |
| `TC-UI-05` | Production | UX | `NFR-UX-02` | Keyboard navigation login/catalog/learning/admin table | Focus visible, tab order hợp lý, modal trap focus |
| `TC-UI-06` | Production | UX | `NFR-UX-02` | Contrast và accessible name cho control chính | Pass WCAG 2.2 AA smoke |
| `TC-UI-07` | MVP | UX | `NFR-UX-07` | Rời trang khi form/upload chưa lưu | Có warning hoặc giữ trạng thái theo spec |

---

## 3. Future Scope Test Backlog

Các test sau không bắt buộc cho MVP, nhưng phải được kích hoạt khi đưa module tương ứng vào scope code.

| ID | Phase | Type | Trace | Scenario | Expected |
|---|---|---|---|---|---|
| `TC-MOD-01` | Future | Positive | `FR-062` | User report course/lesson vi phạm | Tạo report/ticket có category, target, reason |
| `TC-MOD-02` | Future | Positive | `FR-064` | Admin/moderator xem moderation queue | Có filter status/type/priority, không lộ dữ liệu ngoài quyền |
| `TC-MOD-03` | Future | Positive | `FR-065`, `FR-067` | Admin hide/restore content bị report | Nội dung đổi trạng thái, audit có reason |
| `TC-ENGAGE-01` | Future | Positive | `FR-068..071` | Learner bookmark course/lesson và xem continue learning | Bookmark/last accessed hiển thị đúng |
| `TC-ENGAGE-02` | Future | Positive | `FR-072..075` | Reminder/streak/activity timeline | Event được ghi, notification/reminder theo cấu hình |
| `TC-QUIZ-01` | Future | Positive | `FR-076..081` | Instructor tạo quiz, learner submit, system tính điểm | Attempt lưu score/pass/fail, retry rule đúng |
| `TC-CERT-01` | Future | Positive | `FR-082..083` | Course completed tạo certificate | Certificate có mã xác thực, tải/xem được |
| `TC-REVIEW-01` | Future | Positive | `FR-084..088` | Learner review course và admin hide review vi phạm | Rating/review/audit cập nhật đúng |
| `TC-PRIV-01` | Future/Production | Positive | `FR-089..094` | User tạo privacy export request | Request có status, audit, file export link hết hạn |
| `TC-PRIV-02` | Future/Production | Security | `FR-092..094` | Admin xử lý anonymize/delete request | Dữ liệu được anonymize theo retention, audit đầy đủ |
| `TC-PAY-01` | MVP | Positive | `FR-095..097`, `BR-PAY-01..05` | Checkout mô phỏng paid course thành công | Session `paid`, enrollment active, learner vào học được |
| `TC-PAY-02` | MVP | Negative | `FR-098`, `BR-PAY-03` | Payment session hết hạn | Không tạo enrollment, UI hiển thị hết hạn và CTA tạo session mới |
| `TC-PAY-03` | MVP | Negative | `BR-PAY-04` | Client cố gửi/sửa số tiền | Backend bỏ qua/từ chối amount từ client, amount lấy từ course |
| `TC-PAY-04` | MVP | Idempotency | `BR-PAY-05` | Bấm thanh toán nhiều lần | Chỉ có một enrollment active, confirm trả kết quả hiện tại |
| `TC-PAY-05` | Future | Security | `FR-099` | Webhook provider sai signature hoặc replay | Webhook bị từ chối, không cấp quyền học |

---

## 4. Coverage Summary

| Nhóm | Test case | Phase chính |
|---|---:|---|
| Auth & Session | 10 | MVP |
| Profile & Account | 5 | MVP/Production |
| Catalog & Course Authoring | 8 | MVP |
| Section & Lesson | 8 | MVP |
| Enrollment | 6 | MVP |
| Payment Session MVP | 4 | MVP |
| Learning Progress | 7 | MVP |
| Messaging | 6 | MVP |
| Support Ticket | 6 | MVP |
| Notifications | 6 | MVP/Production |
| Admin & Audit | 7 | MVP/Production |
| Upload & Media | 8 | MVP/Production |
| Security & API Abuse | 8 | Production |
| System Jobs & Operations | 8 | Production |
| UI, Accessibility & Responsive | 7 | MVP/Production |
| Future Scope Backlog | 11 | Future |
| **Tổng** | **115** | |

---

## 5. Release Gate Mapping

| Gate | Test case bắt buộc |
|---|---|
| Auth/session gate | `TC-AUTH-01..10`, `TC-SEC-01..03` |
| Course/learning gate | `TC-COURSE-01..08`, `TC-LESSON-01..08`, `TC-ENROLL-01..06`, `TC-PROGRESS-01..07` |
| Communication/support gate | `TC-MSG-01..06`, `TC-TICKET-01..06`, `TC-NOTIF-01..06` |
| Admin/audit gate | `TC-ADMIN-01..07` |
| Upload/media gate | `TC-UPLOAD-01..08` |
| Security production gate | `TC-SEC-01..08` |
| Operations gate | `TC-OPS-01..08` |
| UI/accessibility gate | `TC-UI-01..07` |

---

## 6. Test Data Fixtures Tối Thiểu

| Fixture | Dữ liệu cần có |
|---|---|
| Users | `admin`, `instructorA`, `instructorB`, `learnerA`, `learnerB`, `lockedUser` |
| Courses | `draftCourse`, `publishedFreeCourse`, `publishedPaidCourse`, `archivedCourse`, `courseWithEnrollments` |
| Content | `emptySection`, `sectionWithLessons`, `videoLesson`, `flashcardLesson`, `articleLesson`, `freePreviewLesson` |
| Enrollment | `activeEnrollment`, `cancelledEnrollment`, `completedEnrollment` |
| Messages | `conversationLearnerInstructor`, unread/read messages |
| Tickets | `openTicket`, `inProgressTicket`, `resolvedTicket`, `closedTicket` |
| Notifications | unread/read/expired notifications |
| Uploads | valid avatar/thumbnail/video, oversize file, wrong MIME file, orphan asset |
| Audit | role change, archive course, ticket assignment, login/security event |

---

## 7. Definition of Test Done

- Test có ID ổn định và trace được về BR/FR/NFR.
- Test có positive và negative path cho rule quan trọng.
- Test API kiểm tra error code, không chỉ message.
- Test authorization có ít nhất một actor không đủ quyền.
- Test UI kiểm tra loading, empty, error, forbidden nếu screen có trạng thái đó.
- Test production có evidence lưu được: log, screenshot, report, artifact CI hoặc biên bản UAT.
- Future test không chặn MVP, nhưng phải được đưa vào release gate khi module vào scope.

---

*Tài liệu được soạn theo vai trò: **Business Analyst (BA)**.*  
*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
