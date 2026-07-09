# 03 - Database, GraphQL & API Plan

> **Muc dich:** Chot database schema, indexes, GraphQL contract va API examples cho Sprint 3 Section/Lesson content tree.

---

## 1. Database Collections

### 1.1 `sections`

| Field         | Type        | Required | Rule            |
| ------------- | ----------- | -------- | --------------- |
| `_id`         | ObjectId    | Yes      | Mongo generated |
| `course_id`   | ObjectId    | Yes      | ref `courses`   |
| `title`       | String      | Yes      | 2-150 chars     |
| `description` | String/null | No       | max 500 chars   |
| `order`       | Number      | Yes      | integer >= 1    |
| `created_at`  | Date        | Yes      | auto            |
| `updated_at`  | Date        | Yes      | auto            |

Indexes:

| Index                        | Type   | Purpose                         |
| ---------------------------- | ------ | ------------------------------- |
| `{ course_id: 1, order: 1 }` | unique | Stable section order per course |
| `{ course_id: 1 }`           | normal | Load all sections for course    |

### 1.2 `lessons`

| Field             | Type        | Required | Rule                            |
| ----------------- | ----------- | -------- | ------------------------------- |
| `_id`             | ObjectId    | Yes      | Mongo generated                 |
| `section_id`      | ObjectId    | Yes      | ref `sections`                  |
| `course_id`       | ObjectId    | Yes      | denormalized from section       |
| `title`           | String      | Yes      | 2-150 chars                     |
| `type`            | String      | Yes      | `video`, `flashcard`, `article` |
| `order`           | Number      | Yes      | integer >= 1                    |
| `is_free_preview` | Boolean     | Yes      | default false                   |
| `duration_min`    | Number/null | No       | >= 0                            |
| `content`         | Object      | Yes      | validated by type               |
| `created_at`      | Date        | Yes      | auto                            |
| `updated_at`      | Date        | Yes      | auto                            |

Indexes:

| Index                         | Type   | Purpose                               |
| ----------------------------- | ------ | ------------------------------------- |
| `{ section_id: 1, order: 1 }` | unique | Stable lesson order per section       |
| `{ course_id: 1 }`            | normal | Course total/recompute/public outline |
| `{ section_id: 1 }`           | normal | Load lessons by section               |

---

## 2. Data Consistency Rules

| Rule                              | Implementation                                      |
| --------------------------------- | --------------------------------------------------- |
| Section order starts at 1         | Service computes next order                         |
| Lesson order starts at 1          | Service computes next order                         |
| Reorder must be full list         | Validate exact set and no duplicate                 |
| Lesson belongs to one section     | `section_id` required                               |
| Lesson denormalizes `course_id`   | Set from section on create                          |
| Course totals are service-owned   | Recompute after create/update/delete lesson         |
| Publish checks sections/lessons   | Count from DB, not client payload                   |
| Delete published/progress content | Return `CONFLICT` until archive/version flow exists |

---

## 3. GraphQL Types

```graphql
enum LessonType {
  video
  flashcard
  article
}

type Section {
  _id: ID!
  course_id: ID!
  title: String!
  description: String
  order: Int!
  lessons: [Lesson!]
  lesson_count: Int!
  created_at: Date!
  updated_at: Date
}

type Lesson {
  _id: ID!
  section_id: ID!
  course_id: ID!
  title: String!
  type: LessonType!
  order: Int!
  is_free_preview: Boolean!
  duration_min: Float
  content: LessonContent
  created_at: Date!
  updated_at: Date
}

union LessonContent = VideoContent | FlashcardContent | ArticleContent
```

Content types:

```graphql
type VideoContent {
  video_url: String!
  thumbnail_url: String
  duration_seconds: Int!
  transcript: String
}

type FlashcardContent {
  cards: [Flashcard!]!
}

type Flashcard {
  front: String!
  back: String!
}

type ArticleContent {
  body: String!
  reading_time_min: Int
}
```

---

## 4. GraphQL Inputs

```graphql
input CreateSectionInput {
  course_id: ID!
  title: String!
  description: String
}

input UpdateSectionInput {
  title: String
  description: String
}

input CreateLessonInput {
  section_id: ID!
  title: String!
  type: LessonType!
  is_free_preview: Boolean
  duration_min: Float
  content: LessonContentInput!
}

input UpdateLessonInput {
  title: String
  is_free_preview: Boolean
  duration_min: Float
  content: LessonContentInput
}

input LessonContentInput {
  video_url: String
  thumbnail_url: String
  duration_seconds: Int
  transcript: String
  cards: [FlashcardInput!]
  body: String
  reading_time_min: Int
}

input FlashcardInput {
  front: String!
  back: String!
}
```

---

## 5. GraphQL Operations

### 5.1 Queries

| Operation              | Args             | Return        | Guard                | Rule                               |
| ---------------------- | ---------------- | ------------- | -------------------- | ---------------------------------- |
| `getSectionsByCourse`  | `courseId: ID!`  | `[Section!]!` | Public/Auth optional | Published public, owner draft      |
| `getLessonsBySection`  | `sectionId: ID!` | `[Lesson!]!`  | Public/Auth optional | Metadata public, owner full        |
| `getLessonById`        | `id: ID!`        | `Lesson`      | Auth/Public preview  | Owner/enrolled/free preview        |
| `getFreePreviewLesson` | `lessonId: ID!`  | `Lesson`      | Public               | Only if published and free preview |

### 5.2 Mutations

| Operation         | Args                     | Return             | Guard      | Rule                       |
| ----------------- | ------------------------ | ------------------ | ---------- | -------------------------- |
| `createSection`   | `input`                  | `Section!`         | Instructor | Course owner               |
| `updateSection`   | `id`, `input`            | `Section!`         | Instructor | Course owner               |
| `reorderSections` | `courseId`, `sectionIds` | `[Section!]!`      | Instructor | Full list                  |
| `deleteSection`   | `id`                     | `SuccessResponse!` | Instructor | Owner + safe delete        |
| `createLesson`    | `input`                  | `Lesson!`          | Instructor | Section course owner       |
| `updateLesson`    | `id`, `input`            | `Lesson!`          | Instructor | Section course owner       |
| `reorderLessons`  | `sectionId`, `lessonIds` | `[Lesson!]!`       | Instructor | Full list                  |
| `deleteLesson`    | `id`                     | `SuccessResponse!` | Instructor | Owner + safe delete        |
| `publishCourse`   | `id`                     | `Course!`          | Instructor | Owner + valid content tree |

---

## 6. Resolver Mapping

| Resolver                     | Service                                        |
| ---------------------------- | ---------------------------------------------- |
| `Course.sections`            | `sectionService.getByCourse(courseId, actor)`  |
| `Section.lessons`            | `lessonService.getBySection(sectionId, actor)` |
| `Query.getSectionsByCourse`  | `sectionService.getByCourse`                   |
| `Query.getLessonsBySection`  | `lessonService.getBySection`                   |
| `Query.getLessonById`        | `lessonService.getById`                        |
| `Query.getFreePreviewLesson` | `lessonService.getFreePreviewLesson`           |
| `Mutation.createSection`     | `sectionService.createSection`                 |
| `Mutation.updateSection`     | `sectionService.updateSection`                 |
| `Mutation.reorderSections`   | `sectionService.reorderSections`               |
| `Mutation.deleteSection`     | `sectionService.deleteSection`                 |
| `Mutation.createLesson`      | `lessonService.createLesson`                   |
| `Mutation.updateLesson`      | `lessonService.updateLesson`                   |
| `Mutation.reorderLessons`    | `lessonService.reorderLessons`                 |
| `Mutation.deleteLesson`      | `lessonService.deleteLesson`                   |

---

## 7. Error Codes

| Scenario                      | Code             | Field                       |
| ----------------------------- | ---------------- | --------------------------- |
| Invalid section title         | `BAD_USER_INPUT` | `title`                     |
| Invalid lesson content        | `BAD_USER_INPUT` | `content`                   |
| Flashcard less than 2 cards   | `BAD_USER_INPUT` | `content.cards`             |
| Article too short             | `BAD_USER_INPUT` | `content.body`              |
| Reorder missing/extra IDs     | `BAD_USER_INPUT` | `sectionIds` or `lessonIds` |
| Non-owner mutation            | `FORBIDDEN`      | none                        |
| Missing course/section/lesson | `NOT_FOUND`      | none                        |
| Delete unsafe content         | `CONFLICT`       | `section` or `lesson`       |

---

## 8. API Examples

### 8.1 Create Section

```graphql
mutation CreateSection($input: CreateSectionInput!) {
  createSection(input: $input) {
    _id
    title
    order
    lesson_count
  }
}
```

Variables:

```json
{
  "input": {
    "course_id": "COURSE_ID",
    "title": "Introduction",
    "description": "Start here"
  }
}
```

### 8.2 Create Video Lesson

```graphql
mutation CreateVideoLesson($input: CreateLessonInput!) {
  createLesson(input: $input) {
    _id
    title
    type
    order
    is_free_preview
    duration_min
  }
}
```

Variables:

```json
{
  "input": {
    "section_id": "SECTION_ID",
    "title": "Welcome video",
    "type": "video",
    "is_free_preview": true,
    "duration_min": 4,
    "content": {
      "video_url": "https://example.com/video.mp4",
      "duration_seconds": 240,
      "transcript": "Welcome to the course."
    }
  }
}
```

### 8.3 Reorder Sections

```graphql
mutation ReorderSections($courseId: ID!, $sectionIds: [ID!]!) {
  reorderSections(courseId: $courseId, sectionIds: $sectionIds) {
    _id
    title
    order
  }
}
```

### 8.4 Publish Course

```graphql
mutation PublishCourse($id: ID!) {
  publishCourse(id: $id) {
    _id
    status
    total_lessons
    total_duration_min
    sections {
      _id
      title
      lessons {
        _id
        title
        type
      }
    }
  }
}
```

---

## 9. Seed/Test Data

| Fixture                      | Purpose                       |
| ---------------------------- | ----------------------------- |
| `draftCourseNoSection`       | Publish blocked no sections   |
| `draftCourseEmptySection`    | Publish blocked empty section |
| `draftCourseValidTree`       | Publish success               |
| `publishedCourseWithOutline` | Public detail outline         |
| `videoLesson`                | Video content validation      |
| `flashcardLesson`            | Flashcard validation          |
| `articleLesson`              | Article validation            |
| `instructorA/instructorB`    | Owner/RBAC negative           |
| `learnerA`                   | Role negative                 |

---

## 10. API Done Checklist

- [x] `sections` schema and indexes implemented.
- [x] `lessons` schema and indexes implemented.
- [x] GraphQL Section/Lesson types added.
- [x] GraphQL inputs added.
- [x] Query/mutation names match BA.
- [x] Reorder full-list validation added.
- [x] Error codes/fields stable.
- [x] API examples tested in integration tests.
- [x] Course totals and publish success verified.

Implementation note:

- `Lesson.content` is nullable in GraphQL so public/guest queries can return lesson metadata without leaking locked content.
- `CreateLessonInput.is_free_preview` is nullable in GraphQL. The service defaults the first lesson in a course to preview when the field is omitted.
