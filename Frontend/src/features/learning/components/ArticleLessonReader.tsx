import { useMutation } from "@apollo/client/react";
import type { CourseLesson, ArticleLessonContent } from "../../catalog/course.types";
import type { LessonProgressItem, LessonProgressResult } from "../learning.types";
import { MARK_LESSON_COMPLETE_MUTATION } from "../../../graphql/mutations/progress";
import { Button } from "../../../shared/components/Button";
import { extractAppError } from "../../../shared/lib/formErrors";
import * as React from "react";

type ArticleLessonReaderProps = {
  enrollmentId: string;
  lesson: CourseLesson;
  progress: LessonProgressItem | null;
  onCompleted(): void;
};

type MarkLessonCompleteData = {
  markLessonComplete: LessonProgressResult;
};

function getArticleContent(lesson: CourseLesson): ArticleLessonContent | null {
  return lesson.content?.__typename === "ArticleContent" ? lesson.content : null;
}

export function ArticleLessonReader({
  enrollmentId,
  lesson,
  progress,
  onCompleted
}: ArticleLessonReaderProps) {
  const content = getArticleContent(lesson);
  const [error, setError] = React.useState<string | null>(null);
  const [markComplete, completeState] = useMutation<MarkLessonCompleteData>(
    MARK_LESSON_COMPLETE_MUTATION
  );

  if (!content) {
    return (
      <div className="empty-state">
        <h2>Article unavailable</h2>
        <p className="empty-copy">This lesson does not include article content.</p>
      </div>
    );
  }

  async function handleComplete() {
    setError(null);

    try {
      await markComplete({
        variables: {
          enrollmentId,
          lessonId: lesson._id
        }
      });
      onCompleted();
    } catch (nextError) {
      setError(extractAppError(nextError).message);
    }
  }

  return (
    <div className="lesson-content-panel">
      <article className="article-reader">
        {content.reading_time_min ? <p className="eyebrow">{content.reading_time_min} min read</p> : null}
        <p>{content.body}</p>
      </article>
      {error ? <p className="inline-alert">{error}</p> : null}
      <Button type="button" disabled={completeState.loading} onClick={() => void handleComplete()}>
        {progress?.is_completed ? "Completed" : completeState.loading ? "Completing" : "Mark complete"}
      </Button>
    </div>
  );
}
