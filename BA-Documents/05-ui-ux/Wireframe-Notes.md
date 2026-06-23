# Wireframe Notes - Microlearning App

> **Mục đích:** Mô tả bố cục wireframe cho các màn hình critical path, trạng thái UI bắt buộc và mapping sang screen/API/test.
> **Nguồn:** `Screen-List.md`, `../09-frontend-implementation/Screen-Implementation-Spec.md`, `../06-testing/Test-Cases.md`.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026 | **Tác giả:** Business Analyst

---

## 1. Quy Ước Wireframe

| Ký hiệu | Ý nghĩa |
|---|---|
| `[CTA]` | Nút hành động chính |
| `[Secondary]` | Nút phụ |
| `{state}` | Trạng thái dữ liệu/permission |
| `...` | Danh sách lặp hoặc nội dung cuộn |
| `!` | Cảnh báo hoặc validation |

Tất cả wireframe phải có biến thể: loading, empty, error, forbidden nếu phù hợp.

---

## 2. WF-01 Login (`SCR-AUTH-01`)

```text
┌──────────────────────────────────────────────┐
│ Microlearning                                │
│                                              │
│ Đăng nhập                                    │
│ Email                                        │
│ [__________________________________________] │
│ Mật khẩu                                     │
│ [__________________________________________] │
│ ! Sai email/mật khẩu hoặc tài khoản bị khóa  │
│                                              │
│ [Đăng nhập]                                  │
│ Quên mật khẩu?        Chưa có tài khoản?     │
└──────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `login` |
| Test | `TC-AUTH-04..05`, `TC-SEC-01..03` |
| State | loading, invalid credentials, locked account, redirect `next` |

---

## 3. WF-02 Forgot/Reset Password (`SCR-AUTH-03..04`)

```text
┌──────────────────────────────────────────────┐
│ Quên mật khẩu                                │
│ Email                                        │
│ [__________________________________________] │
│ [Gửi hướng dẫn đặt lại]                      │
│                                              │
│ Sau khi gửi:                                 │
│ "Nếu email hợp lệ, hướng dẫn đã được gửi."   │
└──────────────────────────────────────────────┘

┌──────────────────────────────────────────────┐
│ Đặt lại mật khẩu                             │
│ Mật khẩu mới                                 │
│ [__________________________________________] │
│ Nhập lại mật khẩu                            │
│ [__________________________________________] │
│ ! Token hết hạn hoặc đã được sử dụng         │
│ [Đặt lại mật khẩu]                           │
└──────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `forgotPassword`, `resetPassword` |
| Test | `TC-AUTH-09..10`, `UAT-AUTH-03` |
| Rule | Không tiết lộ email có tồn tại hay không |

---

## 4. WF-03 Catalog/Search (`SCR-CMN-01..02`)

```text
┌────────────────────────────────────────────────────────────┐
│ Header: Logo | Courses | Login/Profile | Notifications     │
├────────────────────────────────────────────────────────────┤
│ [Search course____________________] [Category] [Level]      │
│ [Free/Paid/All] [Clear filters]                             │
├────────────────────────────────────────────────────────────┤
│ Course Card     Course Card     Course Card                 │
│ title           title           title                       │
│ instructor      instructor      instructor                  │
│ level price     level price     level price                 │
│ [Xem chi tiết]  [Xem chi tiết]  [Xem chi tiết]              │
├────────────────────────────────────────────────────────────┤
│ < Prev                     Page 1 / n                 Next > │
└────────────────────────────────────────────────────────────┘
```

| State | UI |
|---|---|
| Loading | Skeleton card giữ kích thước card |
| Empty | "Chưa có khóa học phù hợp" + clear filter |
| Error | Retry + requestId nếu có |

| Mapping | Nội dung |
|---|---|
| API | `getPublishedCourses`, `searchCourses` |
| Test | `TC-COURSE-01..03`, `TC-UI-01..04` |

---

## 5. WF-04 Course Detail (`SCR-CMN-03`)

```text
┌────────────────────────────────────────────────────────────┐
│ Course title                                      [Enroll]  │
│ Instructor | Level | Price | Students                      │
│ {Nếu paid MVP}: Hiển thị giá và CTA mở thanh toán mô phỏng  │
├────────────────────────────────────────────────────────────┤
│ Mô tả khóa học                                             │
├───────────────────────────────┬────────────────────────────┤
│ Outline                       │ Preview / CTA              │
│ Section 1                     │ [Xem bài preview]          │
│  ✓ Free preview lesson        │ [Đăng ký học miễn phí]     │
│  🔒 Locked lesson             │                            │
│ Section 2                     │                            │
└───────────────────────────────┴────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getCourseById`, `checkEnrollment`, `enrollCourse` |
| Test | `TC-ENROLL-01..06`, `UAT-LEARNER-02` |
| Rule | Paid course mở checkout mô phỏng; locked lesson không lộ content |

---

## 6. WF-05 Profile (`SCR-CMN-04`)

```text
┌────────────────────────────────────────────────────────────┐
│ Profile                                                    │
├──────────────────┬─────────────────────────────────────────┤
│ Avatar           │ Họ tên                                  │
│ [ image ]        │ [_____________________________________] │
│ [Upload]         │ Email                                   │
│ progress 42%     │ [readonly@email.com__________________]  │
│                  │ Bio                                     │
│                  │ [_____________________________________] │
│                  │ ! Dữ liệu chưa lưu                      │
│                  │ [Lưu thay đổi] [Hủy]                    │
└──────────────────┴─────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getMyProfile`, `updateMyProfile`, `POST /api/upload/avatar` |
| Test | `TC-PROFILE-01..05`, `TC-UPLOAD-01`, `UAT-PROFILE-01` |
| State | avatar upload progress, dirty form, server field error |

---

## 6.1 WF-05A Mock Payment Checkout (`SCR-PAY-01`)

```text
┌────────────────────────────────────────────────────────────┐
│ Thanh toán khóa học                                        │
│ Node.js GraphQL API                                        │
│ Số tiền: 199.000 VND                                       │
│ Thời gian còn lại: 09:58                                   │
│                                                            │
│ Đây là thanh toán mô phỏng trong MVP.                      │
│ Không nhập thông tin ngân hàng/thẻ.                        │
│                                                            │
│ [Thanh toán]        [Quay lại khóa học]                    │
└────────────────────────────────────────────────────────────┘

Sau khi thành công:

┌────────────────────────────────────────────────────────────┐
│ Thanh toán thành công                                      │
│ Bạn đã được cấp quyền học khóa này.                        │
│ [Vào học ngay]                                             │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `createPaymentSession`, `getPaymentSession`, `confirmPaymentSession` |
| Test | `TC-PAY-01..04`, `UAT-LEARNER-02` |
| State | pending countdown, expired, processing, success |
| Rule | Session hết hạn không tạo enrollment; confirm thành công tạo enrollment active |

---

## 7. WF-06 Learner Dashboard (`SCR-LRN-01`)

```text
┌────────────────────────────────────────────────────────────┐
│ Dashboard học viên                         Notifications   │
├────────────────────────────────────────────────────────────┤
│ Continue learning                                           │
│ [Course progress card: title, progress, next lesson, CTA]   │
├────────────────────────────────────────────────────────────┤
│ Khóa học của tôi                                            │
│ [Active] [Completed] [Cancelled]                            │
│ Course row/card ...                                         │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getMyEnrollments`, `getUnreadNotificationCount` |
| Test | `TC-ENROLL-01..06`, `TC-PROGRESS-01..07` |
| Empty | First-time learner CTA đến catalog |

---

## 8. WF-07 Video Learning (`SCR-LRN-03`)

```text
┌────────────────────────────────────────────────────────────┐
│ Course / Section / Lesson                                  │
├───────────────────────────────┬────────────────────────────┤
│ Video Player                  │ Lesson Outline             │
│ [=========================]   │ ✓ Completed                │
│ 08:30 / 20:00                 │ ● Current                  │
│                               │ ○ Not started              │
│ [Đánh dấu hoàn thành]         │ 🔒 Locked                  │
│ ! Cần xem tối thiểu 80%       │                            │
└───────────────────────────────┴────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getLessonById`, `getLessonProgress`, `updateVideoPosition`, `markLessonComplete` |
| Test | `TC-PROGRESS-01..07`, `UAT-LEARNER-03..04` |
| Rule | Save every 10s; complete button gated by 80% |

---

## 9. WF-08 Flashcard/Article Learning (`SCR-LRN-04..05`)

```text
┌────────────────────────────────────────────────────────────┐
│ Flashcard                                                   │
│ ┌────────────────────────────────────────────────────────┐ │
│ │ Question / Answer card                                 │ │
│ └────────────────────────────────────────────────────────┘ │
│ [Prev]                           3 / 12             [Next] │
│ [Đánh dấu hoàn thành]                                      │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Article title                                               │
│ Sanitized rich text content ...                             │
│ [Đánh dấu hoàn thành]                                      │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getLessonById`, `markLessonComplete` |
| Test | `TC-LESSON-05..08`, `TC-PROGRESS-04` |

---

## 10. WF-09 Course Studio (`SCR-INS-03..08`)

```text
┌────────────────────────────────────────────────────────────┐
│ Course Studio: Course title                         [Publish]│
│ ! Publish checklist: cần section và lesson hợp lệ           │
├──────────────────────────────┬─────────────────────────────┤
│ Course form                  │ Content tree                │
│ Title                        │ Section 1                   │
│ Description                  │  [Video] Lesson A           │
│ Category / Level / Price     │  [Flashcard] Lesson B       │
│ Thumbnail upload             │ [+ Add lesson]              │
│ [Save draft]                 │ [+ Add section]             │
└──────────────────────────────┴─────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `createCourse`, `updateCourse`, section/lesson APIs, `publishCourse` |
| Test | `TC-COURSE-04..08`, `TC-LESSON-01..08`, `TC-UPLOAD-02..08` |
| State | dirty form, upload progress, reorder fallback, publish blocked |

---

## 11. WF-10 Messaging (`SCR-LRN-07`, `SCR-INS-10`)

```text
┌────────────────────────────────────────────────────────────┐
│ Messages                                                    │
├───────────────────────┬────────────────────────────────────┤
│ Conversations         │ Thread                             │
│ Course A - Learner X  │ Message list ...                   │
│ Course B - Learner Y  │                                    │
│ unread badge          │ [Type message________________]     │
│                       │ [Send]                             │
└───────────────────────┴────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getMyConversations`, `getConversation`, `sendMessage`, `markMessageRead` |
| Test | `TC-MSG-01..06`, `UAT-LEARNER-06` |
| Rule | Chỉ course-scoped participants được nhắn/đọc |

---

## 12. WF-11 Support Ticket (`SCR-LRN-08..09`, `SCR-ADM-06..07`)

```text
┌────────────────────────────────────────────────────────────┐
│ Create Ticket                                               │
│ Category [select]  Priority [default medium]                │
│ Subject [_______________________________________________]   │
│ Description                                                │
│ [________________________________________________________]  │
│ ! Không nhập mật khẩu/token vào ticket                      │
│ [Gửi yêu cầu]                                               │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Admin Ticket Detail                                         │
│ Status: open -> in_progress -> resolved -> closed           │
│ Assignee [select]                                           │
│ Internal note                                               │
│ [Assign] [Resolve] [Close]                                  │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | Ticket queries/mutations |
| Test | `TC-TICKET-01..06`, `UAT-ADMIN-04` |

---

## 13. WF-12 Notifications (`SCR-CMN-05`)

```text
┌────────────────────────────────────────────────────────────┐
│ Notifications                              [Mark all read] │
├────────────────────────────────────────────────────────────┤
│ ● Course enrolled successfully              2 minutes ago  │
│ ○ Ticket resolved                            yesterday      │
│ ○ Course completed                           3 days ago     │
├────────────────────────────────────────────────────────────┤
│ < Prev                                      Next >          │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getMyNotifications`, `markNotificationRead`, `markAllNotificationsRead` |
| Test | `TC-NOTIF-01..06`, `UAT-NOTIF-01` |
| Empty | "Bạn chưa có thông báo nào" |

---

## 14. WF-13 Admin Users & Audit (`SCR-ADM-02..03`, `SCR-ADM-08`)

```text
┌────────────────────────────────────────────────────────────┐
│ Admin / Users                                               │
│ Search [________] Role [All] Status [All]                   │
├────────────────────────────────────────────────────────────┤
│ Name | Email | Roles | Status | Actions                     │
│ ...                                                        │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ User Detail                                                 │
│ Roles [learner][instructor]                                 │
│ Status active/locked                                        │
│ ! Hành động này sẽ được ghi audit                           │
│ [Change role] [Lock user]                                   │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ Audit Log                                                   │
│ Filter actor/action/time/requestId                          │
│ Read-only table + metadata drawer                           │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | `getAllUsers`, `getUserById`, `updateUserRole`, `toggleUserActive`, `getAuditLogs` |
| Test | `TC-ADMIN-01..07`, `UAT-ADMIN-01..06` |
| Rule | Không self-lock, không mất admin cuối cùng, audit read-only |

---

## 15. WF-14 Upload UX (`SCR-CMN-04`, `SCR-INS-03`, `SCR-INS-06`)

```text
┌────────────────────────────────────────────────────────────┐
│ Upload file                                                 │
│ [ Dropzone: kéo file hoặc chọn file ]                       │
│ Allowed: mp4/webm hoặc image type theo context              │
│ Progress: █████████░░ 72%                                   │
│ [Cancel] [Retry]                                            │
│ ! File quá lớn / sai định dạng / upload thất bại            │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| API | REST upload endpoints, attach qua GraphQL mutation |
| Test | `TC-UPLOAD-01..08`, `UAT-UPLOAD-01` |
| Rule | Validate type/size trước request; magic bytes phía server |

---

## 16. WF-15 Production Evidence View (Ops Artifact)

> Không phải màn hình end-user MVP. Đây là mẫu view/checklist có thể nằm trong tool vận hành hoặc file evidence.

```text
┌────────────────────────────────────────────────────────────┐
│ Release Evidence: vX.Y.Z / commit SHA                      │
├────────────────────────────────────────────────────────────┤
│ Requirements traceability      Pass   [link]                │
│ UAT report                     Pass   [link]                │
│ Security scan                  Pass   [link]                │
│ Backup snapshot                Pass   [link]                │
│ Restore drill                  Pass   [link]                │
│ Monitoring/alert               Pass   [link]                │
│ Rollback runbook               Pass   [link]                │
├────────────────────────────────────────────────────────────┤
│ Decision: Go / No-Go / Conditional Go                       │
└────────────────────────────────────────────────────────────┘
```

| Mapping | Nội dung |
|---|---|
| Tài liệu | `../07-production-readiness/Production-Evidence-Checklist.md` |
| Test | `TC-OPS-01..08`, `UAT-OPS-01..03` |

---

## 17. Future Wireframe Backlog

| Future screen | Ghi chú wireframe cần bổ sung khi mở scope |
|---|---|
| Moderation queue | Queue, target preview, reason, hide/restore, audit |
| Privacy center | Export/anonymize request, status timeline, download link expiry |
| Quiz builder/player | Question list, scoring, retry, result screen |
| Certificate viewer | Certificate preview, verification code, download |
| Review/rating | Rating form, review list, report review |
| Checkout/payment provider thật | Provider redirect, webhook status, refund admin |

---

## 18. Wireframe Coverage Summary

| Nhóm | Wireframe |
|---|---|
| Auth | WF-01, WF-02 |
| Catalog/enrollment | WF-03, WF-04 |
| Profile | WF-05 |
| Learner learning | WF-06, WF-07, WF-08 |
| Instructor authoring | WF-09, WF-14 |
| Messaging/support | WF-10, WF-11 |
| Notification | WF-12 |
| Admin/audit | WF-13 |
| Production evidence | WF-15 |
| Future scope | Backlog in section 17 |

---

*Phiên bản: 1.1 | Ngày cập nhật: 23/06/2026*
