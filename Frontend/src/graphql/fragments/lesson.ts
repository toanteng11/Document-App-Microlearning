import { gql } from "@apollo/client";

export const LESSON_CONTENT_FIELDS = gql`
  fragment LessonContentFields on LessonContent {
    __typename
    ... on VideoContent {
      video_url
      thumbnail_url
      duration_seconds
      transcript
    }
    ... on FlashcardContent {
      cards {
        front
        back
      }
    }
    ... on ArticleContent {
      body
      reading_time_min
    }
  }
`;

export const LESSON_FIELDS = gql`
  ${LESSON_CONTENT_FIELDS}

  fragment LessonFields on Lesson {
    _id
    section_id
    course_id
    title
    type
    order
    is_free_preview
    duration_min
    content {
      ...LessonContentFields
    }
    created_at
    updated_at
  }
`;
