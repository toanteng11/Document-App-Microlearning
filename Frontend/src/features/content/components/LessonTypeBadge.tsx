import type { LessonType } from "../content.types";
import { getLessonTypeLabel } from "../lessonContent";

type LessonTypeBadgeProps = {
  type: LessonType;
};

export function LessonTypeBadge({ type }: LessonTypeBadgeProps) {
  return <span className={`lesson-type lesson-type--${type}`}>{getLessonTypeLabel(type)}</span>;
}
