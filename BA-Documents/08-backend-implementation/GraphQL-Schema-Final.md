# GraphQL Schema Final

> **Mục đích:** Cung cấp schema GraphQL đủ chi tiết để backend tạo typeDefs.  
> **Nguồn:** `../04-api-system/API-Contract-GraphQL.md`.

---

## 1. Root Schema

```graphql
schema {
  query: Query
  mutation: Mutation
}

scalar Date
scalar JSON
```

---

## 2. Enums

```graphql
enum Role { admin instructor learner }
enum CourseLevel { beginner intermediate advanced }
enum CourseStatus { draft published archived }
enum CourseCategory { technology business design marketing data_science language personal_development other }
enum LessonType { video flashcard article }
enum EnrollmentStatus { active completed cancelled }
enum TicketStatus { open in_progress resolved closed }
enum TicketPriority { low medium high urgent }
enum TicketCategory { technical billing content account other }
enum NotificationType { enrollment message ticket_update course_complete system }
enum MessageModerationStatus { visible hidden flagged }
enum PriceType { free paid all }
enum SortDirection { asc desc }
enum PaymentSessionStatus { pending paid expired cancelled }
```

---

## 3. Shared Types & Inputs

```graphql
type PaginationInfo {
  total: Int!
  page: Int!
  limit: Int!
  totalPages: Int!
  hasNextPage: Boolean!
  hasPrevPage: Boolean!
}

input PaginationInput {
  page: Int = 1
  limit: Int = 20
}

type SuccessResponse {
  success: Boolean!
  message: String
}
```

---

## 4. Core Types

```graphql
type User {
  _id: ID!
  full_name: String!
  email: String!
  avatar_url: String
  roles: [Role!]!
  bio: String
  is_active: Boolean!
  created_at: Date!
  updated_at: Date
}

type Course {
  _id: ID!
  title: String!
  description: String!
  thumbnail_url: String
  instructor: User!
  price: Float!
  level: CourseLevel!
  category: CourseCategory!
  tags: [String!]!
  status: CourseStatus!
  is_free_preview: Boolean!
  total_lessons: Int!
  total_duration_min: Int!
  enrollment_count: Int!
  sections: [Section!]
  created_at: Date!
  updated_at: Date!
}

type Section {
  _id: ID!
  course_id: ID!
  title: String!
  description: String
  order: Int!
  lessons: [Lesson!]
  lesson_count: Int!
  created_at: Date!
  updated_at: Date
}

type Lesson {
  _id: ID!
  section_id: ID!
  course_id: ID!
  title: String!
  type: LessonType!
  order: Int!
  is_free_preview: Boolean!
  duration_min: Float
  content: LessonContent!
  created_at: Date!
  updated_at: Date
}

union LessonContent = VideoContent | FlashcardContent | ArticleContent

type VideoContent {
  video_url: String!
  thumbnail_url: String
  duration_seconds: Int!
  transcript: String
}

type FlashcardContent {
  cards: [Flashcard!]!
}

type Flashcard {
  front: String!
  back: String!
}

type ArticleContent {
  body: String!
  reading_time_min: Int
}
```

---

## 5. Learning & Operations Types

```graphql
type Enrollment {
  _id: ID!
  learner: User!
  course: Course!
  status: EnrollmentStatus!
  progress_percent: Float!
  completed_at: Date
  enrolled_at: Date!
  last_accessed_at: Date
}

type PaymentSession {
  _id: ID!
  learner: User!
  course: Course!
  amount: Float!
  currency: String!
  status: PaymentSessionStatus!
  expires_at: Date!
  paid_at: Date
  created_at: Date!
  updated_at: Date
}

type PaymentResult {
  session: PaymentSession!
  enrollment: Enrollment!
}

type LessonProgressItem {
  _id: ID!
  lesson: Lesson!
  is_completed: Boolean!
  last_position_sec: Int
  completed_at: Date
  updated_at: Date!
}

type LessonProgressResult {
  lessonProgress: LessonProgressItem!
  enrollment: Enrollment!
}

type CourseProgressResult {
  enrollment: Enrollment!
  sections: [SectionProgress!]!
}

type SectionProgress {
  section: Section!
  lessons: [LessonProgressItem!]!
  completed_count: Int!
  total_count: Int!
}

type Message {
  _id: ID!
  sender: User!
  receiver: User!
  course: Course!
  content: String!
  is_read: Boolean!
  moderation_status: MessageModerationStatus!
  deleted_at: Date
  sent_at: Date!
}

type Conversation {
  partner: User!
  course: Course!
  last_message: Message!
  unread_count: Int!
}

type SupportTicket {
  _id: ID!
  created_by: User!
  subject: String!
  description: String!
  category: TicketCategory!
  status: TicketStatus!
  priority: TicketPriority!
  assigned_to: User
  resolved_at: Date
  created_at: Date!
  updated_at: Date!
}

type Notification {
  _id: ID!
  user: User!
  type: NotificationType!
  title: String!
  body: String!
  ref_id: ID
  ref_type: String
  is_read: Boolean!
  read_at: Date
  expires_at: Date
  created_at: Date!
}

type AuditLog {
  _id: ID!
  actor: User!
  action: String!
  target_type: String!
  target_id: ID!
  metadata: JSON
  ip_address: String
  user_agent: String
  request_id: String!
  created_at: Date!
}
```

---

## 6. Result Types

```graphql
type AuthPayload {
  user: User!
  accessToken: String!
}

type RefreshTokenPayload {
  accessToken: String!
}

type UserListResult {
  users: [User!]!
  pagination: PaginationInfo!
}

type CourseListResult {
  courses: [Course!]!
  pagination: PaginationInfo!
}

type EnrollmentListResult {
  enrollments: [Enrollment!]!
  pagination: PaginationInfo!
}

type MessageListResult {
  messages: [Message!]!
  pagination: PaginationInfo!
}

type SupportTicketListResult {
  tickets: [SupportTicket!]!
  pagination: PaginationInfo!
}

type NotificationListResult {
  notifications: [Notification!]!
  pagination: PaginationInfo!
}

type AuditLogListResult {
  auditLogs: [AuditLog!]!
  pagination: PaginationInfo!
}

type CourseStats {
  total_enrollments: Int!
  active_enrollments: Int!
  completed_enrollments: Int!
  avg_completion_percent: Float!
  lesson_drop_off: [LessonDropOff!]!
}

type LessonDropOff {
  lesson: Lesson!
  completion_rate: Float!
}
```

---

## 7. Inputs

```graphql
input RegisterInput {
  full_name: String!
  email: String!
  password: String!
}

input UpdateMyProfileInput {
  full_name: String
  bio: String
  avatar_url: String
}

input UserFilterInput {
  search: String
  role: Role
  is_active: Boolean
}

input CreateCourseInput {
  title: String!
  description: String!
  level: CourseLevel!
  category: CourseCategory!
  price: Float = 0
  tags: [String!]
}

input UpdateCourseInput {
  title: String
  description: String
  level: CourseLevel
  category: CourseCategory
  price: Float
  tags: [String!]
  thumbnail_url: String
  is_free_preview: Boolean
}

input CourseFilterInput {
  search: String
  category: CourseCategory
  level: CourseLevel
  priceType: PriceType = all
}

input CreateSectionInput {
  course_id: ID!
  title: String!
  description: String
}

input UpdateSectionInput {
  title: String
  description: String
}

input CreateLessonInput {
  section_id: ID!
  title: String!
  type: LessonType!
  is_free_preview: Boolean = false
  duration_min: Float
  content: LessonContentInput!
}

input UpdateLessonInput {
  title: String
  is_free_preview: Boolean
  duration_min: Float
  content: LessonContentInput
}

input LessonContentInput {
  video_url: String
  thumbnail_url: String
  duration_seconds: Int
  transcript: String
  cards: [FlashcardInput!]
  body: String
  reading_time_min: Int
}

input FlashcardInput {
  front: String!
  back: String!
}

input CreateSupportTicketInput {
  subject: String!
  description: String!
  category: TicketCategory!
}

input TicketFilterInput {
  status: TicketStatus
  priority: TicketPriority
  category: TicketCategory
  assigned_to: ID
}

input AuditLogFilterInput {
  actor_id: ID
  action: String
  target_type: String
  target_id: ID
  from: Date
  to: Date
}
```

---

## 8. Query

```graphql
type Query {
  me: User!
  getMyProfile: User!
  getAllUsers(filter: UserFilterInput, pagination: PaginationInput): UserListResult!
  getUserById(id: ID!): User

  getPublishedCourses(filter: CourseFilterInput, pagination: PaginationInput): CourseListResult!
  getCourseById(id: ID!): Course
  searchCourses(keyword: String!, pagination: PaginationInput): CourseListResult!
  getMyCourses(status: CourseStatus, pagination: PaginationInput): CourseListResult!
  getAllCoursesAdmin(filter: CourseFilterInput, status: CourseStatus, pagination: PaginationInput): CourseListResult!
  getCourseStats(courseId: ID!): CourseStats!

  getSectionsByCourse(courseId: ID!): [Section!]!
  getLessonsBySection(sectionId: ID!): [Lesson!]!
  getLessonById(id: ID!): Lesson
  getFreePreviewLesson(lessonId: ID!): Lesson

  getMyEnrollments(status: EnrollmentStatus, pagination: PaginationInput): EnrollmentListResult!
  getEnrollmentDetail(id: ID!): Enrollment
  checkEnrollment(courseId: ID!): Enrollment
  getCourseEnrollments(courseId: ID!, pagination: PaginationInput): EnrollmentListResult!
  getPaymentSession(id: ID!): PaymentSession
  getLessonProgress(enrollmentId: ID!, lessonId: ID!): LessonProgressItem
  getCourseProgress(enrollmentId: ID!): CourseProgressResult!

  getConversation(partnerId: ID!, courseId: ID!, pagination: PaginationInput): MessageListResult!
  getMyConversations: [Conversation!]!
  getUnreadMessageCount: Int!

  getMyTickets(pagination: PaginationInput): SupportTicketListResult!
  getTicketById(id: ID!): SupportTicket
  getAllTickets(filter: TicketFilterInput, pagination: PaginationInput): SupportTicketListResult!

  getMyNotifications(pagination: PaginationInput): NotificationListResult!
  getUnreadNotificationCount: Int!

  getAuditLogs(filter: AuditLogFilterInput, pagination: PaginationInput): AuditLogListResult!
  getAuditLogById(id: ID!): AuditLog
}
```

---

## 9. Mutation

```graphql
type Mutation {
  register(input: RegisterInput!): AuthPayload!
  login(email: String!, password: String!): AuthPayload!
  logout: SuccessResponse!
  refreshToken: RefreshTokenPayload!
  forgotPassword(email: String!): SuccessResponse!
  resetPassword(token: String!, newPassword: String!): SuccessResponse!
  changePassword(currentPassword: String!, newPassword: String!): SuccessResponse!

  updateMyProfile(input: UpdateMyProfileInput!): User!
  updateUserRole(userId: ID!, roles: [Role!]!): User!
  toggleUserActive(userId: ID!, isActive: Boolean!): User!

  createCourse(input: CreateCourseInput!): Course!
  updateCourse(id: ID!, input: UpdateCourseInput!): Course!
  publishCourse(id: ID!): Course!
  archiveCourse(id: ID!, reason: String): Course!
  deleteCourse(id: ID!): SuccessResponse!

  createSection(input: CreateSectionInput!): Section!
  updateSection(id: ID!, input: UpdateSectionInput!): Section!
  reorderSections(courseId: ID!, sectionIds: [ID!]!): [Section!]!
  deleteSection(id: ID!): SuccessResponse!

  createLesson(input: CreateLessonInput!): Lesson!
  updateLesson(id: ID!, input: UpdateLessonInput!): Lesson!
  reorderLessons(sectionId: ID!, lessonIds: [ID!]!): [Lesson!]!
  deleteLesson(id: ID!): SuccessResponse!

  enrollCourse(courseId: ID!): Enrollment!
  createPaymentSession(courseId: ID!): PaymentSession!
  confirmPaymentSession(id: ID!): PaymentResult!
  cancelEnrollment(enrollmentId: ID!): Enrollment!
  markLessonComplete(enrollmentId: ID!, lessonId: ID!): LessonProgressResult!
  updateVideoPosition(enrollmentId: ID!, lessonId: ID!, positionSec: Int!): LessonProgressItem!

  sendMessage(receiverId: ID!, courseId: ID!, content: String!): Message!
  markMessageRead(messageId: ID!): Message!

  createSupportTicket(input: CreateSupportTicketInput!): SupportTicket!
  assignTicket(ticketId: ID!, assignedTo: ID!): SupportTicket!
  resolveTicket(ticketId: ID!): SupportTicket!
  closeTicket(ticketId: ID!): SupportTicket!

  markNotificationRead(id: ID!): Notification!
  markAllNotificationsRead: SuccessResponse!
}
```

---

## 10. Resolver Notes

| Type field | Resolver |
|---|---|
| `Course.instructor` | `userLoader.load(parent.instructor_id)` |
| `Course.sections` | Query sections by course, sorted order |
| `Section.lessons` | Query lessons by section, sorted order |
| `Enrollment.learner` | `userLoader.load(parent.learner_id)` |
| `Enrollment.course` | `courseLoader.load(parent.course_id)` |
| `Message.sender/receiver` | `userLoader` |
| `SupportTicket.created_by/assigned_to` | `userLoader` |
| `AuditLog.actor` | `userLoader` |

Locked lesson rule:
- Public course detail may return lesson metadata.
- Full lesson content only for enrolled learner, owner instructor, admin, or free preview.
