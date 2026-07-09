import { gql } from "@apollo/client";
import { LESSON_FIELDS } from "./lesson";

export const SECTION_FIELDS = gql`
  ${LESSON_FIELDS}

  fragment SectionFields on Section {
    _id
    course_id
    title
    description
    order
    lesson_count
    lessons {
      ...LessonFields
    }
    created_at
    updated_at
  }
`;
