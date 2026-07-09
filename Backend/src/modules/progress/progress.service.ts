import { env } from "../../config/env";
import { CourseModel } from "../../models/Course.model";
import {
  EnrollmentModel,
  type EnrollmentDocument
} from "../../models/Enrollment.model";
import { LessonModel, type LessonDocument } from "../../models/Lesson.model";
import {
  LessonProgressModel,
  type LessonProgressDocument
} from "../../models/LessonProgress.model";
import { SectionModel } from "../../models/Section.model";
import type { GraphQLContext } from "../../graphql/context";
import { AuthorizationError, NotFoundError, ValidationError } from "../../shared/errors";
import { requireAuth, requireCsrf, requireRole } from "../auth/auth.guards";
import type { VideoLessonContent } from "../lessons/lesson.types";
import { notificationService } from "../../services/notification.service";
import type {
  CourseProgressResult,
  LessonProgressResult,
  LessonProgressView
} from "./progress.types";
import { normalizeProgressObjectId, normalizeVideoPosition } from "./progress.validation";

type EmbeddedLessonProgressView = Extract<LessonProgressView, { lesson?: LessonDocument }> & {
  lesson: LessonDocument;
};

function hasEmbeddedLesson(progress: LessonProgressView): progress is EmbeddedLessonProgressView {
  return Boolean((progress as EmbeddedLessonProgressView).lesson);
}

async function findEnrollmentOrThrow(id: string): Promise<EnrollmentDocument> {
  const normalizedId = normalizeProgressObjectId(id, "enrollmentId");
  const enrollment = (await EnrollmentModel.findById(
    normalizedId
  )) as EnrollmentDocument | null;

  if (!enrollment) {
    throw new NotFoundError("Enrollment khong ton tai");
  }

  return enrollment;
}

async function findLessonOrThrow(id: string): Promise<LessonDocument> {
  const normalizedId = normalizeProgressObjectId(id, "lessonId");
  const lesson = (await LessonModel.findById(normalizedId)) as LessonDocument | null;

  if (!lesson) {
    throw new NotFoundError("Lesson khong ton tai");
  }

  return lesson;
}

function assertEnrollmentOwner(enrollment: EnrollmentDocument, userId: string): void {
  if (String(enrollment.learner_id) !== userId) {
    throw new AuthorizationError("Ban khong co quyen truy cap progress nay");
  }
}

function assertActiveEnrollment(enrollment: EnrollmentDocument): void {
  if (enrollment.status !== "active") {
    throw new ValidationError("Chi enrollment dang active moi co the cap nhat progress", {
      field: "enrollmentId",
      domainCode: "ENROLLMENT_NOT_ACTIVE"
    });
  }
}

function assertLessonBelongsToEnrollmentCourse(
  enrollment: EnrollmentDocument,
  lesson: LessonDocument
): void {
  if (String(enrollment.course_id) !== String(lesson.course_id)) {
    throw new ValidationError("Lesson khong thuoc khoa hoc cua enrollment", {
      field: "lessonId",
      domainCode: "LESSON_NOT_IN_ENROLLMENT_COURSE"
    });
  }
}

function getVideoDurationSeconds(lesson: LessonDocument): number {
  const content = lesson.content as Partial<VideoLessonContent> | null;
  const duration = content?.duration_seconds;

  if (!Number.isInteger(duration) || Number(duration) <= 0) {
    throw new ValidationError("Video lesson thieu duration hop le", {
      field: "lessonId",
      domainCode: "VIDEO_DURATION_REQUIRED"
    });
  }

  return Number(duration);
}

async function loadOwnedEnrollment(input: {
  enrollmentId: string;
  context: GraphQLContext;
  requireActive?: boolean;
}): Promise<EnrollmentDocument> {
  const user = requireAuth(input.context);
  requireRole(user, "learner");

  const enrollment = await findEnrollmentOrThrow(input.enrollmentId);
  assertEnrollmentOwner(enrollment, user._id);

  if (input.requireActive) {
    assertActiveEnrollment(enrollment);
  }

  return enrollment;
}

async function recalculateEnrollmentProgress(
  enrollment: EnrollmentDocument,
  now: Date
): Promise<EnrollmentDocument> {
  const wasCompleted = enrollment.status === "completed";
  const [totalLessons, completedLessons] = await Promise.all([
    LessonModel.countDocuments({
      course_id: enrollment.course_id
    }),
    LessonProgressModel.countDocuments({
      enrollment_id: enrollment._id,
      is_completed: true
    })
  ]);

  if (totalLessons <= 0) {
    enrollment.progress_percent = 0;
    enrollment.last_accessed_at = now;
    await enrollment.save();
    return enrollment;
  }

  enrollment.progress_percent = Math.min(
    100,
    Math.round((completedLessons / totalLessons) * 10000) / 100
  );
  enrollment.last_accessed_at = now;

  if (enrollment.progress_percent >= 100) {
    enrollment.status = "completed";
    enrollment.completed_at = enrollment.completed_at ?? now;
  }

  await enrollment.save();

  if (!wasCompleted && enrollment.status === "completed") {
    await notificationService.create({
      userId: String(enrollment.learner_id),
      type: "course_complete",
      title: "Hoan thanh khoa hoc",
      body: "Ban da hoan thanh 100% khoa hoc.",
      refId: String(enrollment._id),
      refType: "enrollment"
    });
  }

  return enrollment;
}

export async function getLessonProgress(
  enrollmentId: string,
  lessonId: string,
  context: GraphQLContext
): Promise<LessonProgressDocument | null> {
  const enrollment = await loadOwnedEnrollment({ enrollmentId, context });
  const lesson = await findLessonOrThrow(lessonId);
  assertLessonBelongsToEnrollmentCourse(enrollment, lesson);

  return LessonProgressModel.findOne({
    enrollment_id: enrollment._id,
    lesson_id: lesson._id
  }) as Promise<LessonProgressDocument | null>;
}

export async function updateVideoPosition(
  enrollmentId: string,
  lessonId: string,
  positionSec: number,
  context: GraphQLContext
): Promise<LessonProgressDocument> {
  requireCsrf(context);

  const enrollment = await loadOwnedEnrollment({
    enrollmentId,
    context,
    requireActive: true
  });
  const lesson = await findLessonOrThrow(lessonId);
  assertLessonBelongsToEnrollmentCourse(enrollment, lesson);

  if (lesson.type !== "video") {
    throw new ValidationError("Chi video lesson moi luu position", {
      field: "lessonId",
      domainCode: "LESSON_NOT_VIDEO"
    });
  }

  const normalizedPosition = normalizeVideoPosition(positionSec);
  const durationSeconds = getVideoDurationSeconds(lesson);
  const clampedPosition = Math.min(normalizedPosition, durationSeconds);
  const progress = (await LessonProgressModel.findOneAndUpdate(
    {
      enrollment_id: enrollment._id,
      lesson_id: lesson._id
    },
    {
      $setOnInsert: {
        learner_id: enrollment.learner_id,
        is_completed: false,
        completed_at: null
      },
      $set: {
        last_position_sec: clampedPosition
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true
    }
  )) as LessonProgressDocument;

  enrollment.last_accessed_at = context.now;
  await enrollment.save();
  return progress;
}

export async function markLessonComplete(
  enrollmentId: string,
  lessonId: string,
  context: GraphQLContext
): Promise<LessonProgressResult> {
  requireCsrf(context);

  const enrollment = await loadOwnedEnrollment({
    enrollmentId,
    context,
    requireActive: true
  });
  const lesson = await findLessonOrThrow(lessonId);
  assertLessonBelongsToEnrollmentCourse(enrollment, lesson);

  if (lesson.type === "video") {
    const durationSeconds = getVideoDurationSeconds(lesson);
    const existingProgress = (await LessonProgressModel.findOne({
      enrollment_id: enrollment._id,
      lesson_id: lesson._id
    })) as LessonProgressDocument | null;
    const watchedPercent = ((existingProgress?.last_position_sec ?? 0) / durationSeconds) * 100;

    if (watchedPercent < env.VIDEO_COMPLETION_THRESHOLD_PERCENT) {
      throw new ValidationError("Can xem du 80% video truoc khi hoan thanh lesson", {
        field: "lessonId",
        domainCode: "VIDEO_COMPLETION_THRESHOLD_NOT_MET"
      });
    }
  }

  const progress = (await LessonProgressModel.findOneAndUpdate(
    {
      enrollment_id: enrollment._id,
      lesson_id: lesson._id
    },
    {
      $setOnInsert: {
        learner_id: enrollment.learner_id,
        last_position_sec: lesson.type === "video" ? 0 : null
      },
      $set: {
        is_completed: true,
        completed_at: context.now
      }
    },
    {
      new: true,
      upsert: true,
      runValidators: true
    }
  )) as LessonProgressDocument;
  const updatedEnrollment = await recalculateEnrollmentProgress(enrollment, context.now);

  return {
    lessonProgress: progress,
    enrollment: updatedEnrollment
  };
}

export async function getCourseProgress(
  enrollmentId: string,
  context: GraphQLContext
): Promise<CourseProgressResult> {
  const enrollment = await loadOwnedEnrollment({ enrollmentId, context });
  const course = await CourseModel.findById(enrollment.course_id);

  if (!course) {
    throw new NotFoundError("Khoa hoc khong ton tai");
  }

  const [sections, lessons, progressItems] = await Promise.all([
    SectionModel.find({ course_id: enrollment.course_id }).sort({ order: 1 }),
    LessonModel.find({ course_id: enrollment.course_id }).sort({ section_id: 1, order: 1 }),
    LessonProgressModel.find({ enrollment_id: enrollment._id })
  ]);
  const progressByLessonId = new Map(
    progressItems.map((progress) => [String(progress.lesson_id), progress])
  );
  const lessonsBySectionId = new Map<string, LessonDocument[]>();

  for (const lesson of lessons as LessonDocument[]) {
    const key = String(lesson.section_id);
    const currentLessons = lessonsBySectionId.get(key) ?? [];
    currentLessons.push(lesson);
    lessonsBySectionId.set(key, currentLessons);
  }

  return {
    enrollment,
    sections: sections.map((section) => {
      const sectionLessons = lessonsBySectionId.get(String(section._id)) ?? [];
      const lessonProgressViews: LessonProgressView[] = sectionLessons.map((lesson) => {
        const persistedProgress = progressByLessonId.get(String(lesson._id));

        if (persistedProgress) {
          return persistedProgress;
        }

        return {
          _id: `pending:${String(enrollment._id)}:${String(lesson._id)}`,
          lesson_id: lesson._id,
          lesson,
          is_completed: false,
          last_position_sec: null,
          completed_at: null,
          updated_at: enrollment.updated_at ?? enrollment.enrolled_at
        };
      });
      const completedCount = lessonProgressViews.filter((progress) => progress.is_completed).length;

      return {
        section,
        lessons: lessonProgressViews,
        completed_count: completedCount,
        total_count: sectionLessons.length
      };
    })
  };
}

export function resolveProgressLesson(
  progress: LessonProgressView
): Promise<LessonDocument> | LessonDocument {
  if (hasEmbeddedLesson(progress)) {
    return progress.lesson;
  }

  return LessonModel.findById(progress.lesson_id).then((lesson) => {
    if (!lesson) {
      throw new NotFoundError("Lesson khong ton tai");
    }

    return lesson as LessonDocument;
  });
}
