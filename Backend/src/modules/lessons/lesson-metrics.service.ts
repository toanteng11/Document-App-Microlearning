import { Types } from "mongoose";
import { CourseModel } from "../../models/Course.model";
import { LessonModel } from "../../models/Lesson.model";
import { SectionModel } from "../../models/Section.model";

export async function getSectionLessonCount(sectionId: Types.ObjectId): Promise<number> {
  return LessonModel.countDocuments({
    section_id: sectionId
  });
}

export async function getCourseContentReadiness(courseId: Types.ObjectId): Promise<{
  sectionCount: number;
  sectionWithoutLessonCount: number;
}> {
  const sections = await SectionModel.find({ course_id: courseId }).select("_id");

  if (sections.length === 0) {
    return {
      sectionCount: 0,
      sectionWithoutLessonCount: 0
    };
  }

  const sectionIds = sections.map((section) => section._id);
  const lessonCounts = await LessonModel.aggregate<{ _id: Types.ObjectId; count: number }>([
    {
      $match: {
        course_id: courseId,
        section_id: {
          $in: sectionIds
        }
      }
    },
    {
      $group: {
        _id: "$section_id",
        count: {
          $sum: 1
        }
      }
    }
  ]);
  const sectionIdsWithLessons = new Set(lessonCounts.map((lessonCount) => String(lessonCount._id)));

  return {
    sectionCount: sections.length,
    sectionWithoutLessonCount: sections.filter(
      (section) => !sectionIdsWithLessons.has(String(section._id))
    ).length
  };
}

export async function recomputeCourseContentStats(courseId: Types.ObjectId): Promise<{
  totalLessons: number;
  totalDurationMin: number;
}> {
  const [stats] = await LessonModel.aggregate<{
    totalLessons: number;
    totalDurationMin: number;
  }>([
    {
      $match: {
        course_id: courseId
      }
    },
    {
      $group: {
        _id: "$course_id",
        totalLessons: {
          $sum: 1
        },
        totalDurationMin: {
          $sum: {
            $ifNull: ["$duration_min", 0]
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalLessons: 1,
        totalDurationMin: 1
      }
    }
  ]);
  const totalLessons = stats?.totalLessons ?? 0;
  const totalDurationMin = Math.ceil(stats?.totalDurationMin ?? 0);

  await CourseModel.findByIdAndUpdate(courseId, {
    $set: {
      total_lessons: totalLessons,
      total_duration_min: totalDurationMin
    }
  });

  return {
    totalLessons,
    totalDurationMin
  };
}
