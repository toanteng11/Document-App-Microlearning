# 01 - Backend Section, Lesson & Content Plan

> **Muc dich:** Mo ta chi tiet cach code backend Sprint 3 cho Section/Lesson content tree, dam bao service ro rang, RBAC chat, validation dung BA va publish success co test.

---

## 1. Backend Output Can Co

| Output                 | Mo ta                                                                      |
| ---------------------- | -------------------------------------------------------------------------- |
| `SectionModel`         | Collection `sections`, order unique theo course                            |
| `LessonModel`          | Collection `lessons`, order unique theo section, content validated by type |
| `SectionService`       | CRUD/reorder section, owner guard                                          |
| `LessonService`        | CRUD/reorder lesson, owner guard, content validation                       |
| `CourseService` update | `publishCourse` success path, recompute totals                             |
| GraphQL resolvers      | Section/Lesson queries and mutations                                       |
| Integration tests      | Positive/negative/RBAC/reorder/publish                                     |
| Seed helpers           | Course with sections/lessons for smoke/test                                |

---

## 2. BA Mapping

| BA item                                   | Backend implementation                                               |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `FR-025` Create Section                   | `createSection(input)`                                               |
| `FR-026` Update/Delete Section safely     | `updateSection`, `deleteSection`                                     |
| `FR-027` Reorder Section                  | `reorderSections(courseId, sectionIds)`                              |
| `FR-028` Create Video Lesson              | `createLesson(input)` with `type=video`                              |
| `FR-029` Create Flashcard Lesson          | `createLesson(input)` with `type=flashcard`                          |
| `FR-030` Create Article Lesson            | `createLesson(input)` with `type=article`                            |
| `FR-031` Update/Delete Lesson safely      | `updateLesson`, `deleteLesson`                                       |
| `FR-032` Free Preview Lesson              | `is_free_preview` field                                              |
| `FR-033` Upload Video                     | Sprint 3 supports URL/attach contract; full upload pipeline optional |
| `BR-COURSE-04` Publish needs section      | `publishCourse` no-section guard                                     |
| `BR-COURSE-05` Every section needs lesson | `publishCourse` empty-section guard                                  |
| `BR-LESSON-01..12`                        | Lesson ownership/content/reorder/delete rules                        |

---

## 3. Proposed Backend File Structure

```text
Backend/src/
  models/
    Section.model.ts
    Lesson.model.ts
  modules/
    sections/
      section.service.ts
      section.validation.ts
    lessons/
      lesson.service.ts
      lesson.validation.ts
      lesson.constants.ts
      lesson.types.ts
      lesson-metrics.service.ts
  graphql/
    typeDefs/
      index.ts
    resolvers/
      index.ts
  tests/
    integration/
      sections-lessons.test.ts
```

Neu repo hien dang giu schema/resolver trong mot file chung, co the update file chung truoc, tach module sau neu can.

---

## 4. Model Spec

### 4.1 Section

| Field         | Type        | Rule                          |
| ------------- | ----------- | ----------------------------- |
| `_id`         | ObjectId    | auto                          |
| `course_id`   | ObjectId    | required, ref `courses`       |
| `title`       | String      | required, trim, 2-150 chars   |
| `description` | String/null | optional, trim, max 500 chars |
| `order`       | Number      | required, integer >= 1        |
| `created_at`  | Date        | auto                          |
| `updated_at`  | Date        | auto                          |

Indexes:

```text
{ course_id: 1, order: 1 } unique
{ course_id: 1 }
```

### 4.2 Lesson

| Field             | Type        | Rule                                         |
| ----------------- | ----------- | -------------------------------------------- |
| `_id`             | ObjectId    | auto                                         |
| `section_id`      | ObjectId    | required, ref `sections`                     |
| `course_id`       | ObjectId    | required, denormalized from section          |
| `title`           | String      | required, trim, 2-150 chars                  |
| `type`            | String enum | `video`, `flashcard`, `article`              |
| `order`           | Number      | required, integer >= 1                       |
| `is_free_preview` | Boolean     | default false; first lesson may default true |
| `duration_min`    | Number/null | optional, >= 0                               |
| `content`         | Object      | required, validated by type                  |
| `created_at`      | Date        | auto                                         |
| `updated_at`      | Date        | auto                                         |

Indexes:

```text
{ section_id: 1, order: 1 } unique
{ course_id: 1 }
{ section_id: 1 }
```

---

## 5. Validation Rules

### 5.1 Section

| Field         | Rule                          | Error field   |
| ------------- | ----------------------------- | ------------- |
| `course_id`   | Valid Mongo ID, course exists | `course_id`   |
| `title`       | 2-150 chars after trim        | `title`       |
| `description` | max 500 chars after trim      | `description` |

### 5.2 Lesson Common

| Field             | Rule                            | Error field       |
| ----------------- | ------------------------------- | ----------------- |
| `section_id`      | Valid Mongo ID, section exists  | `section_id`      |
| `title`           | 2-150 chars after trim          | `title`           |
| `type`            | `video`, `flashcard`, `article` | `type`            |
| `duration_min`    | optional, number >= 0           | `duration_min`    |
| `is_free_preview` | boolean                         | `is_free_preview` |

### 5.3 Lesson Content By Type

| Type        | Required                                               | Invalid examples                                 |
| ----------- | ------------------------------------------------------ | ------------------------------------------------ |
| `video`     | `video_url` valid URL, `duration_seconds > 0`          | missing URL, negative duration, untrusted scheme |
| `flashcard` | `cards.length >= 2`, every card has `front` and `back` | 1 card, blank front/back                         |
| `article`   | `body.length >= 100`, unsafe script rejected/sanitized | body too short, script tag                       |

Recommended baseline:

- Use plain text article body first.
- If rich text is allowed, strip or reject `<script>`, event handlers and javascript URLs.
- Do not trust frontend sanitization alone.

---

## 6. Service Contracts

### 6.1 `createSection(input, actor)`

Steps:

1. Require `instructor`.
2. Load course by `input.course_id`.
3. If course not found, throw `NOT_FOUND`.
4. Check actor owns course; otherwise `FORBIDDEN`.
5. Validate title/description.
6. Compute `order = max(current order) + 1`.
7. Create section.
8. Return section with `lesson_count = 0`.

### 6.2 `updateSection(id, input, actor)`

Steps:

1. Require `instructor`.
2. Load section + course.
3. Owner check.
4. Validate provided fields.
5. Update allowlist: `title`, `description`.
6. Return updated section.

### 6.3 `reorderSections(courseId, sectionIds, actor)`

Rules:

- `sectionIds` must contain exactly all section IDs in that course.
- No duplicates.
- No foreign section ID.
- Empty list is invalid if course has existing sections.
- Use transaction/bulkWrite when available.

Steps:

1. Require `instructor`.
2. Load course and verify owner.
3. Load all current sections sorted by order.
4. Compare set(currentIds) with set(sectionIds).
5. Bulk update order starting at 1.
6. Return sections sorted by new order.

### 6.4 `deleteSection(id, actor)`

Rules:

- Owner only.
- If course is `published`, return `CONFLICT` unless product later supports archive/version.
- If any lesson under section has learner progress, return `CONFLICT`.
- For draft/unpublished without progress, delete lessons in section then section.
- Recompute course totals and compact remaining section orders.

### 6.5 `createLesson(input, actor)`

Steps:

1. Require `instructor`.
2. Load section + course.
3. Owner check.
4. Validate common fields and content by type.
5. Compute next lesson order in section.
6. If this is the first lesson in the course, default `is_free_preview = true` unless explicitly false policy is chosen.
7. Create lesson.
8. Recompute section `lesson_count` and course totals.
9. Return lesson.

### 6.6 `updateLesson(id, input, actor)`

Steps:

1. Require `instructor`.
2. Load lesson + section + course.
3. Owner check.
4. Validate provided fields.
5. If type is immutable, do not allow changing `type`; if type change is needed, require delete/create.
6. Update allowlist: `title`, `is_free_preview`, `duration_min`, `content`.
7. Recompute totals if duration/content changed.
8. Return lesson.

### 6.7 `reorderLessons(sectionId, lessonIds, actor)`

Rules:

- `lessonIds` must contain exactly all current lessons in the section.
- No duplicates.
- No lesson from another section.
- Bulk update order starting at 1.

### 6.8 `deleteLesson(id, actor)`

Rules:

- Owner only.
- If course is `published` or lesson has progress, return `CONFLICT`.
- Delete only draft/unpublished content without learner progress.
- Compact lesson order in section.
- Recompute section count and course totals.

### 6.9 `publishCourse(id, actor)`

Sprint 3 update:

1. Keep Sprint 2 owner/RBAC checks.
2. Count sections.
3. Count lessons per section.
4. If no section, `BAD_USER_INPUT field=sections`.
5. If any section empty, `BAD_USER_INPUT field=lessons`.
6. Recompute `total_lessons` and `total_duration_min`.
7. Set `status = published`.
8. Return course with sections/lessons.

---

## 7. Query Visibility

| Query                  | Public                                                             | Owner instructor                  | Learner enrolled            |
| ---------------------- | ------------------------------------------------------------------ | --------------------------------- | --------------------------- |
| `getSectionsByCourse`  | Published course outline metadata                                  | Own draft/published full metadata | Published/enrolled metadata |
| `getLessonsBySection`  | Published metadata only; content locked except preview             | Full content                      | Full content if enrolled    |
| `getLessonById`        | Only free preview or public metadata baseline                      | Full content                      | Full content if enrolled    |
| `getFreePreviewLesson` | Lesson content only if `is_free_preview=true` and course published | Full if owner                     | Full if enrolled            |

Sprint 3 minimum:

- Public course detail can render outline metadata.
- Full learner locked/unlocked content can be completed in Sprint 4 with enrollment/player.

---

## 8. Error Contract

| Condition                         | Code              | Field                       |
| --------------------------------- | ----------------- | --------------------------- |
| Course/section/lesson not found   | `NOT_FOUND`       | optional                    |
| Not authenticated                 | `UNAUTHENTICATED` | none                        |
| Wrong role/non-owner              | `FORBIDDEN`       | none                        |
| Invalid field                     | `BAD_USER_INPUT`  | field name                  |
| Duplicate/missing reorder IDs     | `BAD_USER_INPUT`  | `sectionIds` or `lessonIds` |
| Delete published/progress content | `CONFLICT`        | `section` or `lesson`       |
| Unsafe article body               | `BAD_USER_INPUT`  | `content.body`              |

All errors must keep Sprint 0/1 error envelope: `code`, `requestId`, safe message.

---

## 9. Backend Test Plan

| Test ID  | Case                                         | Expected                           |
| -------- | -------------------------------------------- | ---------------------------------- |
| BE-S3-01 | Instructor creates section                   | Section owner course, order auto   |
| BE-S3-02 | Learner creates section                      | `FORBIDDEN`                        |
| BE-S3-03 | Instructor A updates Instructor B section    | `FORBIDDEN`                        |
| BE-S3-04 | Reorder sections with full valid list        | Orders update 1..n                 |
| BE-S3-05 | Reorder sections missing/duplicate ID        | `BAD_USER_INPUT`                   |
| BE-S3-06 | Create video lesson valid                    | Lesson `video`, totals recompute   |
| BE-S3-07 | Create flashcard with one card               | `BAD_USER_INPUT`                   |
| BE-S3-08 | Create article under 100 chars/script        | `BAD_USER_INPUT`                   |
| BE-S3-09 | Reorder lessons valid                        | Orders update 1..n                 |
| BE-S3-10 | Delete lesson from published/progress course | `CONFLICT`                         |
| BE-S3-11 | Publish valid content tree                   | Course `published`, totals correct |
| BE-S3-12 | Publish empty section still blocked          | `BAD_USER_INPUT field=lessons`     |
| BE-S3-13 | Public detail shows outline after publish    | Sections/lessons returned sorted   |
| BE-S3-14 | Regression Sprint 0/1/2                      | Full backend suite pass            |

---

## 10. Backend Done Checklist

- [x] Section model and indexes added.
- [x] Lesson model and indexes added.
- [x] Section validation complete.
- [x] Lesson content validation complete.
- [x] SectionService CRUD/reorder implemented.
- [x] LessonService CRUD/reorder implemented.
- [x] Course totals recomputed after lesson mutations.
- [x] `publishCourse` success path implemented and tested.
- [x] GraphQL schema/resolvers expose Sprint 3 operations.
- [x] Owner/RBAC negative tests added.
- [x] Backend `npm run lint`, `npm test`, `npm run build` pass.

Implementation evidence:

- `Backend/src/models/Section.model.ts`
- `Backend/src/models/Lesson.model.ts`
- `Backend/src/modules/sections/*`
- `Backend/src/modules/lessons/*`
- `Backend/src/graphql/typeDefs/index.ts`
- `Backend/src/graphql/resolvers/index.ts`
- `Backend/tests/integration/sections-lessons.test.ts`
- `Backend/tests/integration/graphql.test.ts`
