import { connectDatabase, disconnectDatabase } from "../../config/db";
import { CourseModel } from "../../models/Course.model";
import { EnrollmentModel } from "../../models/Enrollment.model";
import { MessageModel } from "../../models/Message.model";
import { NotificationModel } from "../../models/Notification.model";
import { SupportTicketModel } from "../../models/SupportTicket.model";
import { UserModel, type UserRole } from "../../models/User.model";
import { validatePasswordPolicy } from "../../modules/auth/auth.validation";
import { hashPassword } from "../../modules/auth/password.service";
import { logger } from "../../shared/logger/logger";

const smokePassword = process.env.SPRINT5_SMOKE_PASSWORD ?? "Sprint5Pass123";

const smokeUsers = {
  admin: {
    email: process.env.SPRINT5_SMOKE_ADMIN_EMAIL ?? "admin.sprint5@example.test",
    fullName: process.env.SPRINT5_SMOKE_ADMIN_NAME ?? "Sprint 5 Admin",
    roles: ["admin"] as UserRole[]
  },
  instructor: {
    email: process.env.SPRINT5_SMOKE_INSTRUCTOR_EMAIL ?? "instructor.sprint5@example.test",
    fullName: process.env.SPRINT5_SMOKE_INSTRUCTOR_NAME ?? "Sprint 5 Instructor",
    roles: ["instructor"] as UserRole[]
  },
  learner: {
    email: process.env.SPRINT5_SMOKE_LEARNER_EMAIL ?? "learner.sprint5@example.test",
    fullName: process.env.SPRINT5_SMOKE_LEARNER_NAME ?? "Sprint 5 Learner",
    roles: ["learner"] as UserRole[]
  }
};

async function upsertUser(input: { email: string; fullName: string; roles: UserRole[] }) {
  validatePasswordPolicy(smokePassword, "SPRINT5_SMOKE_PASSWORD");

  const existingUser = await UserModel.findOne({ email: input.email }).select("+password_hash");
  const password_hash = await hashPassword(smokePassword);

  if (existingUser) {
    existingUser.full_name = input.fullName;
    existingUser.password_hash = password_hash;
    existingUser.roles = Array.from(new Set([...existingUser.roles, ...input.roles]));
    existingUser.is_active = true;
    await existingUser.save();
    return existingUser;
  }

  return UserModel.create({
    full_name: input.fullName,
    email: input.email,
    password_hash,
    roles: input.roles,
    is_active: true
  });
}

async function main(): Promise<void> {
  await connectDatabase();

  try {
    const [admin, instructor, learner] = await Promise.all([
      upsertUser(smokeUsers.admin),
      upsertUser(smokeUsers.instructor),
      upsertUser(smokeUsers.learner)
    ]);
    const course = await CourseModel.findOneAndUpdate(
      {
        title: "Sprint 5 Smoke Communication Course",
        instructor_id: instructor._id
      },
      {
        $set: {
          title: "Sprint 5 Smoke Communication Course",
          description:
            "A published course used to verify Sprint 5 messaging, ticket and notification flows.",
          instructor_id: instructor._id,
          price: 0,
          level: "beginner",
          category: "technology",
          tags: ["sprint-5", "communication", "smoke"],
          status: "published",
          is_free_preview: true,
          total_lessons: 1,
          total_duration_min: 5,
          enrollment_count: 1
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    if (!course) {
      throw new Error("Sprint 5 smoke course was not created");
    }

    await EnrollmentModel.findOneAndUpdate(
      {
        learner_id: learner._id,
        course_id: course._id
      },
      {
        $set: {
          status: "active",
          progress_percent: 0,
          completed_at: null,
          last_accessed_at: new Date()
        },
        $setOnInsert: {
          enrolled_at: new Date()
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    const message = await MessageModel.findOneAndUpdate(
      {
        sender_id: learner._id,
        receiver_id: instructor._id,
        course_id: course._id,
        content: "Em can ho tro them ve lesson dau tien."
      },
      {
        $set: {
          is_read: false,
          moderation_status: "visible",
          deleted_at: null,
          sent_at: new Date()
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    const ticket = await SupportTicketModel.findOneAndUpdate(
      {
        created_by: learner._id,
        subject: "Can ho tro video lesson"
      },
      {
        $set: {
          description: "Video lesson dau tien bi dung o man hinh loading khi test smoke.",
          category: "technical",
          status: "open",
          priority: "medium",
          assigned_to: null,
          resolved_at: null
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    const notificationExpiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    await Promise.all([
      NotificationModel.findOneAndUpdate(
        {
          user_id: instructor._id,
          type: "message",
          ref_id: message?._id,
          ref_type: "message"
        },
        {
          $set: {
            title: "Tin nhan moi",
            body: "Learner da gui cau hoi trong course smoke.",
            is_read: false,
            read_at: null,
            expires_at: notificationExpiresAt
          },
          $setOnInsert: {
            created_at: new Date()
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      ),
      NotificationModel.findOneAndUpdate(
        {
          user_id: admin._id,
          type: "ticket_update",
          ref_id: ticket?._id,
          ref_type: "support_ticket"
        },
        {
          $set: {
            title: "Ticket moi",
            body: "Co ticket smoke can xu ly.",
            is_read: false,
            read_at: null,
            expires_at: notificationExpiresAt
          },
          $setOnInsert: {
            created_at: new Date()
          }
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      )
    ]);

    await Promise.all([
      MessageModel.createIndexes(),
      SupportTicketModel.createIndexes(),
      NotificationModel.createIndexes()
    ]);

    logger.info(
      {
        adminEmail: smokeUsers.admin.email,
        instructorEmail: smokeUsers.instructor.email,
        learnerEmail: smokeUsers.learner.email,
        password: smokePassword
      },
      "Sprint 5 communication smoke seed completed"
    );
  } finally {
    await disconnectDatabase();
  }
}

void main();
