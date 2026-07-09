import { useMutation } from "@apollo/client/react";
import * as React from "react";
import type { CourseLesson, FlashcardLessonContent } from "../../catalog/course.types";
import type { LessonProgressItem, LessonProgressResult } from "../learning.types";
import { MARK_LESSON_COMPLETE_MUTATION } from "../../../graphql/mutations/progress";
import { Button } from "../../../shared/components/Button";
import { extractAppError } from "../../../shared/lib/formErrors";

type FlashcardLessonPlayerProps = {
  enrollmentId: string;
  lesson: CourseLesson;
  progress: LessonProgressItem | null;
  onCompleted(): void;
};

type MarkLessonCompleteData = {
  markLessonComplete: LessonProgressResult;
};

function getFlashcardContent(lesson: CourseLesson): FlashcardLessonContent | null {
  return lesson.content?.__typename === "FlashcardContent" ? lesson.content : null;
}

export function FlashcardLessonPlayer({
  enrollmentId,
  lesson,
  progress,
  onCompleted
}: FlashcardLessonPlayerProps) {
  const content = getFlashcardContent(lesson);
  const [cardIndex, setCardIndex] = React.useState(0);
  const [isFlipped, setIsFlipped] = React.useState(false);
  const [visitedCards, setVisitedCards] = React.useState(() => new Set([0]));
  const [error, setError] = React.useState<string | null>(null);
  const [markComplete, completeState] = useMutation<MarkLessonCompleteData>(
    MARK_LESSON_COMPLETE_MUTATION
  );

  if (!content?.cards.length) {
    return (
      <div className="empty-state">
        <h2>Flashcards unavailable</h2>
        <p className="empty-copy">This lesson does not include cards.</p>
      </div>
    );
  }

  const cards = content.cards;
  const card = cards[cardIndex];
  const canComplete = progress?.is_completed || visitedCards.size >= cards.length;

  function goToCard(nextIndex: number) {
    const safeIndex = Math.min(cards.length - 1, Math.max(0, nextIndex));

    setCardIndex(safeIndex);
    setIsFlipped(false);
    setVisitedCards((current) => new Set([...current, safeIndex]));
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
      <button className="flashcard-view" type="button" onClick={() => setIsFlipped((value) => !value)}>
        <span>{isFlipped ? "Back" : "Front"}</span>
        <strong>{isFlipped ? card.back : card.front}</strong>
      </button>
      <p className="form-footer">
        Card {cardIndex + 1} of {cards.length}
      </p>
      <div className="action-row">
        <Button type="button" variant="secondary" disabled={cardIndex === 0} onClick={() => goToCard(cardIndex - 1)}>
          Previous card
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={cardIndex === cards.length - 1}
          onClick={() => goToCard(cardIndex + 1)}
        >
          Next card
        </Button>
      </div>
      {error ? <p className="inline-alert">{error}</p> : null}
      <Button type="button" disabled={!canComplete || completeState.loading} onClick={() => void handleComplete()}>
        {progress?.is_completed ? "Completed" : completeState.loading ? "Completing" : "Mark complete"}
      </Button>
    </div>
  );
}
