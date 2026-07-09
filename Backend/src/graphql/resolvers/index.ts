import { GraphQLScalarType, Kind, type ValueNode } from "graphql";
import { env } from "../../config/env";
import { getReleaseMetadata } from "../../config/release";
import {
  changePassword,
  forgotPassword,
  login,
  logout,
  refreshToken,
  register,
  resetPassword
} from "../../modules/auth/auth.service";
import { requireAuth } from "../../modules/auth/auth.guards";
import {
  confirmPaymentSession as confirmPaymentSessionService,
  createPaymentSession as createPaymentSessionService,
  getPaymentSession as getPaymentSessionService
} from "../../modules/payments/payment-session.service";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import type { AuditLogDocument } from "../../models/AuditLog.model";
import {
  EnrollmentModel,
  type EnrollmentDocument,
  type EnrollmentStatus
} from "../../models/Enrollment.model";
import type { MessageDocument } from "../../models/Message.model";
import type { NotificationDocument } from "../../models/Notification.model";
import type { LessonDocument } from "../../models/Lesson.model";
import type { PaymentSessionDocument } from "../../models/PaymentSession.model";
import type { SectionDocument } from "../../models/Section.model";
import type { SupportTicketDocument } from "../../models/SupportTicket.model";
import { UserModel } from "../../models/User.model";
import { getAdminDashboardSummary as getAdminDashboardSummaryService } from "../../modules/admin/admin-dashboard.service";
import {
  getAuditLogById as getAuditLogByIdService,
  getAuditLogs as getAuditLogsService
} from "../../modules/audit/audit.service";
import type { AuditLogFilterInput } from "../../modules/audit/audit.types";
import {
  archiveCourse as archiveCourseService,
  createCourse as createCourseService,
  getAllCoursesAdmin as getAllCoursesAdminService,
  getCourseById as getCourseByIdService,
  getCourseStats as getCourseStatsService,
  getMyCourses as getMyCoursesService,
  getPublishedCourses as getPublishedCoursesService,
  publishCourse as publishCourseService,
  resolveCourseInstructor,
  resolveCourseSections,
  searchCourses as searchCoursesService,
  updateCourse as updateCourseService
} from "../../modules/courses/course.service";
import {
  createSection as createSectionService,
  deleteSection as deleteSectionService,
  getSectionsByCourse as getSectionsByCourseService,
  reorderSections as reorderSectionsService,
  updateSection as updateSectionService
} from "../../modules/sections/section.service";
import type { CreateSectionInput, UpdateSectionInput } from "../../modules/sections/section.types";
import {
  createLesson as createLessonService,
  deleteLesson as deleteLessonService,
  getFreePreviewLesson as getFreePreviewLessonService,
  getLessonById as getLessonByIdService,
  getLessonsBySection as getLessonsBySectionService,
  reorderLessons as reorderLessonsService,
  resolveLessonContent,
  updateLesson as updateLessonService
} from "../../modules/lessons/lesson.service";
import type {
  CreateLessonInput,
  LessonContent,
  UpdateLessonInput
} from "../../modules/lessons/lesson.types";
import { getSectionLessonCount } from "../../modules/lessons/lesson-metrics.service";
import type {
  AdminCourseFilterInput,
  CourseFilterInput,
  CreateCourseInput,
  PaginationInput,
  UpdateCourseInput
} from "../../modules/courses/course.types";
import type { CourseStatus } from "../../modules/courses/course.constants";
import {
  getAllUsers as getAllUsersService,
  getUserById as getUserByIdService,
  toggleUserActive as toggleUserActiveService,
  updateUserRole as updateUserRoleService
} from "../../modules/users/admin-user.service";
import type { AdminUserFilterInput } from "../../modules/users/admin-user.types";
import { getMyProfile, updateMyProfile } from "../../modules/users/profile.service";
import {
  cancelEnrollment as cancelEnrollmentService,
  checkEnrollment as checkEnrollmentService,
  enrollCourse as enrollCourseService,
  getEnrollmentDetail as getEnrollmentDetailService,
  getMyEnrollments as getMyEnrollmentsService
} from "../../modules/enrollments/enrollment.service";
import {
  getCourseProgress as getCourseProgressService,
  getLessonProgress as getLessonProgressService,
  markLessonComplete as markLessonCompleteService,
  resolveProgressLesson,
  updateVideoPosition as updateVideoPositionService
} from "../../modules/progress/progress.service";
import type { LessonProgressView } from "../../modules/progress/progress.types";
import {
  getConversation as getConversationService,
  getMyConversations as getMyConversationsService,
  getUnreadMessageCount as getUnreadMessageCountService,
  markMessageRead as markMessageReadService,
  sendMessage as sendMessageService
} from "../../modules/messages/message.service";
import type { ConversationView } from "../../modules/messages/message.types";
import {
  assignTicket as assignTicketService,
  closeTicket as closeTicketService,
  createSupportTicket as createSupportTicketService,
  getAllTickets as getAllTicketsService,
  getMyTickets as getMyTicketsService,
  getTicketById as getTicketByIdService,
  resolveTicket as resolveTicketService
} from "../../modules/tickets/ticket.service";
import type {
  CreateSupportTicketInput,
  TicketFilterInput
} from "../../modules/tickets/ticket.types";
import {
  getMyNotifications as getMyNotificationsService,
  getUnreadNotificationCount as getUnreadNotificationCountService,
  markAllNotificationsRead as markAllNotificationsReadService,
  markNotificationRead as markNotificationReadService
} from "../../modules/notifications/notification.service";
import type { GraphQLContext } from "../context";

function parseJsonLiteral(ast: ValueNode): unknown {
  switch (ast.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return ast.value;
    case Kind.INT:
    case Kind.FLOAT:
      return Number(ast.value);
    case Kind.NULL:
      return null;
    case Kind.LIST:
      return ast.values.map(parseJsonLiteral);
    case Kind.OBJECT:
      return Object.fromEntries(
        ast.fields.map((field) => [field.name.value, parseJsonLiteral(field.value)])
      );
    default:
      return null;
  }
}

const dateScalar = new GraphQLScalarType({
  name: "Date",
  description: "Date scalar serialized as ISO-8601 string.",
  serialize(value) {
    if (value instanceof Date) {
      return value.toISOString();
    }

    if (typeof value === "string" || typeof value === "number") {
      return new Date(value).toISOString();
    }

    throw new TypeError("Date scalar can only serialize Date, string or number values");
  },
  parseValue(value) {
    if (typeof value === "string" || typeof value === "number") {
      return new Date(value);
    }

    throw new TypeError("Date scalar can only parse string or number values");
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING || ast.kind === Kind.INT) {
      return new Date(ast.value);
    }

    return null;
  }
});

const jsonScalar = new GraphQLScalarType({
  name: "JSON",
  description: "Arbitrary JSON value used for deferred lesson content contracts.",
  serialize(value) {
    return value;
  },
  parseValue(value) {
    return value;
  },
  parseLiteral: parseJsonLiteral
});

export const resolvers = {
  Date: dateScalar,
  JSON: jsonScalar,
  LessonContent: {
    __resolveType(value: LessonContent) {
      if ("video_url" in value) {
        return "VideoContent";
      }

      if ("cards" in value) {
        return "FlashcardContent";
      }

      if ("body" in value) {
        return "ArticleContent";
      }

      return null;
    }
  },
  Course: {
    instructor(parent: CourseDocument) {
      return resolveCourseInstructor(parent);
    },
    sections(parent: CourseDocument, _args: unknown, context: GraphQLContext) {
      return resolveCourseSections(parent, context);
    }
  },
  Section: {
    lessons(parent: SectionDocument, _args: unknown, context: GraphQLContext) {
      return getLessonsBySectionService(String(parent._id), context);
    },
    lesson_count(parent: SectionDocument) {
      return getSectionLessonCount(parent._id);
    }
  },
  Lesson: {
    content(parent: LessonDocument, _args: unknown, context: GraphQLContext) {
      return resolveLessonContent(parent, context);
    }
  },
  Enrollment: {
    learner(parent: EnrollmentDocument) {
      return UserModel.findById(parent.learner_id).exec();
    },
    course(parent: EnrollmentDocument) {
      return CourseModel.findById(parent.course_id).exec();
    }
  },
  PaymentSession: {
    learner(parent: PaymentSessionDocument) {
      return UserModel.findById(parent.learner_id).exec();
    },
    course(parent: PaymentSessionDocument) {
      return CourseModel.findById(parent.course_id).exec();
    },
    enrollment(parent: PaymentSessionDocument) {
      if (!parent.enrollment_id) {
        return null;
      }

      return EnrollmentModel.findById(parent.enrollment_id).exec();
    }
  },
  LessonProgressItem: {
    lesson(parent: LessonProgressView) {
      return resolveProgressLesson(parent);
    }
  },
  Message: {
    sender(parent: MessageDocument) {
      return UserModel.findById(parent.sender_id).exec();
    },
    receiver(parent: MessageDocument) {
      return UserModel.findById(parent.receiver_id).exec();
    },
    course(parent: MessageDocument) {
      return CourseModel.findById(parent.course_id).exec();
    }
  },
  Conversation: {
    partner(parent: ConversationView) {
      return UserModel.findById(parent.partner_id).exec();
    },
    course(parent: ConversationView) {
      return CourseModel.findById(parent.course_id).exec();
    }
  },
  SupportTicket: {
    created_by(parent: SupportTicketDocument) {
      return UserModel.findById(parent.created_by).exec();
    },
    assigned_to(parent: SupportTicketDocument) {
      if (!parent.assigned_to) {
        return null;
      }

      return UserModel.findById(parent.assigned_to).exec();
    }
  },
  Notification: {
    user(parent: NotificationDocument) {
      return UserModel.findById(parent.user_id).exec();
    }
  },
  AuditLog: {
    actor(parent: AuditLogDocument) {
      if (!parent.actor_id) {
        return null;
      }

      return UserModel.findById(parent.actor_id).exec();
    },
    actor_id(parent: AuditLogDocument) {
      return parent.actor_id ? String(parent.actor_id) : null;
    }
  },
  Query: {
    serverInfo(_parent: unknown, _args: unknown, context: GraphQLContext) {
      const release = getReleaseMetadata();

      return {
        name: release.name,
        environment: env.NODE_ENV,
        requestId: context.requestId,
        time: context.now,
        version: release.version,
        commitSha: release.commitSha,
        buildTime: release.buildTime
      };
    },
    async me(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getMyProfile(context);
    },
    async getMyProfile(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getMyProfile(context);
    },
    getAdminDashboardSummary(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getAdminDashboardSummaryService(context);
    },
    getAllUsers(
      _parent: unknown,
      args: { filter?: AdminUserFilterInput | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getAllUsersService(args.filter, args.pagination, context);
    },
    getUserById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getUserByIdService(args.id, context);
    },
    getPublishedCourses(
      _parent: unknown,
      args: { filter?: CourseFilterInput | null; pagination?: PaginationInput | null }
    ) {
      return getPublishedCoursesService(args);
    },
    searchCourses(
      _parent: unknown,
      args: { keyword: string; pagination?: PaginationInput | null }
    ) {
      return searchCoursesService(args);
    },
    getCourseById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getCourseByIdService(args.id, context);
    },
    getMyCourses(
      _parent: unknown,
      args: { status?: CourseStatus | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getMyCoursesService({
        ...args,
        context
      });
    },
    getAllCoursesAdmin(
      _parent: unknown,
      args: { filter?: AdminCourseFilterInput | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getAllCoursesAdminService({
        ...args,
        context
      });
    },
    getCourseStats(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return getCourseStatsService(args.courseId, context);
    },
    getSectionsByCourse(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return getSectionsByCourseService(args.courseId, context);
    },
    getLessonsBySection(_parent: unknown, args: { sectionId: string }, context: GraphQLContext) {
      return getLessonsBySectionService(args.sectionId, context);
    },
    getLessonById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getLessonByIdService(args.id, context);
    },
    getFreePreviewLesson(_parent: unknown, args: { lessonId: string }, context: GraphQLContext) {
      return getFreePreviewLessonService(args.lessonId, context);
    },
    getMyEnrollments(
      _parent: unknown,
      args: { status?: EnrollmentStatus | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getMyEnrollmentsService(args, context);
    },
    getEnrollmentDetail(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getEnrollmentDetailService(args.id, context);
    },
    checkEnrollment(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return checkEnrollmentService(args.courseId, context);
    },
    getPaymentSession(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getPaymentSessionService(args.id, context);
    },
    getLessonProgress(
      _parent: unknown,
      args: { enrollmentId: string; lessonId: string },
      context: GraphQLContext
    ) {
      return getLessonProgressService(args.enrollmentId, args.lessonId, context);
    },
    getCourseProgress(
      _parent: unknown,
      args: { enrollmentId: string },
      context: GraphQLContext
    ) {
      return getCourseProgressService(args.enrollmentId, context);
    },
    getConversation(
      _parent: unknown,
      args: { partnerId: string; courseId: string; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getConversationService(args.partnerId, args.courseId, args.pagination, context);
    },
    getMyConversations(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getMyConversationsService(context);
    },
    getUnreadMessageCount(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getUnreadMessageCountService(context);
    },
    getMyTickets(
      _parent: unknown,
      args: { pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getMyTicketsService(args.pagination, context);
    },
    getTicketById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getTicketByIdService(args.id, context);
    },
    getAllTickets(
      _parent: unknown,
      args: { filter?: TicketFilterInput | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getAllTicketsService(args.filter, args.pagination, context);
    },
    getMyNotifications(
      _parent: unknown,
      args: { pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getMyNotificationsService(args.pagination, context);
    },
    getUnreadNotificationCount(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return getUnreadNotificationCountService(context);
    },
    getAuditLogs(
      _parent: unknown,
      args: { filter?: AuditLogFilterInput | null; pagination?: PaginationInput | null },
      context: GraphQLContext
    ) {
      return getAuditLogsService(args.filter, args.pagination, context);
    },
    getAuditLogById(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return getAuditLogByIdService(args.id, context);
    }
  },
  Mutation: {
    async register(
      _parent: unknown,
      args: { input: { full_name: string; email: string; password: string } },
      context: GraphQLContext
    ) {
      return register(args.input, context);
    },
    async login(
      _parent: unknown,
      args: { email: string; password: string },
      context: GraphQLContext
    ) {
      return login(args, context);
    },
    async logout(_parent: unknown, _args: unknown, context: GraphQLContext) {
      requireAuth(context);
      return logout(context);
    },
    async refreshToken(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return refreshToken(context);
    },
    async forgotPassword(_parent: unknown, args: { email: string }, context: GraphQLContext) {
      return forgotPassword(args.email, context);
    },
    async resetPassword(
      _parent: unknown,
      args: { token: string; newPassword: string },
      context: GraphQLContext
    ) {
      return resetPassword(args, context);
    },
    async changePassword(
      _parent: unknown,
      args: { currentPassword: string; newPassword: string },
      context: GraphQLContext
    ) {
      return changePassword(args, context);
    },
    async updateMyProfile(
      _parent: unknown,
      args: { input: { full_name?: string; bio?: string; avatar_url?: string } },
      context: GraphQLContext
    ) {
      return updateMyProfile(args.input, context);
    },
    updateUserRole(
      _parent: unknown,
      args: { userId: string; roles: Array<"admin" | "instructor" | "learner"> },
      context: GraphQLContext
    ) {
      return updateUserRoleService(args.userId, args.roles, context);
    },
    toggleUserActive(
      _parent: unknown,
      args: { userId: string; isActive: boolean },
      context: GraphQLContext
    ) {
      return toggleUserActiveService(args.userId, args.isActive, context);
    },
    createCourse(_parent: unknown, args: { input: CreateCourseInput }, context: GraphQLContext) {
      return createCourseService(args.input, context);
    },
    updateCourse(
      _parent: unknown,
      args: { id: string; input: UpdateCourseInput },
      context: GraphQLContext
    ) {
      return updateCourseService(args.id, args.input, context);
    },
    publishCourse(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return publishCourseService(args.id, context);
    },
    archiveCourse(
      _parent: unknown,
      args: { id: string; reason?: string | null },
      context: GraphQLContext
    ) {
      return archiveCourseService(args.id, context, args.reason);
    },
    createSection(_parent: unknown, args: { input: CreateSectionInput }, context: GraphQLContext) {
      return createSectionService(args.input, context);
    },
    updateSection(
      _parent: unknown,
      args: { id: string; input: UpdateSectionInput },
      context: GraphQLContext
    ) {
      return updateSectionService(args.id, args.input, context);
    },
    reorderSections(
      _parent: unknown,
      args: { courseId: string; sectionIds: string[] },
      context: GraphQLContext
    ) {
      return reorderSectionsService(args.courseId, args.sectionIds, context);
    },
    deleteSection(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return deleteSectionService(args.id, context);
    },
    createLesson(_parent: unknown, args: { input: CreateLessonInput }, context: GraphQLContext) {
      return createLessonService(args.input, context);
    },
    updateLesson(
      _parent: unknown,
      args: { id: string; input: UpdateLessonInput },
      context: GraphQLContext
    ) {
      return updateLessonService(args.id, args.input, context);
    },
    reorderLessons(
      _parent: unknown,
      args: { sectionId: string; lessonIds: string[] },
      context: GraphQLContext
    ) {
      return reorderLessonsService(args.sectionId, args.lessonIds, context);
    },
    deleteLesson(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return deleteLessonService(args.id, context);
    },
    enrollCourse(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return enrollCourseService(args.courseId, context);
    },
    cancelEnrollment(_parent: unknown, args: { enrollmentId: string }, context: GraphQLContext) {
      return cancelEnrollmentService(args.enrollmentId, context);
    },
    createPaymentSession(_parent: unknown, args: { courseId: string }, context: GraphQLContext) {
      return createPaymentSessionService(args.courseId, context);
    },
    confirmPaymentSession(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return confirmPaymentSessionService(args.id, context);
    },
    updateVideoPosition(
      _parent: unknown,
      args: { enrollmentId: string; lessonId: string; positionSec: number },
      context: GraphQLContext
    ) {
      return updateVideoPositionService(
        args.enrollmentId,
        args.lessonId,
        args.positionSec,
        context
      );
    },
    markLessonComplete(
      _parent: unknown,
      args: { enrollmentId: string; lessonId: string },
      context: GraphQLContext
    ) {
      return markLessonCompleteService(args.enrollmentId, args.lessonId, context);
    },
    sendMessage(
      _parent: unknown,
      args: { receiverId: string; courseId: string; content: string },
      context: GraphQLContext
    ) {
      return sendMessageService(args.receiverId, args.courseId, args.content, context);
    },
    markMessageRead(_parent: unknown, args: { messageId: string }, context: GraphQLContext) {
      return markMessageReadService(args.messageId, context);
    },
    createSupportTicket(
      _parent: unknown,
      args: { input: CreateSupportTicketInput },
      context: GraphQLContext
    ) {
      return createSupportTicketService(args.input, context);
    },
    assignTicket(
      _parent: unknown,
      args: { ticketId: string; assignedTo: string },
      context: GraphQLContext
    ) {
      return assignTicketService(args.ticketId, args.assignedTo, context);
    },
    resolveTicket(_parent: unknown, args: { ticketId: string }, context: GraphQLContext) {
      return resolveTicketService(args.ticketId, context);
    },
    closeTicket(_parent: unknown, args: { ticketId: string }, context: GraphQLContext) {
      return closeTicketService(args.ticketId, context);
    },
    markNotificationRead(_parent: unknown, args: { id: string }, context: GraphQLContext) {
      return markNotificationReadService(args.id, context);
    },
    markAllNotificationsRead(_parent: unknown, _args: unknown, context: GraphQLContext) {
      return markAllNotificationsReadService(context);
    }
  }
};
