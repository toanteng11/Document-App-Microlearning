import { connectDatabase, disconnectDatabase } from "../../config/db";
import { AuditLogModel } from "../../models/AuditLog.model";
import { CourseModel, type CourseDocument } from "../../models/Course.model";
import { EnrollmentModel, type EnrollmentDocument } from "../../models/Enrollment.model";
import { LessonModel, type LessonDocument } from "../../models/Lesson.model";
import { LessonProgressModel } from "../../models/LessonProgress.model";
import { MessageModel } from "../../models/Message.model";
import { NotificationModel } from "../../models/Notification.model";
import { PaymentSessionModel } from "../../models/PaymentSession.model";
import { SectionModel, type SectionDocument } from "../../models/Section.model";
import { SupportTicketModel } from "../../models/SupportTicket.model";
import { UploadAssetModel } from "../../models/UploadAsset.model";
import { UserModel, type UserDocument, type UserRole } from "../../models/User.model";
import { validatePasswordPolicy } from "../../modules/auth/auth.validation";
import { hashPassword } from "../../modules/auth/password.service";
import { logger } from "../../shared/logger/logger";

export type Sprint8UatSeedResult = {
  users: Record<"admin" | "instructor" | "learner" | "lockedLearner", string>;
  courses: Record<"free" | "paid" | "draft", string>;
  enrollmentId: string;
  pendingPaymentSessionId: string;
  counts: {
    users: number;
    courses: number;
    sections: number;
    lessons: number;
    notifications: number;
  };
};

const uatPassword = process.env.UAT_SEED_PASSWORD ?? "Sprint8Pass123";

const uatUsers = {
  admin: {
    email: process.env.UAT_ADMIN_EMAIL ?? "admin.sprint8@example.test",
    fullName: "Sprint 8 Admin",
    roles: ["admin"] as UserRole[],
    isActive: true,
    bio: "Release UAT administrator account."
  },
  instructor: {
    email: process.env.UAT_INSTRUCTOR_EMAIL ?? "instructor.sprint8@example.test",
    fullName: "Sprint 8 Instructor",
    roles: ["instructor"] as UserRole[],
    isActive: true,
    bio: "Instructor account for release UAT content review."
  },
  learner: {
    email: process.env.UAT_LEARNER_EMAIL ?? "learner.sprint8@example.test",
    fullName: "Sprint 8 Learner",
    roles: ["learner"] as UserRole[],
    isActive: true,
    bio: "Learner account for release UAT enrollment and progress checks."
  },
  lockedLearner: {
    email: process.env.UAT_LOCKED_LEARNER_EMAIL ?? "locked.learner.sprint8@example.test",
    fullName: "Sprint 8 Locked Learner",
    roles: ["learner"] as UserRole[],
    isActive: false,
    bio: "Locked learner account used to verify inactive-user handling."
  }
};

async function upsertUser(input: {
  email: string;
  fullName: string;
  roles: UserRole[];
  isActive: boolean;
  bio: string;
}): Promise<UserDocument> {
  const password_hash = await hashPassword(uatPassword);
  const existingUser = await UserModel.findOne({ email: input.email }).select("+password_hash");

  if (existingUser) {
    existingUser.full_name = input.fullName;
    existingUser.password_hash = password_hash;
    existingUser.roles = Array.from(new Set(input.roles));
    existingUser.is_active = input.isActive;
    existingUser.bio = input.bio;
    await existingUser.save();
    return existingUser;
  }

  return UserModel.create({
    full_name: input.fullName,
    email: input.email,
    password_hash,
    roles: input.roles,
    is_active: input.isActive,
    bio: input.bio
  }) as Promise<UserDocument>;
}

async function upsertCourse(input: {
  title: string;
  description: string;
  instructor: UserDocument;
  price: number;
  status: "draft" | "published";
  level: "beginner" | "intermediate" | "advanced";
  category: "technology" | "business" | "design" | "marketing" | "data_science";
  tags: string[];
  thumbnailUrl: string;
}): Promise<CourseDocument> {
  const course = await CourseModel.findOneAndUpdate(
    {
      title: input.title,
      instructor_id: input.instructor._id
    },
    {
      $set: {
        title: input.title,
        description: input.description,
        instructor_id: input.instructor._id,
        price: input.price,
        level: input.level,
        category: input.category,
        tags: input.tags,
        status: input.status,
        thumbnail_url: input.thumbnailUrl,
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

  if (!course) {
    throw new Error(`Could not upsert course: ${input.title}`);
  }

  return course as CourseDocument;
}

async function upsertSection(input: {
  course: CourseDocument;
  title: string;
  description: string;
  order: number;
}): Promise<SectionDocument> {
  const section = await SectionModel.findOneAndUpdate(
    {
      course_id: input.course._id,
      order: input.order
    },
    {
      $set: {
        course_id: input.course._id,
        title: input.title,
        description: input.description,
        order: input.order
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  if (!section) {
    throw new Error(`Could not upsert section: ${input.title}`);
  }

  return section as SectionDocument;
}

async function upsertLesson(input: {
  section: SectionDocument;
  course: CourseDocument;
  title: string;
  type: "video" | "flashcard" | "article";
  order: number;
  isFreePreview: boolean;
  durationMin: number;
  content: Record<string, unknown>;
}): Promise<LessonDocument> {
  const lesson = await LessonModel.findOneAndUpdate(
    {
      section_id: input.section._id,
      order: input.order
    },
    {
      $set: {
        section_id: input.section._id,
        course_id: input.course._id,
        title: input.title,
        type: input.type,
        order: input.order,
        is_free_preview: input.isFreePreview,
        duration_min: input.durationMin,
        content: input.content
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  if (!lesson) {
    throw new Error(`Could not upsert lesson: ${input.title}`);
  }

  return lesson as LessonDocument;
}

async function refreshCourseStats(course: CourseDocument): Promise<CourseDocument> {
  const lessons = await LessonModel.find({ course_id: course._id });
  const totalDuration = lessons.reduce((total, lesson) => total + (lesson.duration_min ?? 0), 0);
  const enrollmentCount = await EnrollmentModel.countDocuments({
    course_id: course._id,
    status: {
      $in: ["active", "completed"]
    }
  });

  const updatedCourse = await CourseModel.findByIdAndUpdate(
    course._id,
    {
      $set: {
        total_lessons: lessons.length,
        total_duration_min: totalDuration,
        enrollment_count: enrollmentCount
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!updatedCourse) {
    throw new Error(`Could not refresh course stats: ${course.title}`);
  }

  return updatedCourse as CourseDocument;
}

async function createCourseContent(courses: {
  freeCourse: CourseDocument;
  paidCourse: CourseDocument;
  draftCourse: CourseDocument;
}) {
  const freeSection = await upsertSection({
    course: courses.freeCourse,
    title: "Release UAT foundations",
    description: "Short lessons used to verify learner study and progress states.",
    order: 1
  });
  const paidSection = await upsertSection({
    course: courses.paidCourse,
    title: "Paid checkout sample",
    description: "Lesson used after the mock payment flow grants access.",
    order: 1
  });
  const draftSection = await upsertSection({
    course: courses.draftCourse,
    title: "Draft review sample",
    description: "Content used by instructor/admin review before publish.",
    order: 1
  });

  const longArticleBody =
    "This release UAT article explains how a learner consumes a microlearning lesson, checks key takeaways, and returns to the course dashboard after progress is saved. The content is intentionally concise but long enough to exercise article rendering and validation behavior in the backend contract.";

  const lessons = await Promise.all([
    upsertLesson({
      section: freeSection,
      course: courses.freeCourse,
      title: "Welcome to Sprint 8 UAT",
      type: "video",
      order: 1,
      isFreePreview: true,
      durationMin: 7,
      content: {
        video_url: "https://example.test/videos/sprint8-welcome.mp4",
        thumbnail_url: "https://example.test/images/sprint8-welcome.jpg",
        duration_seconds: 420,
        transcript: "Welcome to the release UAT course."
      }
    }),
    upsertLesson({
      section: freeSection,
      course: courses.freeCourse,
      title: "Microlearning recall cards",
      type: "flashcard",
      order: 2,
      isFreePreview: false,
      durationMin: 5,
      content: {
        cards: [
          {
            front: "What is microlearning?",
            back: "A short, focused learning activity designed for one objective."
          },
          {
            front: "What does progress tracking prove?",
            back: "It proves a learner can resume and complete learning activities."
          }
        ]
      }
    }),
    upsertLesson({
      section: freeSection,
      course: courses.freeCourse,
      title: "Release learning checklist",
      type: "article",
      order: 3,
      isFreePreview: false,
      durationMin: 6,
      content: {
        body: longArticleBody,
        reading_time_min: 4
      }
    }),
    upsertLesson({
      section: paidSection,
      course: courses.paidCourse,
      title: "Paid learner experience",
      type: "video",
      order: 1,
      isFreePreview: true,
      durationMin: 8,
      content: {
        video_url: "https://example.test/videos/sprint8-paid.mp4",
        thumbnail_url: "https://example.test/images/sprint8-paid.jpg",
        duration_seconds: 480,
        transcript: "This lesson validates the mock paid checkout path."
      }
    }),
    upsertLesson({
      section: draftSection,
      course: courses.draftCourse,
      title: "Draft content review",
      type: "article",
      order: 1,
      isFreePreview: false,
      durationMin: 4,
      content: {
        body: longArticleBody,
        reading_time_min: 3
      }
    })
  ]);

  return {
    sections: [freeSection, paidSection, draftSection],
    lessons
  };
}

async function seedActivity(input: {
  admin: UserDocument;
  instructor: UserDocument;
  learner: UserDocument;
  freeCourse: CourseDocument;
  paidCourse: CourseDocument;
  firstLesson: LessonDocument;
  now: Date;
}): Promise<{
  enrollment: EnrollmentDocument;
  pendingPaymentSessionId: string;
  notificationCount: number;
}> {
  const enrollment = (await EnrollmentModel.findOneAndUpdate(
    {
      learner_id: input.learner._id,
      course_id: input.freeCourse._id
    },
    {
      $set: {
        status: "active",
        progress_percent: 33,
        completed_at: null,
        last_accessed_at: input.now
      },
      $setOnInsert: {
        enrolled_at: input.now
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  )) as EnrollmentDocument;

  await LessonProgressModel.findOneAndUpdate(
    {
      enrollment_id: enrollment._id,
      lesson_id: input.firstLesson._id
    },
    {
      $set: {
        learner_id: input.learner._id,
        is_completed: false,
        last_position_sec: 120,
        completed_at: null
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true
    }
  );

  const paymentSession = await PaymentSessionModel.findOneAndUpdate(
    {
      learner_id: input.learner._id,
      course_id: input.paidCourse._id,
      status: "pending"
    },
    {
      $set: {
        amount: input.paidCourse.price,
        currency: "VND",
        expires_at: new Date(input.now.getTime() + 10 * 60 * 1000),
        paid_at: null,
        enrollment_id: null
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
      sender_id: input.learner._id,
      receiver_id: input.instructor._id,
      course_id: input.freeCourse._id,
      content: "I need one clarification for the Sprint 8 UAT lesson."
    },
    {
      $set: {
        is_read: false,
        moderation_status: "visible",
        deleted_at: null,
        sent_at: input.now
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
      created_by: input.learner._id,
      subject: "Sprint 8 UAT support ticket"
    },
    {
      $set: {
        description: "Support ticket used to verify release UAT support and admin triage.",
        category: "technical",
        status: "open",
        priority: "medium",
        assigned_to: input.admin._id,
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

  const expiresAt = new Date(input.now.getTime() + 90 * 24 * 60 * 60 * 1000);
  await Promise.all([
    NotificationModel.findOneAndUpdate(
      {
        user_id: input.instructor._id,
        type: "message",
        ref_id: message?._id,
        ref_type: "message"
      },
      {
        $set: {
          title: "Sprint 8 UAT message",
          body: "A learner sent a message for release UAT verification.",
          is_read: false,
          read_at: null,
          expires_at: expiresAt
        },
        $setOnInsert: {
          created_at: input.now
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
        user_id: input.admin._id,
        type: "ticket_update",
        ref_id: ticket?._id,
        ref_type: "support_ticket"
      },
      {
        $set: {
          title: "Sprint 8 UAT ticket",
          body: "A support ticket is ready for admin UAT triage.",
          is_read: false,
          read_at: null,
          expires_at: expiresAt
        },
        $setOnInsert: {
          created_at: input.now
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

  await UploadAssetModel.findOneAndUpdate(
    {
      storage_key: "sprint8/uat/avatar/learner.png"
    },
    {
      $set: {
        owner_id: input.learner._id,
        usage_type: "avatar",
        provider: "local",
        public_url: "https://example.test/uploads/sprint8/uat/avatar/learner.png",
        original_name: "learner.png",
        mime_type: "image/png",
        extension: "png",
        size_bytes: 1280,
        checksum_sha256: "2f82cfd57d3e5c2fa0814f89f4d7b9a06bf0a7d0f0f7ecf4e0c2fd5a3d4d8f8a",
        status: "linked",
        linked_to_type: "user",
        linked_to_id: String(input.learner._id),
        rejection_reason: null,
        linked_at: input.now,
        deleted_at: null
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
      target_id: "sprint-8-uat"
    },
    {
      $set: {
        actor_id: input.admin._id,
        request_id: "seed:sprint8:uat",
        metadata: {
          freeCourseId: String(input.freeCourse._id),
          paidCourseId: String(input.paidCourse._id),
          enrollmentId: String(enrollment._id),
          paymentSessionId: String(paymentSession?._id)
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

  const notificationCount = await NotificationModel.countDocuments({
    user_id: {
      $in: [input.admin._id, input.instructor._id]
    }
  });

  if (!paymentSession) {
    throw new Error("Could not upsert Sprint 8 UAT payment session");
  }

  return {
    enrollment,
    pendingPaymentSessionId: String(paymentSession._id),
    notificationCount
  };
}

async function ensureIndexes(): Promise<void> {
  await Promise.all([
    UserModel.createIndexes(),
    CourseModel.createIndexes(),
    SectionModel.createIndexes(),
    LessonModel.createIndexes(),
    EnrollmentModel.createIndexes(),
    PaymentSessionModel.createIndexes(),
    LessonProgressModel.createIndexes(),
    MessageModel.createIndexes(),
    SupportTicketModel.createIndexes(),
    NotificationModel.createIndexes(),
    UploadAssetModel.createIndexes(),
    AuditLogModel.createIndexes()
  ]);
}

export async function seedSprint8Uat(options: { now?: Date } = {}): Promise<Sprint8UatSeedResult> {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_UAT_SEED !== "true") {
    throw new Error("Sprint 8 UAT seed is blocked in production unless ALLOW_UAT_SEED=true");
  }

  validatePasswordPolicy(uatPassword, "UAT_SEED_PASSWORD");

  const now = options.now ?? new Date();
  const [admin, instructor, learner, lockedLearner] = await Promise.all([
    upsertUser(uatUsers.admin),
    upsertUser(uatUsers.instructor),
    upsertUser(uatUsers.learner),
    upsertUser(uatUsers.lockedLearner)
  ]);

  const [freeCourse, paidCourse, draftCourse] = await Promise.all([
    upsertCourse({
      title: "Sprint 8 UAT Free Microlearning Course",
      description:
        "Published free course used to verify enrollment, content access and learner progress.",
      instructor,
      price: 0,
      status: "published",
      level: "beginner",
      category: "technology",
      tags: ["sprint-8", "uat", "free"],
      thumbnailUrl: "https://example.test/images/sprint8-free-course.jpg"
    }),
    upsertCourse({
      title: "Sprint 8 UAT Paid Microlearning Course",
      description:
        "Published paid course used to verify the simulated payment countdown and access grant.",
      instructor,
      price: 199000,
      status: "published",
      level: "intermediate",
      category: "business",
      tags: ["sprint-8", "uat", "paid"],
      thumbnailUrl: "https://example.test/images/sprint8-paid-course.jpg"
    }),
    upsertCourse({
      title: "Sprint 8 UAT Draft Instructor Course",
      description:
        "Draft course used to verify instructor and admin review states before publishing.",
      instructor,
      price: 0,
      status: "draft",
      level: "beginner",
      category: "design",
      tags: ["sprint-8", "uat", "draft"],
      thumbnailUrl: "https://example.test/images/sprint8-draft-course.jpg"
    })
  ]);

  const { sections, lessons } = await createCourseContent({
    freeCourse,
    paidCourse,
    draftCourse
  });
  const [firstLesson] = lessons;

  if (!firstLesson) {
    throw new Error("Sprint 8 UAT lessons were not created");
  }

  const activity = await seedActivity({
    admin,
    instructor,
    learner,
    freeCourse,
    paidCourse,
    firstLesson,
    now
  });

  const [updatedFreeCourse, updatedPaidCourse, updatedDraftCourse] = await Promise.all([
    refreshCourseStats(freeCourse),
    refreshCourseStats(paidCourse),
    refreshCourseStats(draftCourse)
  ]);

  await ensureIndexes();

  return {
    users: {
      admin: admin.email,
      instructor: instructor.email,
      learner: learner.email,
      lockedLearner: lockedLearner.email
    },
    courses: {
      free: String(updatedFreeCourse._id),
      paid: String(updatedPaidCourse._id),
      draft: String(updatedDraftCourse._id)
    },
    enrollmentId: String(activity.enrollment._id),
    pendingPaymentSessionId: activity.pendingPaymentSessionId,
    counts: {
      users: 4,
      courses: 3,
      sections: sections.length,
      lessons: lessons.length,
      notifications: activity.notificationCount
    }
  };
}

async function main(): Promise<void> {
  await connectDatabase();

  try {
    const result = await seedSprint8Uat();
    logger.info(
      {
        users: result.users,
        courses: result.courses,
        enrollmentId: result.enrollmentId,
        pendingPaymentSessionId: result.pendingPaymentSessionId,
        counts: result.counts,
        passwordEnv: "UAT_SEED_PASSWORD"
      },
      "Sprint 8 UAT seed completed"
    );
  } finally {
    await disconnectDatabase();
  }
}

if (require.main === module) {
  void main();
}
