export const typeDefs = /* GraphQL */ `
  scalar Date
  scalar JSON

  type ServerInfo {
    name: String!
    environment: String!
    requestId: String!
    time: Date!
    version: String!
    commitSha: String
    buildTime: Date
  }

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

  enum Role {
    admin
    instructor
    learner
  }

  enum CourseLevel {
    beginner
    intermediate
    advanced
  }

  enum CourseStatus {
    draft
    published
    archived
  }

  enum CourseCategory {
    technology
    business
    design
    marketing
    data_science
    language
    personal_development
    other
  }

  enum PriceType {
    free
    paid
    all
  }

  enum LessonType {
    video
    flashcard
    article
  }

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

  type UserListResult {
    users: [User!]!
    pagination: PaginationInfo!
  }

  type AuthPayload {
    user: User!
    accessToken: String!
  }

  type RefreshTokenPayload {
    accessToken: String!
  }

  type SuccessResponse {
    success: Boolean!
    message: String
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
    content: LessonContent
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

  type CourseListResult {
    courses: [Course!]!
    pagination: PaginationInfo!
  }

  type CourseStats {
    course_id: ID!
    enrollment_count: Int!
    active_count: Int!
    completed_count: Int!
    average_progress_percent: Float!
    lesson_count: Int!
    total_duration_min: Int!
  }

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

  input CreateCourseInput {
    title: String!
    description: String!
    level: CourseLevel!
    category: CourseCategory!
    price: Float = 0
    tags: [String!]
    thumbnail_url: String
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

  input AdminUserFilterInput {
    search: String
    role: Role
    is_active: Boolean
  }

  input AdminCourseFilterInput {
    search: String
    status: CourseStatus
    category: CourseCategory
    level: CourseLevel
    instructorId: ID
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

  input FlashcardInput {
    front: String!
    back: String!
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

  input CreateLessonInput {
    section_id: ID!
    title: String!
    type: LessonType!
    is_free_preview: Boolean
    duration_min: Float
    content: LessonContentInput!
  }

  input UpdateLessonInput {
    title: String
    is_free_preview: Boolean
    duration_min: Float
    content: LessonContentInput
  }

  enum PaymentSessionStatus {
    pending
    paid
    expired
    cancelled
  }

  enum EnrollmentStatus {
    active
    completed
    cancelled
  }

  enum TicketStatus {
    open
    in_progress
    resolved
    closed
  }

  enum TicketPriority {
    low
    medium
    high
    urgent
  }

  enum TicketCategory {
    technical
    billing
    content
    account
    other
  }

  enum NotificationType {
    enrollment
    message
    ticket_update
    course_complete
    system
  }

  enum MessageModerationStatus {
    visible
    hidden
    flagged
  }

  type Enrollment {
    _id: ID!
    course_id: ID!
    learner_id: ID!
    learner: User!
    course: Course!
    status: EnrollmentStatus!
    progress_percent: Float!
    completed_at: Date
    enrolled_at: Date!
    last_accessed_at: Date
    created_at: Date!
    updated_at: Date!
  }

  type EnrollmentListResult {
    enrollments: [Enrollment!]!
    pagination: PaginationInfo!
  }

  type PaymentSession {
    _id: ID!
    course_id: ID!
    learner_id: ID!
    amount: Int!
    currency: String!
    status: PaymentSessionStatus!
    expires_at: Date!
    paid_at: Date
    created_at: Date!
    updated_at: Date!
    course: Course!
    learner: User!
    enrollment: Enrollment
  }

  type PaymentResult {
    session: PaymentSession!
    enrollment: Enrollment!
  }

  type LessonProgressItem {
    _id: ID!
    lesson: Lesson!
    lesson_id: ID!
    is_completed: Boolean!
    last_position_sec: Int
    completed_at: Date
    updated_at: Date!
  }

  type LessonProgressResult {
    lessonProgress: LessonProgressItem!
    enrollment: Enrollment!
  }

  type SectionProgress {
    section: Section!
    lessons: [LessonProgressItem!]!
    completed_count: Int!
    total_count: Int!
  }

  type CourseProgressResult {
    enrollment: Enrollment!
    sections: [SectionProgress!]!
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

  type MessageListResult {
    messages: [Message!]!
    pagination: PaginationInfo!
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

  type SupportTicketListResult {
    tickets: [SupportTicket!]!
    pagination: PaginationInfo!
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
    created_at: Date!
  }

  type NotificationListResult {
    notifications: [Notification!]!
    pagination: PaginationInfo!
  }

  type AuditLog {
    _id: ID!
    actor: User
    actor_id: ID
    action: String!
    target_type: String!
    target_id: ID
    request_id: String
    ip: String
    user_agent: String
    metadata: JSON
    created_at: Date!
  }

  type AuditLogListResult {
    logs: [AuditLog!]!
    pagination: PaginationInfo!
  }

  type AdminUserSummary {
    total: Int!
    active: Int!
    inactive: Int!
    admin_count: Int!
    instructor_count: Int!
    learner_count: Int!
  }

  type AdminCourseSummary {
    total: Int!
    draft: Int!
    published: Int!
    archived: Int!
    free: Int!
    paid: Int!
  }

  type AdminTicketSummary {
    total: Int!
    open: Int!
    in_progress: Int!
    resolved: Int!
    closed: Int!
    urgent: Int!
  }

  type AdminAuditSummary {
    total_24h: Int!
    recent_logs: [AuditLog!]!
  }

  type AdminDashboardSummary {
    users: AdminUserSummary!
    courses: AdminCourseSummary!
    tickets: AdminTicketSummary!
    audit: AdminAuditSummary!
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
    actorId: ID
    action: String
    target_type: String
    target_id: ID
    date_from: Date
    date_to: Date
  }

  type Query {
    serverInfo: ServerInfo!
    me: User!
    getMyProfile: User!
    getAdminDashboardSummary: AdminDashboardSummary!
    getAllUsers(filter: AdminUserFilterInput, pagination: PaginationInput): UserListResult!
    getUserById(id: ID!): User
    getPublishedCourses(filter: CourseFilterInput, pagination: PaginationInput): CourseListResult!
    searchCourses(keyword: String!, pagination: PaginationInput): CourseListResult!
    getCourseById(id: ID!): Course
    getMyCourses(status: CourseStatus, pagination: PaginationInput): CourseListResult!
    getAllCoursesAdmin(filter: AdminCourseFilterInput, pagination: PaginationInput): CourseListResult!
    getCourseStats(courseId: ID!): CourseStats!
    getSectionsByCourse(courseId: ID!): [Section!]!
    getLessonsBySection(sectionId: ID!): [Lesson!]!
    getLessonById(id: ID!): Lesson
    getFreePreviewLesson(lessonId: ID!): Lesson
    getMyEnrollments(status: EnrollmentStatus, pagination: PaginationInput): EnrollmentListResult!
    getEnrollmentDetail(id: ID!): Enrollment
    checkEnrollment(courseId: ID!): Enrollment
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
    createSection(input: CreateSectionInput!): Section!
    updateSection(id: ID!, input: UpdateSectionInput!): Section!
    reorderSections(courseId: ID!, sectionIds: [ID!]!): [Section!]!
    deleteSection(id: ID!): SuccessResponse!
    createLesson(input: CreateLessonInput!): Lesson!
    updateLesson(id: ID!, input: UpdateLessonInput!): Lesson!
    reorderLessons(sectionId: ID!, lessonIds: [ID!]!): [Lesson!]!
    deleteLesson(id: ID!): SuccessResponse!
    enrollCourse(courseId: ID!): Enrollment!
    cancelEnrollment(enrollmentId: ID!): Enrollment!
    createPaymentSession(courseId: ID!): PaymentSession!
    confirmPaymentSession(id: ID!): PaymentResult!
    updateVideoPosition(enrollmentId: ID!, lessonId: ID!, positionSec: Int!): LessonProgressItem!
    markLessonComplete(enrollmentId: ID!, lessonId: ID!): LessonProgressResult!
    sendMessage(receiverId: ID!, courseId: ID!, content: String!): Message!
    markMessageRead(messageId: ID!): Message!
    createSupportTicket(input: CreateSupportTicketInput!): SupportTicket!
    assignTicket(ticketId: ID!, assignedTo: ID!): SupportTicket!
    resolveTicket(ticketId: ID!): SupportTicket!
    closeTicket(ticketId: ID!): SupportTicket!
    markNotificationRead(id: ID!): Notification!
    markAllNotificationsRead: SuccessResponse!
  }
`;
