import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FormAlert } from "../features/auth/components/FormAlert";
import { CourseHero } from "../features/catalog/components/CourseHero";
import type { Course } from "../features/catalog/course.types";
import { ContentTree } from "../features/content/components/ContentTree";
import type {
  CourseSection,
  CreateSectionInput,
  SuccessResponse,
  UpdateSectionInput
} from "../features/content/content.types";
import { PublishChecklist } from "../features/instructor/components/PublishChecklist";
import {
  CREATE_SECTION_MUTATION,
  DELETE_LESSON_MUTATION,
  DELETE_SECTION_MUTATION,
  REORDER_LESSONS_MUTATION,
  REORDER_SECTIONS_MUTATION,
  UPDATE_SECTION_MUTATION
} from "../graphql/mutations/content";
import { PUBLISH_COURSE_MUTATION } from "../graphql/mutations/courses";
import { GET_COURSE_DETAIL_QUERY } from "../graphql/queries/courses";
import { Button } from "../shared/components/Button";
import { ErrorState } from "../shared/components/ErrorState";
import { LoadingState } from "../shared/components/LoadingState";
import { extractAppError } from "../shared/lib/formErrors";

export function InstructorCourseContentPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { data, loading, error, refetch } = useQuery<
    { getCourseById: Course | null },
    { id: string }
  >(GET_COURSE_DETAIL_QUERY, {
    variables: {
      id: courseId ?? ""
    },
    skip: !courseId
  });
  const [publishCourse, publishState] = useMutation<{ publishCourse: Course }, { id: string }>(
    PUBLISH_COURSE_MUTATION
  );
  const [createSection, createSectionState] = useMutation<
    { createSection: CourseSection },
    { input: CreateSectionInput }
  >(CREATE_SECTION_MUTATION);
  const [updateSection, updateSectionState] = useMutation<
    { updateSection: CourseSection },
    { id: string; input: UpdateSectionInput }
  >(UPDATE_SECTION_MUTATION);
  const [reorderSections, reorderSectionsState] = useMutation<
    { reorderSections: CourseSection[] },
    { courseId: string; sectionIds: string[] }
  >(REORDER_SECTIONS_MUTATION);
  const [deleteSection, deleteSectionState] = useMutation<
    { deleteSection: SuccessResponse },
    { id: string }
  >(DELETE_SECTION_MUTATION);
  const [reorderLessons, reorderLessonsState] = useMutation<
    { reorderLessons: CourseSection["lessons"] },
    { sectionId: string; lessonIds: string[] }
  >(REORDER_LESSONS_MUTATION);
  const [deleteLesson, deleteLessonState] = useMutation<
    { deleteLesson: SuccessResponse },
    { id: string }
  >(DELETE_LESSON_MUTATION);
  const [blockingField, setBlockingField] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isMutating =
    publishState.loading ||
    createSectionState.loading ||
    updateSectionState.loading ||
    reorderSectionsState.loading ||
    deleteSectionState.loading ||
    reorderLessonsState.loading ||
    deleteLessonState.loading;

  function resetFeedback() {
    setBlockingField(null);
    setFormError(null);
    setSuccessMessage(null);
  }

  function handleMutationError(errorValue: unknown) {
    const appError = extractAppError(errorValue);

    if (appError.field === "sections" || appError.field === "lessons") {
      setBlockingField(appError.field);
    }

    setFormError(appError.message);
  }

  function getLocalPublishBlock(course: Course) {
    const sections = course.sections ?? [];

    if (!course.title || !course.description || !course.level || !course.category) {
      return {
        field: "info",
        message: "Complete course information before publishing."
      };
    }

    if (sections.length === 0) {
      return {
        field: "sections",
        message: "Add at least one section before publishing."
      };
    }

    if (sections.some((section) => section.lesson_count <= 0)) {
      return {
        field: "lessons",
        message: "Every section needs at least one lesson before publishing."
      };
    }

    return null;
  }

  async function handlePublish() {
    if (!courseId) {
      return;
    }

    resetFeedback();

    if (course) {
      const localBlock = getLocalPublishBlock(course);

      if (localBlock) {
        setBlockingField(localBlock.field);
        setFormError(localBlock.message);
        return;
      }
    }

    try {
      await publishCourse({
        variables: {
          id: courseId
        }
      });
      await refetch();
      setSuccessMessage("Course published");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleCreateSection(input: CreateSectionInput) {
    resetFeedback();

    try {
      await createSection({
        variables: {
          input
        }
      });
      await refetch();
      setSuccessMessage("Section added");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleUpdateSection(id: string, input: UpdateSectionInput) {
    resetFeedback();

    try {
      await updateSection({
        variables: {
          id,
          input
        }
      });
      await refetch();
      setSuccessMessage("Section saved");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleReorderSections(sectionIds: string[]) {
    if (!courseId) {
      return;
    }

    resetFeedback();

    try {
      await reorderSections({
        variables: {
          courseId,
          sectionIds
        }
      });
      await refetch();
      setSuccessMessage("Sections reordered");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleDeleteSection(id: string) {
    if (!window.confirm("Delete this section and its draft lessons?")) {
      return;
    }

    resetFeedback();

    try {
      await deleteSection({
        variables: {
          id
        }
      });
      await refetch();
      setSuccessMessage("Section deleted");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleReorderLessons(sectionId: string, lessonIds: string[]) {
    resetFeedback();

    try {
      await reorderLessons({
        variables: {
          sectionId,
          lessonIds
        }
      });
      await refetch();
      setSuccessMessage("Lessons reordered");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  async function handleDeleteLesson(id: string) {
    if (!window.confirm("Delete this draft lesson?")) {
      return;
    }

    resetFeedback();

    try {
      await deleteLesson({
        variables: {
          id
        }
      });
      await refetch();
      setSuccessMessage("Lesson deleted");
    } catch (submitError) {
      handleMutationError(submitError);
    }
  }

  if (loading && !data) {
    return <LoadingState title="Loading content checklist" />;
  }

  if (error && !data) {
    const appError = extractAppError(error);
    return (
      <ErrorState
        title="Could not load content checklist"
        description={appError.message}
        actionLabel="Retry"
        onAction={() => void refetch()}
      />
    );
  }

  const course = data?.getCourseById;

  if (!course) {
    return <ErrorState title="Course not found" />;
  }

  return (
    <section className="page-stack">
      <CourseHero course={course} />
      {formError ? <FormAlert>{formError}</FormAlert> : null}
      {successMessage ? <FormAlert type="success">{successMessage}</FormAlert> : null}
      <PublishChecklist course={course} blockingField={blockingField} />
      <ContentTree
        courseId={course._id}
        sections={course.sections ?? []}
        isBusy={isMutating}
        onCreateSection={handleCreateSection}
        onUpdateSection={handleUpdateSection}
        onDeleteSection={handleDeleteSection}
        onReorderSections={handleReorderSections}
        onReorderLessons={handleReorderLessons}
        onDeleteLesson={handleDeleteLesson}
      />
      <section className="content-band">
        <p className="eyebrow">Publish action</p>
        <h2>{course.status === "published" ? "Course is published" : "Publish this course"}</h2>
        <p className="lede">
          Publishing is allowed only when the course has sections and every section has at least one
          lesson.
        </p>
        <div className="action-row">
          <Button
            onClick={() => void handlePublish()}
            disabled={isMutating || course.status === "published"}
          >
            {publishState.loading ? "Publishing" : "Publish course"}
          </Button>
          <Button asChild variant="secondary">
            <Link to={`/instructor/courses/${course._id}/edit`}>Back to edit</Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to={`/courses/${course._id}`}>View public detail</Link>
          </Button>
        </div>
      </section>
    </section>
  );
}
