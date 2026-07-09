import { useMutation } from "@apollo/client/react";
import * as React from "react";
import type { CourseLesson, VideoLessonContent } from "../../catalog/course.types";
import type { LessonProgressItem, LessonProgressResult } from "../learning.types";
import {
  MARK_LESSON_COMPLETE_MUTATION,
  UPDATE_VIDEO_POSITION_MUTATION
} from "../../../graphql/mutations/progress";
import { Button } from "../../../shared/components/Button";
import { extractAppError } from "../../../shared/lib/formErrors";

type VideoLessonPlayerProps = {
  enrollmentId: string;
  lesson: CourseLesson;
  progress: LessonProgressItem | null;
  onCompleted(): void;
};

type UpdateVideoPositionData = {
  updateVideoPosition: LessonProgressItem;
};

type MarkLessonCompleteData = {
  markLessonComplete: LessonProgressResult;
};

function getVideoContent(lesson: CourseLesson): VideoLessonContent | null {
  return lesson.content?.__typename === "VideoContent" ? lesson.content : null;
}

export function VideoLessonPlayer({
  enrollmentId,
  lesson,
  progress,
  onCompleted
}: VideoLessonPlayerProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = React.useRef<number>(progress?.last_position_sec ?? 0);
  const [position, setPosition] = React.useState(progress?.last_position_sec ?? 0);
  const [localError, setLocalError] = React.useState<string | null>(null);
  const [updateVideoPosition] = useMutation<UpdateVideoPositionData>(UPDATE_VIDEO_POSITION_MUTATION);
  const [markComplete, completeState] = useMutation<MarkLessonCompleteData>(
    MARK_LESSON_COMPLETE_MUTATION
  );
  const content = getVideoContent(lesson);

  const savePosition = React.useCallback(
    async (nextPosition = videoRef.current?.currentTime ?? position) => {
      const normalizedPosition = Math.max(0, Math.floor(nextPosition));

      if (Math.abs(normalizedPosition - lastSavedRef.current) < 1) {
        return;
      }

      lastSavedRef.current = normalizedPosition;
      await updateVideoPosition({
        variables: {
          enrollmentId,
          lessonId: lesson._id,
          positionSec: normalizedPosition
        }
      });
    },
    [enrollmentId, lesson._id, position, updateVideoPosition]
  );

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      if (videoRef.current && !videoRef.current.paused) {
        void savePosition(videoRef.current.currentTime);
      }
    }, 10_000);

    return () => window.clearInterval(timer);
  }, [savePosition]);

  if (!content) {
    return (
      <div className="empty-state">
        <h2>Video unavailable</h2>
        <p className="empty-copy">This lesson does not include playable video content.</p>
      </div>
    );
  }

  const watchedPercent =
    content.duration_seconds > 0 ? Math.min(100, (position / content.duration_seconds) * 100) : 0;
  const canComplete = watchedPercent >= 80 || Boolean(progress?.is_completed);

  async function handleComplete() {
    setLocalError(null);

    try {
      await savePosition();
      await markComplete({
        variables: {
          enrollmentId,
          lessonId: lesson._id
        }
      });
      onCompleted();
    } catch (error) {
      setLocalError(extractAppError(error).message);
    }
  }

  return (
    <div className="lesson-content-panel">
      <video
        ref={videoRef}
        controls
        src={content.video_url}
        poster={content.thumbnail_url ?? undefined}
        onLoadedMetadata={() => {
          if (videoRef.current && (progress?.last_position_sec ?? 0) > 0) {
            videoRef.current.currentTime = progress?.last_position_sec ?? 0;
          }
        }}
        onPause={() => void savePosition()}
        onTimeUpdate={(event) => {
          setPosition(Math.floor(event.currentTarget.currentTime));
        }}
      />
      <div className="progress-meter" aria-label={`Watched ${Math.round(watchedPercent)}%`}>
        <span style={{ width: `${watchedPercent}%` }} />
      </div>
      <p className="form-footer">
        Watched {Math.round(watchedPercent)}%. Complete is enabled after 80% watched.
      </p>
      {content.transcript ? (
        <details className="transcript-panel">
          <summary>Transcript</summary>
          <p>{content.transcript}</p>
        </details>
      ) : null}
      {localError ? <p className="inline-alert">{localError}</p> : null}
      <Button type="button" disabled={!canComplete || completeState.loading} onClick={() => void handleComplete()}>
        {progress?.is_completed ? "Completed" : completeState.loading ? "Completing" : "Mark complete"}
      </Button>
    </div>
  );
}
