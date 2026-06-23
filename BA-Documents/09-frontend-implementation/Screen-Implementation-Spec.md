# Screen Implementation Spec

> **Mục đích:** Bổ sung chi tiết triển khai cho 38 screens: data, actions, states và acceptance criteria.  
> **Nguồn:** `../05-ui-ux/Screen-List.md`, `Route-Map.md`, `GraphQL-Client-Spec.md`.

---

## 1. Screen State Contract

Mỗi screen phải xử lý:

| State | Requirement |
|---|---|
| Loading | Skeleton/spinner phù hợp layout, không nhảy layout |
| Empty | Có thông điệp và next action nếu có |
| Error | Message an toàn + retry hoặc CTA |
| Forbidden | 403 state nếu route/API bị từ chối |
| Success | Feedback rõ sau mutation |
| Dirty form | Cảnh báo khi rời trang nếu có dữ liệu chưa lưu |

---

## 2. Auth Screens

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-AUTH-01` Login | `login` | AuthCard, FormField, PasswordField, Button | Invalid credential, locked account, loading, redirect next |
| `SCR-AUTH-02` Register | `register` | AuthCard, FormField, PasswordField | Duplicate email, password validation, success redirect |
| `SCR-AUTH-03` Forgot | `forgotPassword` | Email form | Always show safe success message |
| `SCR-AUTH-04` Reset | `resetPassword` | Password form | Invalid/expired token, success go login |

---

## 3. Shared Screens

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-CMN-01` Home | `getPublishedCourses` | CourseGrid, CategoryTabs | Loading courses, empty catalog |
| `SCR-CMN-02` Search | `searchCourses`, filters | SearchInput, FilterBar, CourseGrid, Pagination | Debounced search, empty result, filter chips |
| `SCR-CMN-03` Course Detail | `getCourseById`, `checkEnrollment`, `enrollCourse`, `createPaymentSession` | CourseHero, CourseOutline, EnrollCTA | Locked lesson, free enroll, paid checkout CTA, re-enroll modal |
| `SCR-CMN-04` Profile | `getMyProfile`, `updateMyProfile`, avatar upload | ProfileForm, AvatarUpload | Dirty form, upload progress, server field error |
| `SCR-CMN-05` Notifications | `getMyNotifications` | NotificationList, Badge, EmptyState | Read/unread, mark all read, 90-day retention copy optional |

### 3.1 Payment MVP Screen

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-PAY-01` Mock Payment Checkout | `getPaymentSession`, `confirmPaymentSession` | PaymentSummary, CountdownTimer, PayButton, SuccessState | Pending countdown, expired session, processing, success grants enrollment |

---

## 4. Learner Screens

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-LRN-01` Dashboard | `getMyEnrollments` | KPI, CourseProgressCard, ContinueLearning | Empty first-time learner CTA to catalog |
| `SCR-LRN-02` My Courses | `getMyEnrollments(status)` | Tabs, CourseList | Active/completed/cancelled tabs |
| `SCR-LRN-03` Video Player | lesson/progress queries, `updateVideoPosition`, `markLessonComplete` | VideoPlayer, LessonOutline, CompleteButton | Save every 10s, complete only after 80% |
| `SCR-LRN-04` Flashcard | `getLessonById`, `markLessonComplete` | FlashcardDeck, LessonNav | Complete after user reaches final card or clicks complete |
| `SCR-LRN-05` Article | `getLessonById`, `markLessonComplete` | ArticleReader, CompleteButton | Preserve reading layout, complete CTA |
| `SCR-LRN-06` Progress | `getCourseProgress` | ProgressTree, LessonStatus | Show completed/current/locked |
| `SCR-LRN-07` Inbox | conversations/messages | ConversationList, MessageThread | Polling, unread badge, receiver mark read |
| `SCR-LRN-08` Create Ticket | `createSupportTicket` | TicketForm | Validation, success route to my tickets |
| `SCR-LRN-09` Ticket History | `getMyTickets` | TicketList, StatusBadge | Empty support state |

---

## 5. Instructor Screens

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-INS-01` Dashboard | `getMyCourses`, stats summary | KPI, CourseStatusList | Empty create course CTA |
| `SCR-INS-02` My Courses | `getMyCourses` | CourseTable/Cards, StatusTabs | Draft/published/archived filters |
| `SCR-INS-03` Create Course | `createCourse`, thumbnail upload | CourseForm, UploadField | Save draft, validation |
| `SCR-INS-04` Edit Course | `getCourseById`, `updateCourse` | CourseForm | Owner API handles forbidden |
| `SCR-INS-05` Content Manager | course/sections/lessons, reorder, publish | SectionAccordion, LessonList, PublishChecklist | Drag/drop + keyboard reorder fallback |
| `SCR-INS-06` Video Editor | `createLesson/updateLesson`, video upload | LessonForm, VideoUpload | Upload progress, attach URL after upload |
| `SCR-INS-07` Flashcard Editor | `createLesson/updateLesson` | FlashcardEditor | Minimum 2 cards |
| `SCR-INS-08` Article Editor | `createLesson/updateLesson` | RichTextEditor | Sanitize/preview, min 100 chars |
| `SCR-INS-09` Course Stats | `getCourseStats` | StatsCards, DropoffTable | Empty stats when no enrollment |
| `SCR-INS-10` Messages | conversation APIs | Inbox components | Course-scoped conversations |
| `SCR-INS-11` Create Ticket | `createSupportTicket` | TicketForm | Category/description validation |

---

## 6. Admin Screens

| Screen | Data/API | Components | States/Rules |
|---|---|---|---|
| `SCR-ADM-01` Dashboard | admin summaries | KPI, AlertList | Empty state when no incidents/tickets |
| `SCR-ADM-02` Users | `getAllUsers` | DataTable, FilterBar | Role/status filters, pagination |
| `SCR-ADM-03` User Detail | `getUserById`, role/active mutations | UserDetailPanel, ConfirmDialog | Prevent self-lock, audit note |
| `SCR-ADM-04` Courses | `getAllCoursesAdmin` | DataTable, FilterBar | Status/instructor/category filters |
| `SCR-ADM-05` Course Detail | `getCourseById`, `archiveCourse` | CourseAdminDetail, ConfirmDialog | Reason required for archive |
| `SCR-ADM-06` Tickets | `getAllTickets` | TicketTable, FilterBar | Priority/status filters |
| `SCR-ADM-07` Ticket Detail | ticket mutations | TicketWorkflow, AssigneeSelect | open -> in_progress -> resolved -> closed |
| `SCR-ADM-08` Audit Log | `getAuditLogs` | AuditTable, MetadataDrawer | Read-only, filter by actor/action/date |

---

## 7. Critical Screen Acceptance

| Screen | Must pass |
|---|---|
| Course Detail | Public sees preview, learner can enroll free, paid opens mock checkout |
| Mock Payment Checkout | Shows amount/countdown, expired blocks confirm, success creates enrollment |
| Learning Video | Saves position, completion gated by 80%, progress updates |
| Course Studio | Publish blocked with visible checklist if missing section/lesson |
| Admin Users | Role/lock actions require confirm and show audit cue |
| Ticket Detail | Closed state disables further actions |
| Notifications | Mark read updates badge count |

---

## 8. Screen QA Checklist

- [ ] Route and guard correct.
- [ ] API operations match GraphQL contract.
- [ ] Loading, empty, error, forbidden states present.
- [ ] Form validation and server error mapping present.
- [ ] Responsive layout checked mobile/tablet/desktop.
- [ ] Keyboard navigation works.
- [ ] Primary CTA matches screen purpose.
