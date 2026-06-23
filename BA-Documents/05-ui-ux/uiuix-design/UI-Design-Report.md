# Báo Cáo Cảm Hứng Thiết Kế (Design Inspiration Report)

> **Phạm vi:** Microlearning App - Profile 2  
> **Artifact đi kèm:** `index.html`  
> **Mục tiêu:** Chuyển phần giao diện từ mô tả wireframe sang chuẩn thiết kế có thể triển khai, kiểm thử và đối chiếu với business rules.
> **Phiên bản:** 1.1 | Ngày cập nhật: 23/06/2026

---

## 1. Tổng Quan

Microlearning App là hệ thống học tập vi mô cho 3 nhóm người dùng chính: Learner, Instructor và Admin. Ở Profile 2, tài liệu UI mở rộng thêm các vai trò vận hành để phản ánh đúng quyền trong hệ thống: Guest, Learner, Instructor, Content Moderator, Support Staff, Admin và System.

Định hướng UI đề xuất:

| Nguyên tắc | Cách áp dụng |
|---|---|
| Học nhanh, thao tác ngắn | Mỗi màn hình ưu tiên 1 hành động chính: tiếp tục học, publish khóa học, xử lý ticket, hoặc xem báo cáo. |
| Phân vai rõ | Sidebar, màu module và trạng thái CTA thay đổi theo actor hiện tại. |
| Quyết định có bằng chứng | Publish, archive, khóa user, gán ticket đều cần hiển thị điều kiện, trạng thái và cảnh báo trước khi thực hiện. |
| GraphQL-first UI | Mỗi màn hình bám theo query/mutation đã định nghĩa trong `../../04-api-system/API-Contract-GraphQL.md`. |
| Accessible by default | Màu, focus state, target size và thông báo lỗi phải đạt hướng WCAG 2.2 AA. |

File HTML mẫu `index.html` minh họa 5 vùng UI trọng yếu: Learner Dashboard, Learning View, Instructor Studio, Admin Console và Design System.

---

## 2. Phân Tích Xu Hướng (2024-2026)

| Xu hướng | Ý nghĩa với Microlearning App | Quyết định thiết kế |
|---|---|---|
| Role-aware SaaS dashboards | SaaS hiện đại tách rõ workspace, module và quyền truy cập. | Dùng sidebar cố định, topbar tìm kiếm, role tabs và badge trạng thái. |
| Dense but calm UI | Công cụ vận hành cần nhiều dữ liệu nhưng không được rối. | Dùng bảng, filter chip, progress bar, KPI compact thay vì hero marketing. |
| AI-ready learning surfaces | Giao diện học tập cần sẵn chỗ cho gợi ý, tóm tắt, transcript và next best lesson. | Learning View có vùng "next lesson", transcript, completion rule và locked lesson. |
| Design tokens | Frontend cần biến thiết kế để mở rộng nhanh. | Chuẩn hóa color, spacing, typography, radius, shadow, status token. |
| Accessibility as product quality | WCAG 2.2 nhấn mạnh target size, focus, authentication accessible và thao tác không phụ thuộc kéo thả. | Mọi control có focus ring, text lỗi rõ, drag-and-drop phải có fallback reorder. |
| API contract-driven UI | GraphQL UI nên có state loading, empty, error và permission denied theo từng operation. | Mỗi màn hình mapping sang query/mutation, error code và business rule tương ứng. |

---

## 2. Ma Trận Actor & Quyền (7 Actors - Profile 2)

Profile 2 mở rộng actor để dễ thiết kế UI vận hành, dù MVP có thể chỉ triển khai 3 role chính.

| Actor | Mô tả | Quyền UI chính | Không được làm |
|---|---|---|---|
| Guest | Người chưa đăng nhập | Xem home, tìm kiếm course published, xem course detail, free preview, đăng ký tài khoản | Học bài đầy đủ, nhắn tin, tạo ticket có liên kết tài khoản |
| Learner | Học viên | Enroll free course, học lesson, lưu tiến độ, nhắn Instructor, tạo ticket, xem notification | Publish course, xem dữ liệu learner khác, quản trị user |
| Instructor | Giảng viên | Tạo/sửa course của mình, quản lý section/lesson, xem thống kê course, trả lời learner, tạo ticket | Sửa course người khác, khóa user, xem audit toàn hệ thống |
| Content Moderator | Kiểm duyệt nội dung | Xem course chờ duyệt, flag nội dung, yêu cầu chỉnh sửa, archive nội dung vi phạm | Đổi role user, xem dữ liệu tài chính, xử lý ticket kỹ thuật |
| Support Staff | Nhân sự hỗ trợ | Xem/gán/xử lý ticket, phản hồi user, xem thông tin tối thiểu của user liên quan | Publish course, thay đổi role, khóa tài khoản |
| Admin | Quản trị viên | Quản lý user, course, ticket, audit log, role, trạng thái hệ thống | Tự khóa tài khoản của mình, sửa tiến độ học riêng tư nếu không có lý do audit |
| System | Tác nhân tự động | Gửi notification, ghi audit log, tính progress, khóa rate-limit | Thực hiện hành động không có trigger hoặc không có audit |

### Ma Trận Quyền Theo Module

| Module | Guest | Learner | Instructor | Moderator | Support | Admin | System |
|---|---:|---:|---:|---:|---:|---:|---:|
| Auth | R/C | R/U | R/U | R/U | R/U | R/U | Token lifecycle |
| Course Catalog | R | R | R | R | R | CRUD/Admin | Indexing |
| Course Authoring | - | - | CRUD own | Review | - | CRUD/Admin | Audit |
| Learning | Preview | CRUD own progress | R analytics own course | R flagged only | R ticket context | R/Admin | Progress calc |
| Messaging | - | CRUD own | CRUD own | - | R ticket-linked | R audit-limited | Notification |
| Support Ticket | - | CRUD own | CRUD own | R linked | CRUD assigned | CRUD all | SLA notification |
| User Management | - | U own | U own | R limited | R limited | CRUD/Admin | Audit |
| Audit Log | - | - | - | R relevant | R ticket events | R all | C |

Ký hiệu: `R` = xem, `C` = tạo, `U` = cập nhật, `D` = xóa hoặc đóng/khóa.

---

## 3. Hệ Thống Màu Đề Xuất Mở Rộng

### 3.1 Palette Cốt Lõi

| Token | Màu | Vai trò |
|---|---|---|
| `--color-primary-600` | `#2563EB` | CTA chính, link, trạng thái active |
| `--color-primary-50` | `#EFF6FF` | Nền nhẹ cho Learner và selected state |
| `--color-ink-900` | `#111827` | Heading, label quan trọng |
| `--color-ink-700` | `#374151` | Body text |
| `--color-ink-500` | `#6B7280` | Metadata, helper text |
| `--color-surface` | `#FFFFFF` | Card, panel, modal |
| `--color-canvas` | `#F7F8FA` | Nền ứng dụng |
| `--color-border` | `#DDE3EA` | Border field, table, divider |

### 3.2 Palette Bổ Sung (SaaS Extended)

| Nhóm | Token | Màu | Dùng cho |
|---|---|---|---|
| Success | `--success-600` | `#16A34A` | Hoàn thành lesson, ticket resolved |
| Success bg | `--success-50` | `#F0FDF4` | Badge completed |
| Warning | `--warning-600` | `#D97706` | Draft, pending, warning publish |
| Warning bg | `--warning-50` | `#FFFBEB` | Banner rule chưa đạt |
| Danger | `--danger-600` | `#DC2626` | Khóa user, xóa draft, lỗi validation |
| Danger bg | `--danger-50` | `#FEF2F2` | Inline error, destructive alert |
| Learner | `--actor-learner` | `#2563EB` | Dashboard học viên, progress |
| Instructor | `--actor-instructor` | `#7C3AED` | Course studio, authoring |
| Admin | `--actor-admin` | `#0F766E` | Admin console, audit |
| Support | `--actor-support` | `#EA580C` | Ticket, SLA, priority |
| Moderator | `--actor-moderator` | `#0891B2` | Review, content quality |

Quy tắc dùng màu:

| Quy tắc | Mô tả |
|---|---|
| Không dùng màu làm tín hiệu duy nhất | Badge phải có text: `Draft`, `Published`, `Locked`, `Resolved`. |
| CTA chính chỉ 1 trên mỗi vùng tác vụ | Ví dụ Learning View chỉ có `Mark complete` là primary. |
| Màu actor không thay thế màu trạng thái | `Instructor` là tím, nhưng lỗi vẫn dùng đỏ và thành công vẫn dùng xanh lá. |

---

## 4. Hệ Thống Typography Đề Xuất

Font stack:

```css
font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

| Token | Size | Line-height | Weight | Dùng cho |
|---|---:|---:|---:|---|
| `text-xs` | 12px | 16px | 500 | Badge, helper, table metadata |
| `text-sm` | 14px | 20px | 400/500 | Body nhỏ, menu, form field |
| `text-md` | 16px | 24px | 400/600 | Body chính, label card |
| `text-lg` | 19px | 28px | 600 | Card title, section heading |
| `text-xl` | 23px | 32px | 700 | Page title phụ |
| `text-2xl` | 28px | 36px | 700 | Page title chính |
| `text-3xl` | 33px | 40px | 800 | Dashboard title khi cần nhấn mạnh |

### 4.2 Thang Đo Typography (8px base, ratio 1.2 Major Second cho tính chặt chẽ)

Thang đo dùng `base = 16px`, ratio `1.2`, làm tròn về số dễ chia theo 4/8 để layout ổn định:

| Cấp | Công thức gần đúng | Token | Kích thước |
|---|---|---|---:|
| -2 | `16 / 1.2 / 1.2` | `text-xs` | 12px |
| -1 | `16 / 1.2` | `text-sm` | 14px |
| 0 | `16` | `text-md` | 16px |
| 1 | `16 * 1.2` | `text-lg` | 19px |
| 2 | `16 * 1.2^2` | `text-xl` | 23px |
| 3 | `16 * 1.2^3` | `text-2xl` | 28px |
| 4 | `16 * 1.2^4` | `text-3xl` | 33px |

Quy tắc:

| Bối cảnh | Quy tắc typography |
|---|---|
| Sidebar | 14px, 500, không dùng heading lớn. |
| Table | Header 12px uppercase, cell 14px. |
| Dashboard KPI | Số liệu 28px, label 12-14px. |
| Form | Label 13-14px, input 14-16px, error 13px. |

---

## 5. Hệ Thống Khoảng Cách (8px Grid)

### 5.1 Các Token Khoảng Cách

| Token | Giá trị | Dùng cho |
|---|---:|---|
| `space-1` | 4px | Icon gap nhỏ, border offset |
| `space-2` | 8px | Gap trong button, badge |
| `space-3` | 12px | Padding input nhỏ |
| `space-4` | 16px | Padding card compact |
| `space-5` | 20px | Gap cụm form |
| `space-6` | 24px | Padding panel, toolbar |
| `space-8` | 32px | Khoảng cách giữa section |
| `space-10` | 40px | Page top/bottom |
| `space-12` | 48px | Desktop layout gap lớn |

### 5.2 Lưới Bố Cục (Layout Grid)

| Viewport | Sidebar | Content grid | Gutter | Ghi chú |
|---|---:|---|---:|---|
| Mobile `< 768px` | Hidden/drawer | 4 columns | 16px | Bottom nav hoặc drawer cho learner. |
| Tablet `768-1199px` | 72px collapsed | 8 columns | 20px | Chỉ icon + tooltip ở sidebar. |
| Desktop `>= 1200px` | 264px fixed | 12 columns | 24px | Layout chính cho Admin/Instructor. |
| Wide `>= 1440px` | 280px fixed | 12 columns max 1440px | 24px | Không kéo card quá rộng, tăng whitespace. |

Quy tắc:

| Thành phần | Kích thước đề xuất |
|---|---|
| Topbar | 64px cao |
| Sidebar item | 40px cao, padding 12px |
| Button | 40px default, 32px compact, 48px touch-heavy |
| Input | 40px default, 44px mobile |
| Card radius | 8px |
| Modal width | 480px nhỏ, 720px form dài, 960px bảng |

---

## 6. Hệ Thống Trạng Thái Component

| Component | Default | Hover | Focus | Disabled | Error | Loading |
|---|---|---|---|---|---|---|
| Button primary | Blue bg, white text | Blue darker | 2px focus ring | Gray bg, muted text | Không áp dụng | Spinner + label giữ nguyên chiều rộng |
| Button danger | Red text/bg nhẹ | Red bg đậm hơn | Red focus ring | Gray | Confirm modal | Spinner |
| Card course | Border neutral | Border primary + shadow nhẹ | Focus ring nếu clickable | Opacity 60% | Banner lỗi trên card | Skeleton image/title |
| Table row | White | Canvas bg | Row outline | Muted | Inline row error | Skeleton row |
| Badge | Status bg nhẹ | Không hover nếu không click | Không focus | Muted | Danger token | Không áp dụng |
| Toast | Info/success/error | Pause on hover | Close button focus | Không áp dụng | Error toast | Progress bar |

### 6.1 Nút Hành Động

| Loại nút | Khi dùng | Ví dụ |
|---|---|---|
| Primary | Hành động chính của màn hình | `Tiếp tục học`, `Publish`, `Resolve ticket` |
| Secondary | Hành động phụ | `Xem chi tiết`, `Lưu nháp` |
| Tertiary/icon | Công cụ nhanh | Search, filter, sort, more menu |
| Danger | Hành động phá hủy hoặc khóa | `Khóa tài khoản`, `Xóa draft` |

### 6.2 Ô Nhập Liệu (Input Field)

| Trạng thái | UI bắt buộc |
|---|---|
| Empty | Label rõ, placeholder chỉ là gợi ý, không thay label. |
| Typing | Border primary nhẹ, không đổi layout. |
| Focus | Focus ring 2px, đủ tương phản. |
| Valid | Không cần icon nếu không có giá trị nghiệp vụ. |
| Error | Border danger, text lỗi bên dưới, giữ nguyên chiều cao tối thiểu. |
| Disabled | Nền xám nhạt, tooltip hoặc helper giải thích vì sao không sửa được. |
| Read-only | Nền trắng, icon lock nhỏ, copy được nội dung. |

Ví dụ validation:

| Field | Rule | Message |
|---|---|---|
| Email | Format email, unique khi register | `Email không hợp lệ` hoặc `Email đã được sử dụng` |
| Password | Tối thiểu 8 ký tự | `Mật khẩu cần tối thiểu 8 ký tự` |
| Course title | 10-200 ký tự | `Tiêu đề khóa học cần từ 10 đến 200 ký tự` |
| Video file | mp4/webm, <= 500MB | `Video phải là MP4 hoặc WebM và không vượt quá 500MB` |

### 6.3 Danh Mục Menu (Sidebar Item)

| Trạng thái | Quy tắc |
|---|---|
| Default | Icon 20px, label 14px, text ink-700. |
| Active | Background actor-50, left border hoặc icon màu actor, text 600. |
| Hover | Background canvas, không làm layout nhảy. |
| Disabled | Opacity 50%, cursor not-allowed, tooltip nêu điều kiện. |
| Has notification | Badge số ở cuối item, max hiển thị `99+`. |
| Permission hidden | Ẩn item hoàn toàn nếu actor không có quyền. |

---

## 7. Hệ Thống Icon

| Nhóm icon | Gợi ý icon | Dùng cho |
|---|---|---|
| Learning | Play, BookOpen, Layers, CheckCircle | Lesson video, article, flashcard, completed |
| Authoring | Pencil, Upload, GripVertical, Eye | Sửa course, upload video, reorder, preview |
| Admin | Shield, Users, Lock, FileClock | User management, permission, audit |
| Messaging | MessageSquare, Bell, Inbox | Chat, notification, conversation |
| Support | LifeBuoy, AlertTriangle, Timer | Ticket, priority, SLA |
| Navigation | Home, Search, Settings, MoreHorizontal | Sidebar và toolbar |

Quy tắc icon:

| Quy tắc | Mô tả |
|---|---|
| Kích thước | 16px trong table, 20px trong sidebar/button, 24px trong empty state. |
| Stroke | 1.75-2px, cùng thư viện để tránh lệch phong cách. |
| Tooltip | Icon-only button luôn có tooltip. |
| Không dùng icon thay text nghiệp vụ | Trạng thái quan trọng phải có cả icon và nhãn. |

---

## 8. Ánh Xạ Thiết Kế -> Phân Hệ Hệ Thống

| Phân hệ | Màn hình | Query/Mutation chính | UI state cần có |
|---|---|---|---|
| Auth | Login, Register, Forgot Password | `login`, `register`, `forgotPassword`, `resetPassword` | loading, invalid credential, locked account |
| Catalog | Home, Search, Course Detail | `getPublishedCourses`, `searchCourses`, `getCourseById`, `createPaymentSession` | empty result, filter applied, paid checkout CTA |
| Learning | Learner Dashboard, Player, Progress | `getMyEnrollments`, `getLessonById`, `markLessonComplete` | lesson locked, saved position, completed |
| Authoring | Course Studio, Lesson Editor | `createCourse`, `updateCourse`, `publishCourse`, `reorderLessons` | draft, validation, publish blocked |
| Messaging | Inbox, Conversation | `getConversation`, `sendMessage`, `markMessageRead` | unread, sending, receiver-only read |
| Support | Ticket list/detail | `createSupportTicket`, `assignTicket`, `resolveTicket`, `closeTicket` | priority, SLA, closed final |
| Admin | User, Course, Audit | `getAllUsers`, `toggleUserActive`, `getAuditLogs` | role guard, destructive confirm, audit trace |
| Upload | Avatar, Thumbnail, Video | REST upload endpoints | progress, file invalid, upload failed |

---

## 9. Nguồn Cảm Hứng & Tham Khảo

| Nguồn | Cách áp dụng |
|---|---|
| [Material Design 3](https://m3.material.io/) | Component states, navigation, surface hierarchy, motion restraint. |
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | Accessibility target: focus visible, target size, error identification, accessible authentication. |
| [GraphQL over HTTP](https://graphql.github.io/graphql-over-http/draft/) | UI client thống nhất gọi GraphQL qua `/graphql`, xử lý response envelope và error extensions. |
| [OWASP GraphQL Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/GraphQL_Cheat_Sheet.html) | UI cần tôn trọng pagination, rate limit, error message an toàn và không gọi query quá sâu. |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | Clarity, hierarchy, feedback tức thời, form có trạng thái rõ. |
| [Atlassian Design System](https://atlassian.design/) | Bảng, trạng thái ticket, workflow admin và mật độ thông tin SaaS. |
| [IBM Carbon Design System](https://carbondesignsystem.com/) | Data table, form validation, design token, accessibility. |

---

## 10. Tổng Kết & Định Hướng Tiếp Theo

Tài liệu UI/UX Profile 2 đã bổ sung lớp quyết định còn thiếu giữa wireframe và implementation:

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Design tokens | Đã đề xuất | Cần chuyển thành CSS variables hoặc Tailwind config. |
| Actor & permission matrix | Đã bổ sung | MVP có thể dùng 3 role, nhưng Profile 2 đã sẵn cho mở rộng vận hành. |
| Component states | Đã định nghĩa | Cần đồng bộ trong React component library. |
| API-to-UI mapping | Đã có | Cần test UI với error code trong `../../04-api-system/API-Contract-GraphQL.md`. |
| HTML preview | Đã tạo | File `index.html` có thể mở trực tiếp bằng browser. |

Next steps:

| Bước | Việc cần làm |
|---|---|
| 1 | Chuyển token trong báo cáo thành `tokens.css` hoặc Tailwind theme. |
| 2 | Tạo component spec cho Button, Input, Table, Modal, Toast, Sidebar. |
| 3 | Tạo prototype chi tiết cho 5 màn hình critical path: Login, Course Detail, Learning View, Course Studio, Admin User Detail. |
| 4 | Viết test UI theo trạng thái: loading, empty, error, forbidden, disabled, success. |
| 5 | Kiểm tra contrast, keyboard navigation và mobile layout trước khi code production. |

---

## 11. Ánh Xạ Module -> Actor -> Màu Sắc (19 Screens)

| # | Screen | Module | Actor chính | Color token | Primary action |
|---:|---|---|---|---|---|
| 1 | `SCR-AUTH-01` Login | Auth | Guest | `--color-primary-600` | Đăng nhập |
| 2 | `SCR-AUTH-02` Register | Auth | Guest | `--color-primary-600` | Tạo tài khoản |
| 3 | `SCR-CMN-01` Home | Catalog | Guest/Learner | `--actor-learner` | Khám phá khóa học |
| 4 | `SCR-CMN-02` Search Courses | Catalog | Guest/Learner | `--actor-learner` | Lọc/tìm khóa học |
| 5 | `SCR-CMN-03` Course Detail | Catalog/Enroll | Learner | `--actor-learner` | Đăng ký học |
| 6 | `SCR-CMN-04` Profile | Account | All signed-in | `--color-primary-600` | Cập nhật hồ sơ |
| 7 | `SCR-CMN-05` Notifications | Notification | All signed-in | `--color-primary-600` | Đánh dấu đã đọc |
| 8 | `SCR-LRN-01` Learner Dashboard | Learning | Learner | `--actor-learner` | Tiếp tục học |
| 9 | `SCR-LRN-03` Video Player | Learning | Learner | `--actor-learner` | Đánh dấu hoàn thành |
| 10 | `SCR-LRN-06` Course Progress | Learning | Learner | `--success-600` | Xem bài tiếp theo |
| 11 | `SCR-LRN-07` Learner Inbox | Messaging | Learner | `--actor-support` | Gửi tin nhắn |
| 12 | `SCR-LRN-08` Create Ticket | Support | Learner | `--actor-support` | Gửi yêu cầu |
| 13 | `SCR-INS-01` Instructor Dashboard | Authoring | Instructor | `--actor-instructor` | Xem khóa học |
| 14 | `SCR-INS-03` Create Course | Authoring | Instructor | `--actor-instructor` | Lưu nháp |
| 15 | `SCR-INS-05` Manage Content | Authoring | Instructor | `--actor-instructor` | Publish |
| 16 | `SCR-INS-09` Course Analytics | Analytics | Instructor | `--actor-instructor` | Xem drop-off |
| 17 | `SCR-ADM-01` Admin Dashboard | Admin | Admin | `--actor-admin` | Xem cảnh báo |
| 18 | `SCR-ADM-02` User Management | Admin/User | Admin | `--actor-admin` | Khóa/mở user |
| 19 | `SCR-ADM-06` Ticket Management | Support/Admin | Admin/Support | `--actor-support` | Gán/xử lý ticket |

---

## 12.2 Business Rules Phản Ánh Trong UI (Profile 2)

| Business rule | UI phản ánh | Component chịu trách nhiệm | API/error liên quan |
|---|---|---|---|
| `BR-AUTH-05` Tài khoản bị khóa không được đăng nhập | Login hiển thị lỗi rõ, không chuyển dashboard | Login form, toast | `ACCOUNT_LOCKED`, `UNAUTHENTICATED` |
| `BR-ROLE-05` Actor không có quyền không được truy cập | Ẩn menu không có quyền, route guard trả màn hình 403 | Sidebar, route guard | `FORBIDDEN` |
| `BR-COURSE-04` Course chỉ publish khi có section | Nút Publish disabled, tooltip nêu thiếu section | Publish checklist | `COURSE_HAS_NO_SECTION` |
| `BR-COURSE-05` Course chỉ publish khi có lesson | Publish checklist báo thiếu lesson | Course Studio | `COURSE_HAS_NO_LESSON` |
| `BR-LESSON-06` Lesson không free preview cần enrollment | Lesson item hiển thị lock, CTA đăng ký | Course outline | `ENROLLMENT_REQUIRED` |
| `BR-ENROLL-07` Re-enroll sau hủy | CTA `Đăng ký lại`, modal báo tiến độ sẽ reset | Course detail, enrollment card | `enrollCourse` |
| Paid course MVP | Nút đăng ký trả phí mở checkout mô phỏng, hiển thị số tiền và countdown | Course detail/Payment checkout | `PAYMENT_SESSION_EXPIRED` khi session hết hạn |
| `BR-PROGRESS-03` Video xem >=80% mới hoàn thành | Nút `Đánh dấu hoàn thành` chỉ hiện khi đủ điều kiện | Video player | `LESSON_NOT_ELIGIBLE` |
| `BR-MSG-05` Chỉ receiver được mark read | Chỉ cuộc hội thoại nhận được mới auto-mark-read | Inbox | `FORBIDDEN` |
| `BR-TICKET-07` Ticket closed không mở lại | Ticket detail khóa action sau khi `closed` | Ticket workflow | `TICKET_CLOSED_FINAL` |
| `BR-OPS-03` Hành động admin phải audit | Confirm modal hiển thị hành động sẽ được ghi log | Admin destructive modal | `getAuditLogs` |
| `BR-OPS-08` UI phải accessible | Focus ring, label, error text, target size tối thiểu | Design system | WCAG 2.2 AA checklist |

---

## Phụ Lục: Checklist UI Chặt Chẽ Trước Khi Triển Khai

| Kiểm tra | Done khi |
|---|---|
| Permission | Không actor nào thấy menu/action ngoài quyền. |
| Loading | Mỗi query có skeleton hoặc loading compact. |
| Empty | Danh sách rỗng có next action rõ. |
| Error | Error code GraphQL map ra thông báo an toàn, không lộ stack trace. |
| Disabled reason | Nút disabled quan trọng có helper hoặc tooltip. |
| Responsive | 19 screen trọng yếu chạy tốt ở mobile, tablet, desktop. |
| Keyboard | Tất cả form, table action, modal, sidebar dùng được bằng keyboard. |
| Audit | Hành động admin có confirm và lý do ghi log khi cần. |
