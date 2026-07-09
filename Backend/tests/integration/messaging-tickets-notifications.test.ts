import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../src/app/createApp";
import { CourseModel } from "../../src/models/Course.model";
import { EnrollmentModel } from "../../src/models/Enrollment.model";
import { MessageModel } from "../../src/models/Message.model";
import { NotificationModel } from "../../src/models/Notification.model";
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
      }
    }
  }
`;

async function createUser(input: { fullName: string; email: string; roles: UserRole[] }) {
  return UserModel.create({
    full_name: input.fullName,
    email: input.email,
    password_hash: await hashPassword(testPassword),
    roles: input.roles,
    is_active: true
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

async function seedBaseData() {
  const admin = await createUser({
    fullName: "Sprint Five Admin",
    email: "admin.s5@example.test",
    roles: ["admin"]
  });
  const instructor = await createUser({
    fullName: "Sprint Five Instructor",
    email: "instructor.s5@example.test",
    roles: ["instructor"]
  });
  const otherInstructor = await createUser({
    fullName: "Other Sprint Five Instructor",
    email: "other.instructor.s5@example.test",
    roles: ["instructor"]
  });
  const learner = await createUser({
    fullName: "Sprint Five Learner",
    email: "learner.s5@example.test",
    roles: ["learner"]
  });
  const otherLearner = await createUser({
    fullName: "Other Sprint Five Learner",
    email: "other.learner.s5@example.test",
    roles: ["learner"]
  });
  const course = await CourseModel.create({
    title: "Sprint Five Communication Course",
    description: "A published course used for messaging and notification tests.",
    instructor_id: instructor._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["sprint5", "messages"],
    status: "published",
    total_lessons: 1,
    total_duration_min: 5,
    enrollment_count: 1
  });
  const otherCourse = await CourseModel.create({
    title: "Other Sprint Five Course",
    description: "A second course owned by another instructor.",
    instructor_id: otherInstructor._id,
    price: 0,
    level: "beginner",
    category: "technology",
    tags: ["sprint5"],
    status: "published",
    total_lessons: 1,
    total_duration_min: 5,
    enrollment_count: 0
  });
  const enrollment = await EnrollmentModel.create({
    learner_id: learner._id,
    course_id: course._id,
    status: "active",
    progress_percent: 0,
    completed_at: null,
    enrolled_at: new Date(),
    last_accessed_at: new Date()
  });

  return {
    admin,
    instructor,
    otherInstructor,
    learner,
    otherLearner,
    course,
    otherCourse,
    enrollment
  };
}

function indexKeys() {
  return {
    messages: MessageModel.schema.indexes().map(([fields]) => fields),
    tickets: SupportTicketModel.schema.indexes().map(([fields]) => fields),
    notifications: NotificationModel.schema.indexes().map(([fields]) => fields)
  };
}

describe("Sprint 5 Messaging/Tickets/Notifications GraphQL", () => {
  let app: Awaited<ReturnType<typeof createApp>>;

  beforeAll(async () => {
    await startMemoryDatabase();
    app = await createApp();
    await Promise.all([
      UserModel.syncIndexes(),
      CourseModel.syncIndexes(),
      EnrollmentModel.syncIndexes(),
      MessageModel.syncIndexes(),
      SupportTicketModel.syncIndexes(),
      NotificationModel.syncIndexes()
    ]);
  });

  beforeEach(async () => {
    await clearMemoryDatabase();
  });

  afterAll(async () => {
    await stopMemoryDatabase();
  });

  it("defines Sprint 5 database indexes from the BA database plan", () => {
    const indexes = indexKeys();

    expect(indexes.messages).toEqual(
      expect.arrayContaining([
        { course_id: 1, sender_id: 1, receiver_id: 1, sent_at: -1 },
        { receiver_id: 1, is_read: 1, sent_at: -1 },
        { course_id: 1, sent_at: -1 }
      ])
    );
    expect(indexes.tickets).toEqual(
      expect.arrayContaining([
        { created_by: 1, created_at: -1 },
        { status: 1, priority: 1, created_at: -1 },
        { assigned_to: 1, status: 1, updated_at: -1 }
      ])
    );
    expect(indexes.notifications).toEqual(
      expect.arrayContaining([
        { user_id: 1, is_read: 1, created_at: -1 },
        { user_id: 1, created_at: -1 },
        { expires_at: 1 }
      ])
    );
  });

  it("supports course-scoped learner-instructor messaging and unread state", async () => {
    const { course, instructor, learner } = await seedBaseData();
    const learnerAgent = await loginAs(app, "learner.s5@example.test");
    const instructorAgent = await loginAs(app, "instructor.s5@example.test");
    const otherLearnerAgent = await loginAs(app, "other.learner.s5@example.test");

    const sendResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation SendMessage($receiverId: ID!, $courseId: ID!, $content: String!) {
            sendMessage(receiverId: $receiverId, courseId: $courseId, content: $content) {
              _id
              content
              is_read
              moderation_status
              sender {
                email
              }
              receiver {
                email
              }
              course {
                title
              }
            }
          }
        `,
        variables: {
          receiverId: String(instructor._id),
          courseId: String(course._id),
          content: "Can thay giai thich them ve lesson dau tien."
        }
      })
      .expect(200);

    expect(sendResponse.body.errors).toBeUndefined();
    const messageId = sendResponse.body.data.sendMessage._id as string;
    expect(sendResponse.body.data.sendMessage).toMatchObject({
      content: "Can thay giai thich them ve lesson dau tien.",
      is_read: false,
      moderation_status: "visible",
      sender: {
        email: "learner.s5@example.test"
      },
      receiver: {
        email: "instructor.s5@example.test"
      },
      course: {
        title: "Sprint Five Communication Course"
      }
    });
    expect(await NotificationModel.countDocuments({ user_id: instructor._id, type: "message" })).toBe(
      1
    );

    const unreadResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          query UnreadMessages {
            getUnreadMessageCount
            getMyConversations {
              unread_count
              partner {
                email
              }
              course {
                title
              }
              last_message {
                content
              }
            }
          }
        `
      })
      .expect(200);

    expect(unreadResponse.body.errors).toBeUndefined();
    expect(unreadResponse.body.data.getUnreadMessageCount).toBe(1);
    expect(unreadResponse.body.data.getMyConversations).toEqual([
      expect.objectContaining({
        unread_count: 1,
        partner: {
          email: "learner.s5@example.test"
        },
        course: {
          title: "Sprint Five Communication Course"
        },
        last_message: {
          content: "Can thay giai thich them ve lesson dau tien."
        }
      })
    ]);

    const conversationResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          query Conversation($partnerId: ID!, $courseId: ID!) {
            getConversation(partnerId: $partnerId, courseId: $courseId) {
              messages {
                _id
                content
                sender {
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
          partnerId: String(learner._id),
          courseId: String(course._id)
        }
      })
      .expect(200);

    expect(conversationResponse.body.errors).toBeUndefined();
    expect(conversationResponse.body.data.getConversation.pagination.total).toBe(1);

    const senderMarkReadResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkRead($messageId: ID!) {
            markMessageRead(messageId: $messageId) {
              _id
            }
          }
        `,
        variables: {
          messageId
        }
      })
      .expect(200);

    expect(senderMarkReadResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const markReadResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkRead($messageId: ID!) {
            markMessageRead(messageId: $messageId) {
              _id
              is_read
            }
          }
        `,
        variables: {
          messageId
        }
      })
      .expect(200);

    expect(markReadResponse.body.errors).toBeUndefined();
    expect(markReadResponse.body.data.markMessageRead.is_read).toBe(true);

    const unreadAfterReadResponse = await instructorAgent
      .post("/graphql")
      .send({
        query: `
          query UnreadMessages {
            getUnreadMessageCount
          }
        `
      })
      .expect(200);

    expect(unreadAfterReadResponse.body.data.getUnreadMessageCount).toBe(0);

    const forbiddenMessageResponse = await otherLearnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation SendMessage($receiverId: ID!, $courseId: ID!, $content: String!) {
            sendMessage(receiverId: $receiverId, courseId: $courseId, content: $content) {
              _id
            }
          }
        `,
        variables: {
          receiverId: String(instructor._id),
          courseId: String(course._id),
          content: "Em chua enroll nhung muon nhan tin."
        }
      })
      .expect(200);

    expect(forbiddenMessageResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");
  });

  it("supports support ticket creation, admin workflow and owner notifications", async () => {
    const { admin } = await seedBaseData();
    const learnerAgent = await loginAs(app, "learner.s5@example.test");
    const otherLearnerAgent = await loginAs(app, "other.learner.s5@example.test");
    const adminAgent = await loginAs(app, "admin.s5@example.test");

    const createResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateSupportTicket($input: CreateSupportTicketInput!) {
            createSupportTicket(input: $input) {
              _id
              subject
              status
              priority
              category
              created_by {
                email
              }
            }
          }
        `,
        variables: {
          input: {
            subject: "Khong mo duoc video bai hoc",
            description: "Video trong khoa hoc bi dung o man hinh loading khi em tai lai trang.",
            category: "technical"
          }
        }
      })
      .expect(200);

    expect(createResponse.body.errors).toBeUndefined();
    const ticketId = createResponse.body.data.createSupportTicket._id as string;
    expect(createResponse.body.data.createSupportTicket).toMatchObject({
      subject: "Khong mo duoc video bai hoc",
      status: "open",
      priority: "medium",
      category: "technical",
      created_by: {
        email: "learner.s5@example.test"
      }
    });
    expect(
      await NotificationModel.countDocuments({ user_id: admin._id, type: "ticket_update" })
    ).toBe(1);

    const invalidTicketResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation CreateSupportTicket($input: CreateSupportTicketInput!) {
            createSupportTicket(input: $input) {
              _id
            }
          }
        `,
        variables: {
          input: {
            subject: "Short",
            description: "Too short",
            category: "technical"
          }
        }
      })
      .expect(200);

    expect(invalidTicketResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      field: "subject"
    });

    const otherUserReadResponse = await otherLearnerAgent
      .post("/graphql")
      .send({
        query: `
          query Ticket($id: ID!) {
            getTicketById(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: ticketId
        }
      })
      .expect(200);

    expect(otherUserReadResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const learnerAssignResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation AssignTicket($ticketId: ID!, $assignedTo: ID!) {
            assignTicket(ticketId: $ticketId, assignedTo: $assignedTo) {
              _id
            }
          }
        `,
        variables: {
          ticketId,
          assignedTo: String(admin._id)
        }
      })
      .expect(200);

    expect(learnerAssignResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const queueResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          query TicketQueue($filter: TicketFilterInput) {
            getAllTickets(filter: $filter) {
              tickets {
                _id
                status
                priority
              }
              pagination {
                total
              }
            }
          }
        `,
        variables: {
          filter: {
            status: "open"
          }
        }
      })
      .expect(200);

    expect(queueResponse.body.errors).toBeUndefined();
    expect(queueResponse.body.data.getAllTickets.pagination.total).toBe(1);

    const prematureResolveResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ResolveTicket($ticketId: ID!) {
            resolveTicket(ticketId: $ticketId) {
              _id
            }
          }
        `,
        variables: {
          ticketId
        }
      })
      .expect(200);

    expect(prematureResolveResponse.body.errors[0].extensions).toMatchObject({
      code: "BAD_USER_INPUT",
      domainCode: "TICKET_REQUIRES_ASSIGNEE"
    });

    const assignResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation AssignTicket($ticketId: ID!, $assignedTo: ID!) {
            assignTicket(ticketId: $ticketId, assignedTo: $assignedTo) {
              _id
              status
              assigned_to {
                email
              }
            }
          }
        `,
        variables: {
          ticketId,
          assignedTo: String(admin._id)
        }
      })
      .expect(200);

    expect(assignResponse.body.errors).toBeUndefined();
    expect(assignResponse.body.data.assignTicket).toMatchObject({
      status: "in_progress",
      assigned_to: {
        email: "admin.s5@example.test"
      }
    });

    const resolveResponse = await adminAgent
      .post("/graphql")
      .send({
        query: `
          mutation ResolveTicket($ticketId: ID!) {
            resolveTicket(ticketId: $ticketId) {
              _id
              status
              resolved_at
            }
          }
        `,
        variables: {
          ticketId
        }
      })
      .expect(200);

    expect(resolveResponse.body.errors).toBeUndefined();
    expect(resolveResponse.body.data.resolveTicket.status).toBe("resolved");
    expect(resolveResponse.body.data.resolveTicket.resolved_at).toBeTruthy();

    const closeResponse = await adminAgent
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
          ticketId
        }
      })
      .expect(200);

    expect(closeResponse.body.errors).toBeUndefined();
    expect(closeResponse.body.data.closeTicket.status).toBe("closed");

    const ownerNotificationsResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query MyNotifications {
            getUnreadNotificationCount
            getMyNotifications {
              notifications {
                type
                ref_type
                is_read
              }
              pagination {
                total
              }
            }
          }
        `
      })
      .expect(200);

    expect(ownerNotificationsResponse.body.errors).toBeUndefined();
    expect(ownerNotificationsResponse.body.data.getUnreadNotificationCount).toBe(3);
    expect(ownerNotificationsResponse.body.data.getMyNotifications.pagination.total).toBe(3);
    expect(ownerNotificationsResponse.body.data.getMyNotifications.notifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: "ticket_update",
          ref_type: "support_ticket",
          is_read: false
        })
      ])
    );
  });

  it("keeps notification access owner-only and supports mark read/all read", async () => {
    const { learner, otherLearner } = await seedBaseData();
    const learnerAgent = await loginAs(app, "learner.s5@example.test");
    const otherLearnerAgent = await loginAs(app, "other.learner.s5@example.test");
    const notification = await NotificationModel.create({
      user_id: learner._id,
      type: "system",
      title: "Thong bao he thong",
      body: "Day la notification test.",
      ref_id: null,
      ref_type: "system",
      is_read: false,
      read_at: null,
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      created_at: new Date()
    });
    await NotificationModel.create({
      user_id: otherLearner._id,
      type: "system",
      title: "Thong bao cua user khac",
      body: "Khong duoc lo notification nay.",
      ref_id: null,
      ref_type: "system",
      is_read: false,
      read_at: null,
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      created_at: new Date()
    });

    const listResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query Notifications {
            getMyNotifications {
              notifications {
                _id
                title
                is_read
                read_at
              }
              pagination {
                total
              }
            }
            getUnreadNotificationCount
          }
        `
      })
      .expect(200);

    expect(listResponse.body.errors).toBeUndefined();
    expect(listResponse.body.data.getMyNotifications.pagination.total).toBe(1);
    expect(listResponse.body.data.getUnreadNotificationCount).toBe(1);
    expect(listResponse.body.data.getMyNotifications.notifications[0]).toMatchObject({
      title: "Thong bao he thong",
      is_read: false,
      read_at: null
    });

    const crossUserReadResponse = await otherLearnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkNotificationRead($id: ID!) {
            markNotificationRead(id: $id) {
              _id
            }
          }
        `,
        variables: {
          id: String(notification._id)
        }
      })
      .expect(200);

    expect(crossUserReadResponse.body.errors[0].extensions.code).toBe("FORBIDDEN");

    const markReadResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkNotificationRead($id: ID!) {
            markNotificationRead(id: $id) {
              _id
              is_read
              read_at
            }
          }
        `,
        variables: {
          id: String(notification._id)
        }
      })
      .expect(200);

    expect(markReadResponse.body.errors).toBeUndefined();
    expect(markReadResponse.body.data.markNotificationRead).toMatchObject({
      is_read: true
    });
    expect(markReadResponse.body.data.markNotificationRead.read_at).toBeTruthy();

    const markAllResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          mutation MarkAll {
            markAllNotificationsRead {
              success
            }
          }
        `
      })
      .expect(200);

    expect(markAllResponse.body.errors).toBeUndefined();
    expect(markAllResponse.body.data.markAllNotificationsRead.success).toBe(true);

    const unreadAfterReadResponse = await learnerAgent
      .post("/graphql")
      .send({
        query: `
          query UnreadNotifications {
            getUnreadNotificationCount
          }
        `
      })
      .expect(200);

    expect(unreadAfterReadResponse.body.errors).toBeUndefined();
    expect(unreadAfterReadResponse.body.data.getUnreadNotificationCount).toBe(0);
    expect(await NotificationModel.countDocuments({ user_id: otherLearner._id, is_read: false })).toBe(
      1
    );
  });
});
