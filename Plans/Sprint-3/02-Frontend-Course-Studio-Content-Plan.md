# 02 - Frontend Course Studio Content Plan

> **Muc dich:** Mo ta chi tiet cach code frontend Sprint 3 cho Content Manager va Lesson Editors, dam bao instructor co the tao content tree day du va publish course thanh cong.

---

## 1. Frontend Output Can Co

| Output            | Mo ta                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Content Manager   | `/instructor/courses/:courseId/content` full section/lesson tree  |
| Section controls  | Create/edit/delete/reorder section                                |
| Lesson controls   | Create/edit/delete/reorder lesson trong section                   |
| Video editor      | Create/edit lesson `video` voi URL/duration/transcript            |
| Flashcard editor  | Create/edit cards, minimum 2 cards                                |
| Article editor    | Create/edit body >=100 chars, preview/sanitize-safe display       |
| Publish checklist | Live checklist + publish success                                  |
| Public outline    | Course detail hien section/lesson outline sau publish             |
| Tests             | Component tests cho states, validation, mutation variables, guard |

---

## 2. Route & Screen Mapping

| Screen                       | Route                                                                      | API                                                     | Sprint 3 scope      |
| ---------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------- | ------------------- |
| `SCR-INS-05 Content Manager` | `/instructor/courses/:courseId/content`                                    | `getCourseById`, `getSectionsByCourse`, `publishCourse` | Full content tree   |
| New video lesson             | `/instructor/courses/:courseId/sections/:sectionId/lessons/new/video`      | `createLesson`                                          | Form create         |
| New flashcard lesson         | `/instructor/courses/:courseId/sections/:sectionId/lessons/new/flashcards` | `createLesson`                                          | Form create         |
| New article lesson           | `/instructor/courses/:courseId/sections/:sectionId/lessons/new/article`    | `createLesson`                                          | Form create         |
| Edit video lesson            | `/instructor/lessons/:lessonId/video`                                      | `getLessonById`, `updateLesson`                         | Form edit           |
| Edit flashcard lesson        | `/instructor/lessons/:lessonId/flashcards`                                 | `getLessonById`, `updateLesson`                         | Form edit           |
| Edit article lesson          | `/instructor/lessons/:lessonId/article`                                    | `getLessonById`, `updateLesson`                         | Form edit           |
| Public course detail         | `/courses/:courseId`                                                       | `getCourseById`                                         | Real outline render |

---

## 3. Proposed Frontend File Structure

```text
Frontend/src/
  graphql/
    fragments/
      section.ts
      lesson.ts
    queries/
      content.ts
    mutations/
      content.ts
  features/
    content/
      content.types.ts
      lessonContent.ts
      components/
        ContentTree.tsx
        SectionForm.tsx
        LessonList.tsx
        LessonTypeBadge.tsx
        ReorderControls.tsx
        LessonEditorForm.tsx
  routes/
    InstructorCourseContentPage.tsx
    InstructorLessonCreatePage.tsx
    InstructorLessonEditPage.tsx
```

Neu repo hien co `features/instructor/components`, co the dat component o do de giu consistency.

---

## 4. GraphQL Client Contract

### 4.1 Fragments

```ts
SECTION_FIELDS;
LESSON_FIELDS;
LESSON_CONTENT_FIELDS;
```

Minimum fields:

| Fragment         | Fields                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| Section          | `_id`, `course_id`, `title`, `description`, `order`, `lesson_count`, `lessons`                           |
| Lesson           | `_id`, `section_id`, `course_id`, `title`, `type`, `order`, `is_free_preview`, `duration_min`, `content` |
| VideoContent     | `video_url`, `thumbnail_url`, `duration_seconds`, `transcript`                                           |
| FlashcardContent | `cards { front back }`                                                                                   |
| ArticleContent   | `body`, `reading_time_min`                                                                               |

### 4.2 Queries

| Query                       | Used by                                  |
| --------------------------- | ---------------------------------------- |
| `GET_CONTENT_COURSE_DETAIL` | Content manager heading/checklist        |
| `GET_SECTIONS_BY_COURSE`    | Content tree                             |
| `GET_LESSONS_BY_SECTION`    | Lazy load section lessons or nested tree |
| `GET_LESSON_BY_ID`          | Edit lesson forms                        |

### 4.3 Mutations

| Mutation           | Used by                 |
| ------------------ | ----------------------- |
| `CREATE_SECTION`   | Section form            |
| `UPDATE_SECTION`   | Edit section            |
| `REORDER_SECTIONS` | Reorder controls        |
| `DELETE_SECTION`   | Delete section confirm  |
| `CREATE_LESSON`    | Lesson create forms     |
| `UPDATE_LESSON`    | Lesson edit forms       |
| `REORDER_LESSONS`  | Lesson reorder controls |
| `DELETE_LESSON`    | Delete lesson confirm   |
| `PUBLISH_COURSE`   | Publish checklist       |

---

## 5. Content Manager UX

### 5.1 Page Layout

Required zones:

| Zone              | Content                                                                           |
| ----------------- | --------------------------------------------------------------------------------- |
| Header            | Course title, status, edit metadata link, publish action                          |
| Publish checklist | Course info, at least 1 section, every section has lesson, preview recommendation |
| Section tree      | Accordion/list sorted by `order`                                                  |
| Empty state       | "No sections yet" + Add section CTA                                               |
| Action rail       | Add section, add lesson per section, reorder controls                             |

Do not make a marketing/hero page. This is an operational authoring screen, so keep layout dense, clear and form-focused.

### 5.2 States

| State           | Requirement                                                     |
| --------------- | --------------------------------------------------------------- |
| Loading         | LoadingState or skeleton tree                                   |
| Empty           | Add section CTA                                                 |
| Error           | ErrorState + retry                                              |
| Forbidden       | Forbidden state from guard/API                                  |
| Saving          | Disable submit buttons, show busy label                         |
| Reorder pending | Disable other destructive actions                               |
| Publish blocked | Checklist item explains missing section/lesson                  |
| Publish success | Show success message, status `published`, link to public detail |

### 5.3 Reorder UX

Minimum professional baseline:

- Up/down buttons with icons/text labels.
- Keyboard accessible.
- Disabled at first/last item.
- On click, send full ordered list to backend.
- Optimistic UI optional; if used, rollback on error.

Drag/drop can be added later, but keyboard fallback is required by BA.

---

## 6. Section UX

### 6.1 Section Form

| Field       | Control    | Validation              |
| ----------- | ---------- | ----------------------- |
| Title       | Text input | Required, 2-150 chars   |
| Description | Textarea   | Optional, max 500 chars |

Behavior:

- Create section stays on content page.
- Edit section can be inline modal/panel.
- Delete section requires confirm.
- If backend returns `CONFLICT`, show message and keep data.

### 6.2 Section Card/Accordion

Show:

- Title.
- Description if present.
- Lesson count.
- Order controls.
- Add lesson menu: Video, Flashcard, Article.
- Edit/delete actions.

---

## 7. Lesson UX

### 7.1 Common Lesson Fields

| Field        | Control                       | Validation                      |
| ------------ | ----------------------------- | ------------------------------- |
| Title        | Text input                    | Required, 2-150 chars           |
| Duration min | Number input                  | Optional, >=0                   |
| Free preview | Toggle                        | Boolean                         |
| Type         | Fixed by route on create/edit | `video`, `flashcard`, `article` |

### 7.2 Video Lesson Form

Fields:

| Field              | Requirement          |
| ------------------ | -------------------- |
| `video_url`        | Required valid URL   |
| `duration_seconds` | Required integer > 0 |
| `thumbnail_url`    | Optional valid URL   |
| `transcript`       | Optional textarea    |

UI note:

- If upload service exists, form can include upload shell.
- If not, show URL input only and do not claim production upload exists.

### 7.3 Flashcard Lesson Form

Fields:

| Field      | Requirement     |
| ---------- | --------------- |
| Cards      | Minimum 2 cards |
| Card front | Required        |
| Card back  | Required        |

Behavior:

- Add/remove cards.
- Prevent removing below 2 cards or show validation.
- Optional reorder cards can stay local in form for Sprint 3.

### 7.4 Article Lesson Form

Fields:

| Field        | Requirement                 |
| ------------ | --------------------------- |
| Body         | Required, minimum 100 chars |
| Reading time | Optional number >= 0        |

Baseline:

- Plain textarea or simple editor.
- Preview sanitized/plain rendering.
- Reject obvious script/unsafe HTML if rich text is enabled.

---

## 8. Publish Checklist UX

Checklist items:

| Item                             | Source                                            |
| -------------------------------- | ------------------------------------------------- |
| Course info complete             | Course fields from Sprint 2                       |
| At least 1 section               | `sections.length > 0`                             |
| Every section has lesson         | `section.lesson_count > 0` or nested lessons      |
| At least one free preview lesson | Warning/recommendation unless BA makes hard block |
| Content totals computed          | `total_lessons`, `total_duration_min`             |

Publish behavior:

1. If local checklist fails, show blocked items and avoid mutation when possible.
2. If user clicks publish and backend returns `BAD_USER_INPUT`, map to checklist.
3. On success, show status `published`, refresh query, show public detail link.

---

## 9. Public Course Detail Update

Sprint 3 updates `/courses/:courseId`:

| Section         | Requirement                                                      |
| --------------- | ---------------------------------------------------------------- |
| Outline         | Render real sections sorted by order                             |
| Lesson metadata | Title, type, duration, free preview badge                        |
| Locked content  | Do not expose full locked content until enrollment/player sprint |
| Empty outline   | Should be rare after publish, but still handle gracefully        |

---

## 10. Error Mapping

| Backend code      | UI behavior                                 |
| ----------------- | ------------------------------------------- |
| `UNAUTHENTICATED` | Redirect login with `next`                  |
| `FORBIDDEN`       | Forbidden state                             |
| `NOT_FOUND`       | Not found/ErrorState                        |
| `BAD_USER_INPUT`  | Field error or checklist item               |
| `CONFLICT`        | Non-destructive blocking message; keep data |
| Network error     | Retry, keep current form/tree state         |

---

## 11. Frontend Test Plan

| Test ID  | Case                            | Expected                               |
| -------- | ------------------------------- | -------------------------------------- |
| FE-S3-01 | Content manager loading/success | Sections render sorted                 |
| FE-S3-02 | Empty content tree              | Add section CTA visible                |
| FE-S3-03 | Create section validation       | Invalid title blocked                  |
| FE-S3-04 | Create section success          | Mutation variables correct             |
| FE-S3-05 | Reorder section                 | Full ID list sent                      |
| FE-S3-06 | Create video valid              | Mutation content video correct         |
| FE-S3-07 | Flashcard one-card invalid      | Error shown                            |
| FE-S3-08 | Article short body invalid      | Error shown                            |
| FE-S3-09 | Edit lesson backend field error | Field error mapped                     |
| FE-S3-10 | Delete lesson conflict          | Conflict message shown                 |
| FE-S3-11 | Publish blocked empty section   | Checklist highlights missing lesson    |
| FE-S3-12 | Publish success                 | Status published and public link shown |
| FE-S3-13 | Learner instructor route        | Forbidden/redirect                     |
| FE-S3-14 | Public detail outline           | Sections/lessons rendered              |

---

## 12. Frontend Done Checklist

- [x] Content manager route fully implemented.
- [x] Section create/edit/delete/reorder UI implemented.
- [x] Lesson create/edit/delete/reorder UI implemented.
- [x] Video/flashcard/article validation implemented.
- [x] Publish checklist supports blocked and success states.
- [x] Public course detail renders real outline.
- [x] UI does not overclaim production upload if only URL shell exists.
- [x] Component tests cover critical states.
- [x] Frontend `npm run lint`, `npm test`, `npm run build` pass.

Implementation evidence:

- `Frontend/src/features/content/*`
- `Frontend/src/graphql/fragments/lesson.ts`
- `Frontend/src/graphql/fragments/section.ts`
- `Frontend/src/graphql/queries/content.ts`
- `Frontend/src/graphql/mutations/content.ts`
- `Frontend/src/routes/InstructorCourseContentPage.tsx`
- `Frontend/src/routes/InstructorLessonCreatePage.tsx`
- `Frontend/src/routes/InstructorLessonEditPage.tsx`
- `Frontend/tests/component/ContentSprint3.test.tsx`
