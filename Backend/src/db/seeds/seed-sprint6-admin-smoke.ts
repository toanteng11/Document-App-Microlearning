import { connectDatabase, disconnectDatabase } from "../../config/db";
import { AuditLogModel } from "../../models/AuditLog.model";
import { CourseModel } from "../../models/Course.model";
import { EnrollmentModel } from "../../models/Enrollment.model";
import { SupportTicketModel } from "../../models/SupportTicket.model";
import { UserModel, type UserRole } from "../../models/User.model";
import { validatePasswordPolicy } from "../../modules/auth/auth.validation";
import { hashPassword } from "../../modules/auth/password.service";
import { logger } from "../../shared/logger/logger";

const smokePassword = process.env.SPRINT6_SMOKE_PASSWORD ?? "Sprint6Pass123";

const smokeUsers = {
  adminA: {
    email: process.env.SPRINT6_SMOKE_ADMIN_A_EMAIL ?? "admin.a.sprint6@example.test",
    fullName: process.env.SPRINT6_SMOKE_ADMIN_A_NAME ?? "Sprint 6 Admin A",
    roles: ["admin"] as UserRole[]
  },
  adminB: {
    email: process.env.SPRINT6_SMOKE_ADMIN_B_EMAIL ?? "admin.b.sprint6@example.test",
    fullName: process.env.SPRINT6_SMOKE_ADMIN_B_NAME ?? "Sprint 6 Admin B",
    roles: ["admin"] as UserRole[]
  },
  instructor: {
    email: process.env.SPRINT6_SMOKE_INSTRUCTOR_EMAIL ?? "instructor.sprint6@example.test",
    fullName: process.env.SPRINT6_SMOKE_INSTRUCTOR_NAME ?? "Sprint 6 Instructor",
    roles: ["instructor"] as UserRole[]
  },
  learner: {
    email: process.env.SPRINT6_SMOKE_LEARNER_EMAIL ?? "learner.sprint6@example.test",
    fullName: process.env.SPRINT6_SMOKE_LEARNER_NAME ?? "Sprint 6 Learner",
    roles: ["learner"] as UserRole[]
  }
};

async function upsertUser(input: { email: string; fullName: string; roles: UserRole[] }) {
  validatePasswordPolicy(smokePassword, "SPRINT6_SMOKE_PASSWORD");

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
    const [adminA, adminB, instructor, learner] = await Promise.all([
      upsertUser(smokeUsers.adminA),
      upsertUser(smokeUsers.adminB),
      upsertUser(smokeUsers.instructor),
      upsertUser(smokeUsers.learner)
    ]);

    const publishedCourse = await CourseModel.findOneAndUpdate(
      {
        title: "Sprint 6 Smoke Published Course",
        instructor_id: instructor._id
      },
      {
        $set: {
          title: "Sprint 6 Smoke Published Course",
          description: "A published course used to verify Sprint 6 admin course management.",
          instructor_id: instructor._id,
          price: 199000,
          level: "intermediate",
          category: "business",
          tags: ["sprint-6", "admin", "smoke"],
          status: "published",
          is_free_preview: true,
          total_lessons: 4,
          total_duration_min: 32,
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

    const draftCourse = await CourseModel.findOneAndUpdate(
      {
        title: "Sprint 6 Smoke Draft Course",
        instructor_id: instructor._id
      },
      {
        $set: {
          title: "Sprint 6 Smoke Draft Course",
          description: "A draft course used to verify admin-only course visibility.",
          instructor_id: instructor._id,
          price: 0,
          level: "beginner",
          category: "technology",
          tags: ["sprint-6", "draft", "smoke"],
          status: "draft",
          is_free_preview: true,
          total_lessons: 1,
          total_duration_min: 5,
          enrollment_count: 0
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    if (!publishedCourse || !draftCourse) {
      throw new Error("Sprint 6 smoke courses were not created");
    }

    await EnrollmentModel.findOneAndUpdate(
      {
        learner_id: learner._id,
        course_id: publishedCourse._id
      },
      {
        $set: {
          status: "active",
          progress_percent: 40,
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

    const ticket = await SupportTicketModel.findOneAndUpdate(
      {
        created_by: learner._id,
        subject: "Sprint 6 smoke admin ticket"
      },
      {
        $set: {
          description: "Ticket used to verify Sprint 6 admin dashboard and audit screens.",
          category: "technical",
          status: "open",
          priority: "urgent",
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

    await AuditLogModel.findOneAndUpdate(
      {
        action: "system.seed",
        target_type: "system",
        target_id: "sprint-6-smoke"
      },
      {
        $set: {
          actor_id: adminA._id,
          request_id: "seed:sprint6",
          metadata: {
            adminB: String(adminB._id),
            draftCourse: String(draftCourse._id),
            publishedCourse: String(publishedCourse._id),
            ticket: String(ticket?._id)
          }
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    await Promise.all([
      UserModel.createIndexes(),
      CourseModel.createIndexes(),
      EnrollmentModel.createIndexes(),
      SupportTicketModel.createIndexes(),
      AuditLogModel.createIndexes()
    ]);

    logger.info(
      {
        adminAEmail: smokeUsers.adminA.email,
        adminBEmail: smokeUsers.adminB.email,
        instructorEmail: smokeUsers.instructor.email,
        learnerEmail: smokeUsers.learner.email,
        password: smokePassword
      },
      "Sprint 6 admin smoke seed completed"
    );
  } finally {
    await disconnectDatabase();
  }
}

void main();
