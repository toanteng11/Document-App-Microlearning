import { connectDatabase, disconnectDatabase } from "../../config/db";
import { CourseModel } from "../../models/Course.model";
import { UserModel, type UserRole } from "../../models/User.model";
import { validatePasswordPolicy } from "../../modules/auth/auth.validation";
import { hashPassword } from "../../modules/auth/password.service";
import { logger } from "../../shared/logger/logger";

const instructorEmail =
  process.env.SPRINT2_SMOKE_INSTRUCTOR_EMAIL ?? "instructor.sprint2@example.test";
const instructorPassword = process.env.SPRINT2_SMOKE_INSTRUCTOR_PASSWORD ?? "Sprint2Pass123";
const instructorFullName = process.env.SPRINT2_SMOKE_INSTRUCTOR_NAME ?? "Sprint 2 Instructor";

function uniqueRoles(roles: string[]): UserRole[] {
  const values = new Set<UserRole>();

  for (const role of roles) {
    if (role === "admin" || role === "instructor" || role === "learner") {
      values.add(role);
    }
  }

  return Array.from(values);
}

async function seedInstructor() {
  validatePasswordPolicy(instructorPassword, "SPRINT2_SMOKE_INSTRUCTOR_PASSWORD");

  const existingUser = await UserModel.findOne({ email: instructorEmail }).select("+password_hash");
  const password_hash = await hashPassword(instructorPassword);

  if (existingUser) {
    existingUser.full_name = instructorFullName;
    existingUser.password_hash = password_hash;
    existingUser.roles = uniqueRoles([...existingUser.roles, "instructor"]);
    existingUser.is_active = true;
    await existingUser.save();
    return existingUser;
  }

  return UserModel.create({
    full_name: instructorFullName,
    email: instructorEmail,
    password_hash,
    roles: ["instructor"],
    is_active: true
  });
}

async function upsertSmokeCourses(instructorId: unknown) {
  const courses = [
    {
      title: "Sprint 2 Smoke React Microlearning",
      description:
        "A published free course used to verify Sprint 2 public catalog and course detail flows.",
      price: 0,
      level: "beginner",
      category: "technology",
      tags: ["sprint-2", "react", "smoke"],
      status: "published",
      total_lessons: 6,
      total_duration_min: 42,
      enrollment_count: 18
    },
    {
      title: "Sprint 2 Smoke Business Writing",
      description:
        "A published paid course used to verify Sprint 2 price filtering and paid course CTA states.",
      price: 299000,
      level: "intermediate",
      category: "business",
      tags: ["sprint-2", "business", "writing"],
      status: "published",
      total_lessons: 8,
      total_duration_min: 64,
      enrollment_count: 7
    },
    {
      title: "Sprint 2 Smoke Draft Course",
      description:
        "A draft course owned by the smoke instructor for verifying private instructor course flows.",
      price: 99000,
      level: "advanced",
      category: "design",
      tags: ["sprint-2", "draft"],
      status: "draft",
      total_lessons: 0,
      total_duration_min: 0,
      enrollment_count: 0
    }
  ] as const;

  for (const course of courses) {
    await CourseModel.findOneAndUpdate(
      {
        title: course.title,
        instructor_id: instructorId
      },
      {
        $set: {
          ...course,
          instructor_id: instructorId,
          is_free_preview: true
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );
  }

  await CourseModel.createIndexes();
  return courses.length;
}

async function main(): Promise<void> {
  await connectDatabase();

  try {
    const instructor = await seedInstructor();
    const courseCount = await upsertSmokeCourses(instructor._id);

    logger.info(
      {
        instructorEmail,
        courseCount
      },
      "Sprint 2 smoke seed completed"
    );
  } finally {
    await disconnectDatabase();
  }
}

void main();
