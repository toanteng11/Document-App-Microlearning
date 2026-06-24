import { gql } from "@apollo/client";

export const COURSE_CARD_FIELDS = gql`
  fragment CourseCardFields on Course {
    _id
    title
    description
    thumbnail_url
    price
    level
    category
    tags
    status
    is_free_preview
    total_lessons
    total_duration_min
    enrollment_count
    created_at
    updated_at
    instructor {
      _id
      full_name
      email
      avatar_url
    }
  }
`;

export const COURSE_DETAIL_FIELDS = gql`
  ${COURSE_CARD_FIELDS}

  fragment CourseDetailFields on Course {
    ...CourseCardFields
    sections {
      _id
      title
      description
      order
      lesson_count
    }
  }
`;
