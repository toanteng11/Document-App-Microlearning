import { useQuery } from "@apollo/client/react";
import { useParams } from "react-router-dom";
import { ArticleLessonReader } from "../features/learning/components/ArticleLessonReader";
import { FlashcardLessonPlayer } from "../features/learning/components/FlashcardLessonPlayer";
import { LessonPlayerShell } from "../features/learning/components/LessonPlayerShell";
import { VideoLessonPlayer } from "../features/learning/components/VideoLessonPlayer";
import type {
  CourseProgressResult,
  LessonProgressItem
} from "../features/learning/learning.types";
import type { CourseLesson } from "../features/catalog/course.types";
import { GET_LESSON_BY_ID_QUERY } from "../graphql/queries/content";
import {
  GET_COURSE_PROGRESS_QUERY,
  GET_LESSON_PROGRESS_QUERY
} from "../graphql/queries/progress";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";

type CourseProgressData = {
  getCourseProgress: CourseProgressResult;
};

type LessonData = {
  getLessonById: CourseLesson | null;
};

type LessonProgressData = {
  getLessonProgress: LessonProgressItem | null;
};

export function LearnerLessonPlayerPage() {
  const { enrollmentId, lessonId } = useParams<{
    enrollmentId: string;
    lessonId: string;
  }>();
  const progressQuery = useQuery<CourseProgressData>(GET_COURSE_PROGRESS_QUERY, {
    variables: {
      enrollmentId: enrollmentId ?? ""
    },
    skip: !enrollmentId,
    fetchPolicy: "cache-and-network"
  });
  const lessonQuery = useQuery<LessonData>(GET_LESSON_BY_ID_QUERY, {
    variables: {
      id: lessonId ?? ""
    },
    skip: !lessonId,
    fetchPolicy: "network-only"
  });
  const lessonProgressQuery = useQuery<LessonProgressData>(GET_LESSON_PROGRESS_QUERY, {
    variables: {
      enrollmentId: enrollmentId ?? "",
      lessonId: lessonId ?? ""
    },
    skip: !enrollmentId || !lessonId,
    fetchPolicy: "network-only"
  });

  if (!enrollmentId || !lessonId) {
    return <ErrorState title="Lesson URL is incomplete" />;
  }

  if ((progressQuery.loading && !progressQuery.data) || (lessonQuery.loading && !lessonQuery.data)) {
    return <LoadingState title="Loading lesson player" />;
  }

  const loadError = progressQuery.error ?? lessonQuery.error;

  if (loadError) {
    return (
      <ErrorState
        title="Could not load lesson"
        description={loadError.message}
        actionLabel="Retry"
        onAction={() => {
          void progressQuery.refetch();
          void lessonQuery.refetch();
          void lessonProgressQuery.refetch();
        }}
      />
    );
  }

  const courseProgress = progressQuery.data?.getCourseProgress;
  const lesson = lessonQuery.data?.getLessonById;

  if (!courseProgress || !lesson) {
    return <ErrorState title="Lesson not found" />;
  }

  const progressFromTree = courseProgress.sections
    .flatMap((section) => section.lessons)
    .find((item) => item.lesson._id === lesson._id);
  const lessonProgress = lessonProgressQuery.data?.getLessonProgress ?? progressFromTree ?? null;

  function handleCompleted() {
    void progressQuery.refetch();
    void lessonProgressQuery.refetch();
  }

  return (
    <LessonPlayerShell progress={courseProgress} lesson={lesson}>
      {lesson.type === "video" ? (
        <VideoLessonPlayer
          enrollmentId={enrollmentId}
          lesson={lesson}
          progress={lessonProgress}
          onCompleted={handleCompleted}
        />
      ) : null}
      {lesson.type === "flashcard" ? (
        <FlashcardLessonPlayer
          enrollmentId={enrollmentId}
          lesson={lesson}
          progress={lessonProgress}
          onCompleted={handleCompleted}
        />
      ) : null}
      {lesson.type === "article" ? (
        <ArticleLessonReader
          enrollmentId={enrollmentId}
          lesson={lesson}
          progress={lessonProgress}
          onCompleted={handleCompleted}
        />
      ) : null}
    </LessonPlayerShell>
  );
}
