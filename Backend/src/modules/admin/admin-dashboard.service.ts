import { AuditLogModel } from "../../models/AuditLog.model";
import { CourseModel } from "../../models/Course.model";
import { SupportTicketModel } from "../../models/SupportTicket.model";
import { UserModel } from "../../models/User.model";
import type { GraphQLContext } from "../../graphql/context";
import { requireAuth, requireRole } from "../auth/auth.guards";

export async function getAdminDashboardSummary(context: GraphQLContext) {
  const user = requireAuth(context);
  requireRole(user, "admin");

  const last24h = new Date(context.now.getTime() - 24 * 60 * 60 * 1000);
  const [
    totalUsers,
    activeUsers,
    inactiveUsers,
    adminCount,
    instructorCount,
    learnerCount,
    totalCourses,
    draftCourses,
    publishedCourses,
    archivedCourses,
    freeCourses,
    paidCourses,
    totalTickets,
    openTickets,
    inProgressTickets,
    resolvedTickets,
    closedTickets,
    urgentTickets,
    auditLast24h,
    recentLogs
  ] = await Promise.all([
    UserModel.countDocuments({}),
    UserModel.countDocuments({ is_active: true }),
    UserModel.countDocuments({ is_active: false }),
    UserModel.countDocuments({ roles: "admin" }),
    UserModel.countDocuments({ roles: "instructor" }),
    UserModel.countDocuments({ roles: "learner" }),
    CourseModel.countDocuments({}),
    CourseModel.countDocuments({ status: "draft" }),
    CourseModel.countDocuments({ status: "published" }),
    CourseModel.countDocuments({ status: "archived" }),
    CourseModel.countDocuments({ price: 0 }),
    CourseModel.countDocuments({ price: { $gt: 0 } }),
    SupportTicketModel.countDocuments({}),
    SupportTicketModel.countDocuments({ status: "open" }),
    SupportTicketModel.countDocuments({ status: "in_progress" }),
    SupportTicketModel.countDocuments({ status: "resolved" }),
    SupportTicketModel.countDocuments({ status: "closed" }),
    SupportTicketModel.countDocuments({ priority: "urgent" }),
    AuditLogModel.countDocuments({ created_at: { $gte: last24h } }),
    AuditLogModel.find({}).sort({ created_at: -1 }).limit(5)
  ]);

  return {
    users: {
      total: totalUsers,
      active: activeUsers,
      inactive: inactiveUsers,
      admin_count: adminCount,
      instructor_count: instructorCount,
      learner_count: learnerCount
    },
    courses: {
      total: totalCourses,
      draft: draftCourses,
      published: publishedCourses,
      archived: archivedCourses,
      free: freeCourses,
      paid: paidCourses
    },
    tickets: {
      total: totalTickets,
      open: openTickets,
      in_progress: inProgressTickets,
      resolved: resolvedTickets,
      closed: closedTickets,
      urgent: urgentTickets
    },
    audit: {
      total_24h: auditLast24h,
      recent_logs: recentLogs
    }
  };
}

