import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { AuditLogModel } from "../../src/models/AuditLog.model";
import { CourseModel } from "../../src/models/Course.model";
import { EnrollmentModel } from "../../src/models/Enrollment.model";
import { SupportTicketModel } from "../../src/models/SupportTicket.model";
import { UserModel, type UserRole } from "../../src/models/User.model";
import { hashPassword } from "../../src/modules/auth/password.service";
import {
  clearMemoryDatabase,
  startMemoryDatabase,
  stopMemoryDatabase
} from "../helpers/mongo-memory";

const testPassword = "Password123";

const loginMutation = `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      user {
        _id
        email
        roles
        is_active
      }
    }
  }
`;

async function createUser(input: {
  fullName: string;
  email: string;
  roles: UserRole[];
  isActive?: boolean;
}) {
  return UserModel.create({
    full_name: input.fullName,
    email: input.email,
    password_hash: await hashPassword(testPassword),
    roles: input.roles,
    is_active: input.isActive ?? true
  });
}

async function loginAs(app: Awaited<ReturnType<typeof createApp>>, email: string) {
  const agent = request.agent(app);
  const response = await agent
    .post("/graphql")
    .send({
      query: loginMutation,
      variables: {
        email,
        password: testPassword
      }
    })
    .expect(200);

  expect(response.body.errors).toBeUndefined();
  return agent;
}

async function seedAdminData() {
  const adminA = await createUser({
    fullName: "Sprint Six Admin A",
    email: "admin.a.s6@example.test",
    roles: ["admin"]
  });
  const adminB = await createUser({
    fullName: "Sprint Six Admin B",
    email: "admin.b.s6@example.test",
    roles: ["admin"]
  });
  const instructor = await createUser({
    fullName: "Sprint Six Instructor",
    email: "instructor.s6@example.test",
    roles: ["instructor"]
  });
  const otherInstructor = await createUser({
    fullName: "Other Sprint Six Instructor",
    email: "other.instructor.s6@example.test",
    roles: ["instructor"]
  });
  const learner = await createUser({
    fullName: "Sprint Six Learner",
    email: "learner.s6@example.test",
    roles: ["learner"]
  });
  const learnerTwo = await createUser({
    fullName: "Second Sprint Six Learner",
    email: "learner.two.s6@example.test",
    roles: ["learner"]
  });
  const draftCourse = await CourseModel.create({
    title: "Sprint Six Draft Course",
    description: "Draft course for admin course filtering in Sprint Six.",
    instructor_id: instructor._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["sprint6", "draft"],
    status: "draft",
    total_lessons: 2,
    total_duration_min: 10,
    enrollment_count: 0
  });
  const publishedCourse = await CourseModel.create({
    title: "Sprint Six Published Course",
    description: "Published course for admin stats and archive tests.",
    instructor_id: instructor._id,
    price: 199000,
    level: "intermediate",
    category: "business",
    tags: ["sprint6", "published"],
    status: "published",
    total_lessons: 4,
    total_duration_min: 32,
    enrollment_count: 2
  });
  const otherCourse = await CourseModel.create({
    title: "Other Sprint Six Course",
    description: "Course owned by another instructor for permission tests.",
    instructor_id: otherInstructor._id,
    price: 0,
    level: "advanced",
    category: "design",
    tags: ["sprint6"],
    status: "published",
    total_lessons: 1,
    total_duration_min: 8,
    enrollment_count: 0
  });
  const ticket = await SupportTicketModel.create({
    created_by: learner._id,
    subject: "Sprint Six admin ticket",
    description: "Ticket used by Sprint Six admin audit and dashboard tests.",
    category: "technical",
    status: "open",
    priority: "urgent",
    assigned_to: null,
    resolved_at: null
  });

  await EnrollmentModel.create({
    learner_id: learner._id,
    course_id: publishedCourse._id,
    status: "active",
    progress_percent: 40,
    completed_at: null,
    enrolled_at: new Date(),
    last_accessed_at: new Date()
  });
  await EnrollmentModel.create({
    learner_id: learnerTwo._id,
    course_id: publishedCourse._id,
    status: "completed",
    progress_percent: 100,
    completed_at: new Date(),
    enrolled_at: new Date(),
    last_accessed_at: new Date()
  });

  return {
    adminA,
    adminB,
    instructor,
    learner,
    draftCourse,
    publishedCourse,
    otherCourse,
    ticket
  };
}

function auditIndexKeys() {
  return AuditLogModel.schema.indexes().map(([fields]) => fields);
}

describe("Sprint 6 Admin Management and Audit GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await Promise.all([
      UserModel.syncIndexes(),
      CourseModel.syncIndexes(),
      EnrollmentModel.syncIndexes(),
      SupportTicketModel.syncIndexes(),
      AuditLogModel.syncIndexes()
    ]);
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("defines Sprint 6 audit indexes from the BA database plan", () => {
    expect(auditIndexKeys()).toEqual(
      expect.arrayContaining([
        { actor_id: 1, created_at: -1 },
        { target_type: 1, target_id: 1, created_at: -1 },
        { action: 1, created_at: -1 },
        { request_id: 1 },
        { created_at: -1 }
      ])
    );
  });

  it("supports admin user filters, role updates, lock/unlock and last-admin protections", async () => {
    const { adminA, adminB, learner } = await seedAdminData();
    const adminAgent = await loginAs(app, "admin.a.s6@example.test");
    const learnerAgent = await loginAs(app, "learner.s6@example.test");

    const listResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query AdminUsers($filter: AdminUserFilterInput, $pagination: PaginationInput) {
            getAllUsers(filter: $filter, pagination: $pagination) {
              users {
                _id
                email
                roles
                is_active
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          filter: {
            search: "learner.s6",
            role: "learner",
            is_active: true
          },
          pagination: {
            page: 1,
            limit: 10
          }
        }
      })
      .expect(200);

    expect(listResponse.body.errors).toBeUndefined();
    expect(listResponse.body.data.getAllUsers.pagination.total).toBe(1);
    expect(listResponse.body.data.getAllUsers.users[0]).toMatchObject({
      email: "learner.s6@example.test",
      roles: ["learner"],
      is_active: true
    });

    const forbiddenListResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query AdminUsers {
            getAllUsers {
              users {
                _id
              }
            }
          }
        `
      })
      .expect(200);

    expect(forbiddenListResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const roleResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateUserRole($userId: ID!, $roles: [Role!]!) {
            updateUserRole(userId: $userId, roles: $roles) {
              _id
              roles
            }
          }
        `,
        variables: {
          userId: String(learner._id),
          roles: ["learner", "instructor"]
        }
      })
      .expect(200);

    expect(roleResponse.body.errors).toBeUndefined();
    expect(roleResponse.body.data.updateUserRole.roles).toEqual(["learner", "instructor"]);
    expect(
      await AuditLogModel.countDocuments({
        action: "user.role_update",
        target_id: String(learner._id)
      })
    ).toBe(1);

    const lockResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) {
            toggleUserActive(userId: $userId, isActive: $isActive) {
              _id
              is_active
            }
          }
        `,
        variables: {
          userId: String(learner._id),
          isActive: false
        }
      })
      .expect(200);

    expect(lockResponse.body.errors).toBeUndefined();
    expect(lockResponse.body.data.toggleUserActive.is_active).toBe(false);

    const lockedLoginResponse = await request(app)
      .post("/graphql")
      .send({
        query: loginMutation,
        variables: {
          email: "learner.s6@example.test",
          password: testPassword
        }
      })
      .expect(200);

    expect(lockedLoginResponse.body.errors[0].extensions).toMatchObject({
      code: "FORBIDDEN",
      domainCode: "ACCOUNT_LOCKED"
    });

    const unlockResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) {
            toggleUserActive(userId: $userId, isActive: $isActive) {
              _id
              is_active
            }
          }
        `,
        variables: {
          userId: String(learner._id),
          isActive: true
        }
      })
      .expect(200);

    expect(unlockResponse.body.errors).toBeUndefined();
    expect(unlockResponse.body.data.toggleUserActive.is_active).toBe(true);

    const selfLockResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) {
            toggleUserActive(userId: $userId, isActive: $isActive) {
              _id
            }
          }
        `,
        variables: {
          userId: String(adminA._id),
          isActive: false
        }
      })
      .expect(200);

    expect(selfLockResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      domainCode: "ADMIN_SELF_LOCK"
    });

    await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ToggleUserActive($userId: ID!, $isActive: Boolean!) {
            toggleUserActive(userId: $userId, isActive: $isActive) {
              _id
            }
          }
        `,
        variables: {
          userId: String(adminB._id),
          isActive: false
        }
      })
      .expect(200);

    const removeLastAdminResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation UpdateUserRole($userId: ID!, $roles: [Role!]!) {
            updateUserRole(userId: $userId, roles: $roles) {
              _id
            }
          }
        `,
        variables: {
          userId: String(adminA._id),
          roles: ["learner"]
        }
      })
      .expect(200);

    expect(removeLastAdminResponse.body.errors[0].extensions).toMatchObject({
      code: "CONFLICT",
      domainCode: "LAST_ACTIVE_ADMIN"
    });
  });

  it("supports admin course list, stats, archive reason and audit lookup", async () => {
    const { publishedCourse } = await seedAdminData();
    const adminAgent = await loginAs(app, "admin.a.s6@example.test");
    const learnerAgent = await loginAs(app, "learner.s6@example.test");

    const adminCoursesResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query AdminCourses($filter: AdminCourseFilterInput) {
            getAllCoursesAdmin(filter: $filter) {
              courses {
                title
                status
                instructor {
                  email
                }
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          filter: {
            status: "draft"
          }
        }
      })
      .expect(200);

    expect(adminCoursesResponse.body.errors).toBeUndefined();
    expect(adminCoursesResponse.body.data.getAllCoursesAdmin.pagination.total).toBe(1);
    expect(adminCoursesResponse.body.data.getAllCoursesAdmin.courses[0]).toMatchObject({
      title: "Sprint Six Draft Course",
      status: "draft",
      instructor: {
        email: "instructor.s6@example.test"
      }
    });

    const forbiddenAdminCoursesResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query AdminCourses {
            getAllCoursesAdmin {
              courses {
                _id
              }
            }
          }
        `
      })
      .expect(200);

    expect(forbiddenAdminCoursesResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const publicCoursesResponse = await request(app)
      .post("/graphql")
      .send({
        query: `
          query PublishedCourses {
            getPublishedCourses {
              courses {
                title
                status
              }
              pagination {
                total
              }
            }
          }
        `
      })
      .expect(200);

    expect(publicCoursesResponse.body.errors).toBeUndefined();
    expect(publicCoursesResponse.body.data.getPublishedCourses.pagination.total).toBe(2);
    expect(publicCoursesResponse.body.data.getPublishedCourses.courses).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          title: "Sprint Six Published Course",
          status: "published"
        })
      ])
    );

    const statsResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query CourseStats($courseId: ID!) {
            getCourseStats(courseId: $courseId) {
              course_id
              enrollment_count
              active_count
              completed_count
              average_progress_percent
              lesson_count
              total_duration_min
            }
          }
        `,
        variables: {
          courseId: String(publishedCourse._id)
        }
      })
      .expect(200);

    expect(statsResponse.body.errors).toBeUndefined();
    expect(statsResponse.body.data.getCourseStats).toMatchObject({
      course_id: String(publishedCourse._id),
      enrollment_count: 2,
      active_count: 1,
      completed_count: 1,
      average_progress_percent: 70,
      lesson_count: 4,
      total_duration_min: 32
    });

    const missingReasonResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ArchiveCourse($id: ID!) {
            archiveCourse(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: String(publishedCourse._id)
        }
      })
      .expect(200);

    expect(missingReasonResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "reason"
    });

    const archiveResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ArchiveCourse($id: ID!, $reason: String!) {
            archiveCourse(id: $id, reason: $reason) {
              _id
              status
            }
          }
        `,
        variables: {
          id: String(publishedCourse._id),
          reason: "Course content is outdated and must be hidden from catalog."
        }
      })
      .expect(200);

    expect(archiveResponse.body.errors).toBeUndefined();
    expect(archiveResponse.body.data.archiveCourse.status).toBe("archived");

    const auditListResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query AuditLogs($filter: AuditLogFilterInput) {
            getAuditLogs(filter: $filter) {
              logs {
                _id
                action
                target_type
                target_id
                metadata
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          filter: {
            action: "course.archive"
          }
        }
      })
      .expect(200);

    expect(auditListResponse.body.errors).toBeUndefined();
    expect(auditListResponse.body.data.getAuditLogs.pagination.total).toBe(1);
    const auditLogId = auditListResponse.body.data.getAuditLogs.logs[0]._id as string;
    expect(auditListResponse.body.data.getAuditLogs.logs[0]).toMatchObject({
      action: "course.archive",
      target_type: "course",
      target_id: String(publishedCourse._id),
      metadata: {
        previousStatus: "published",
        reason: "Course content is outdated and must be hidden from catalog."
      }
    });

    const auditDetailResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query AuditLog($id: ID!) {
            getAuditLogById(id: $id) {
              _id
              action
              actor {
                email
              }
            }
          }
        `,
        variables: {
          id: auditLogId
        }
      })
      .expect(200);

    expect(auditDetailResponse.body.errors).toBeUndefined();
    expect(auditDetailResponse.body.data.getAuditLogById).toMatchObject({
      action: "course.archive",
      actor: {
        email: "admin.a.s6@example.test"
      }
    });
  });

  it("persists ticket audit logs and returns admin dashboard summary", async () => {
    const { adminA, ticket } = await seedAdminData();
    const adminAgent = await loginAs(app, "admin.a.s6@example.test");
    const learnerAgent = await loginAs(app, "learner.s6@example.test");

    await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation AssignTicket($ticketId: ID!, $assignedTo: ID!) {
            assignTicket(ticketId: $ticketId, assignedTo: $assignedTo) {
              _id
              status
            }
          }
        `,
        variables: {
          ticketId: String(ticket._id),
          assignedTo: String(adminA._id)
        }
      })
      .expect(200);

    await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ResolveTicket($ticketId: ID!) {
            resolveTicket(ticketId: $ticketId) {
              _id
              status
            }
          }
        `,
        variables: {
          ticketId: String(ticket._id)
        }
      })
      .expect(200);

    await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation CloseTicket($ticketId: ID!) {
            closeTicket(ticketId: $ticketId) {
              _id
              status
            }
          }
        `,
        variables: {
          ticketId: String(ticket._id)
        }
      })
      .expect(200);

    expect(
      await AuditLogModel.countDocuments({
        target_type: "support_ticket",
        target_id: String(ticket._id)
      })
    ).toBe(3);

    const dashboardResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query Dashboard {
            getAdminDashboardSummary {
              users {
                total
                active
                inactive
                admin_count
                instructor_count
                learner_count
              }
              courses {
                total
                draft
                published
                archived
                free
                paid
              }
              tickets {
                total
                open
                in_progress
                resolved
                closed
                urgent
              }
              audit {
                total_24h
                recent_logs {
                  action
                  target_type
                }
              }
            }
          }
        `
      })
      .expect(200);

    expect(dashboardResponse.body.errors).toBeUndefined();
    expect(dashboardResponse.body.data.getAdminDashboardSummary).toMatchObject({
      users: {
        total: 6,
        active: 6,
        inactive: 0,
        admin_count: 2,
        instructor_count: 2,
        learner_count: 2
      },
      courses: {
        total: 3,
        draft: 1,
        published: 2,
        archived: 0,
        free: 2,
        paid: 1
      },
      tickets: {
        total: 1,
        open: 0,
        in_progress: 0,
        resolved: 0,
        closed: 1,
        urgent: 1
      }
    });
    expect(dashboardResponse.body.data.getAdminDashboardSummary.audit.total_24h).toBe(3);
    expect(dashboardResponse.body.data.getAdminDashboardSummary.audit.recent_logs).toHaveLength(3);

    const auditResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query AuditLogs($filter: AuditLogFilterInput) {
            getAuditLogs(filter: $filter) {
              logs {
                action
                target_type
                target_id
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          filter: {
            target_type: "support_ticket",
            target_id: String(ticket._id)
          }
        }
      })
      .expect(200);

    expect(auditResponse.body.errors).toBeUndefined();
    expect(auditResponse.body.data.getAuditLogs.pagination.total).toBe(3);
    expect(auditResponse.body.data.getAuditLogs.logs.map((log: { action: string }) => log.action)).toEqual(
      ["ticket.close", "ticket.resolve", "ticket.assign"]
    );

    const forbiddenAuditResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query AuditLogs {
            getAuditLogs {
              logs {
                _id
              }
            }
          }
        `
      })
      .expect(200);

    expect(forbiddenAuditResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });
});

