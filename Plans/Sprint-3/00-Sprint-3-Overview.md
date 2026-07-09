# 00 - Sprint 3 Overview

> **Sprint:** Sprint 3 - Content Authoring & Publish Success  
> **Milestone:** `M3 - Section/Lesson Content Tree`  
> **Dua tren:** Sprint 0 foundation, Sprint 1 Auth/Profile, Sprint 2 Course Catalog/Core da hoan thanh.  
> **Thoi luong de xuat:** 1-2 tuan tuy nang luc team.  
> **Trang thai:** Backend/API and Frontend completed.

---

## 1. Sprint Goal

Sprint 3 bien course draft trong Sprint 2 thanh mot course co noi dung hoc that.

| Goal               | Mo ta                                                                     |
| ------------------ | ------------------------------------------------------------------------- |
| Section CRUD       | Instructor tao/sua/xoa section trong course minh so huu                   |
| Section reorder    | Instructor sap xep section bang full ordered ID list                      |
| Lesson CRUD        | Instructor tao/sua/xoa lesson thuoc section minh so huu                   |
| Lesson editors     | Ho tro 3 lesson type MVP: `video`, `flashcard`, `article`                 |
| Content validation | Backend validate `content` theo `type`, UI validate truoc khi submit      |
| Course totals      | Recompute `total_lessons`, `total_duration_min`, `lesson_count`           |
| Publish success    | `publishCourse` thanh cong khi course co section va moi section co lesson |
| Public outline     | Course detail public hien outline section/lesson metadata                 |
| RBAC/owner guard   | Guest/learner/instructor khac khong sua content cua course                |

Demo cuoi Sprint 3 phai lam duoc:

1. Instructor login va mo `/instructor/courses/:courseId/content`.
2. Tao 2 section cho course draft.
3. Tao video lesson voi `video_url`, `duration_seconds`, `duration_min`.
4. Tao flashcard lesson voi it nhat 2 cards.
5. Tao article lesson voi body toi thieu 100 ky tu.
6. Reorder section va reorder lesson.
7. Thu tao lesson invalid va thay field error ro rang.
8. Thu learner/guest vao route instructor content va bi chan.
9. Bam publish khi section co lesson va course chuyen `published`.
10. Mo `/courses/:courseId` va thay outline section/lesson.

---

## 2. BA References

| Chu de                    | Tai lieu nguon                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Functional requirements   | `../../BA-Documents/01-requirements/Functional-Requirements.md` - `FR-025..033`                            |
| Business rules            | `../../BA-Documents/01-requirements/Business-Rules.md` - `BR-COURSE-04..05`, `BR-LESSON-01..12`            |
| Route map                 | `../../BA-Documents/09-frontend-implementation/Route-Map.md` - `SCR-INS-05..08`                            |
| Screen spec               | `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` - Instructor screens         |
| GraphQL schema            | `../../BA-Documents/08-backend-implementation/GraphQL-Schema-Final.md`                                     |
| Mongoose spec             | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md` - Section/Lesson                     |
| Resolver/service contract | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md` - SectionService/LessonService |
| Authorization             | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md`                                     |
| Backend test plan         | `../../BA-Documents/08-backend-implementation/Backend-Test-Plan.md`                                        |
| Frontend test plan        | `../../BA-Documents/09-frontend-implementation/Frontend-Test-Plan.md`                                      |
| Test cases                | `../../BA-Documents/06-testing/Test-Cases.md` - `TC-LESSON-01..08`                                         |
| Sprint 2 output           | `../Sprint-2/Sprint Report.md`                                                                             |

---

## 3. Sprint 2 Input

Sprint 3 duoc phep gia dinh cac nen sau da co:

| Nen tang                                 | Trang thai yeu cau                   |
| ---------------------------------------- | ------------------------------------ |
| Course model/API                         | Done trong Sprint 2                  |
| `publishCourse` negative guard           | Done: block no section/empty section |
| Public catalog/detail                    | Done                                 |
| Instructor course list/create/edit       | Done                                 |
| Instructor content placeholder/checklist | Done                                 |
| Auth context + route guard               | Done                                 |
| Backend RBAC helpers                     | Done                                 |
| Course tests and fixtures                | Done                                 |
| GraphQL error envelope                   | Done                                 |

Neu mot nen tren bi loi khi bat dau Sprint 3, sua nhu regression truoc khi mo content feature.

---

## 4. Scope In

### 4.1 Backend

| Nhom       | Scope                                                                                                                                  |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Models     | `Section`, `Lesson` Mongoose models va indexes                                                                                         |
| Services   | `SectionService`, `LessonService`, update `CourseService.publishCourse`                                                                |
| Queries    | `getSectionsByCourse`, `getLessonsBySection`, `getLessonById`, `getFreePreviewLesson`                                                  |
| Mutations  | `createSection`, `updateSection`, `reorderSections`, `deleteSection`, `createLesson`, `updateLesson`, `reorderLessons`, `deleteLesson` |
| Validation | Section title/description; lesson title/type/duration/content by type                                                                  |
| Recompute  | `section.lesson_count`, `course.total_lessons`, `course.total_duration_min`                                                            |
| Visibility | Public gets outline metadata for published course; owner gets full draft content                                                       |
| Publish    | Success path when content tree valid                                                                                                   |
| Tests      | Positive/negative/RBAC/reorder/publish success                                                                                         |

### 4.2 Frontend

| Nhom              | Scope                                                          |
| ----------------- | -------------------------------------------------------------- |
| Content Manager   | `/instructor/courses/:courseId/content` full content tree      |
| Section UI        | Create/edit/delete/reorder section                             |
| Lesson list       | Show lesson by section, type badge, duration, preview flag     |
| Lesson editors    | Video, Flashcard, Article create/edit flows                    |
| Publish checklist | Live checklist and publish success state                       |
| Public detail     | Outline renders real sections/lessons                          |
| GraphQL client    | Section/Lesson fragments, queries, mutations, error mapping    |
| Tests             | Component tests for section/lesson/editor/publish/guard states |

### 4.3 Database/API

| Nhom         | Scope                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Collections  | `sections`, `lessons`                                                                                              |
| Indexes      | `course_id+order`, `section_id+order`, `course_id`, `section_id`                                                   |
| Transactions | Use transaction/bulkWrite for reorder if available; otherwise deterministic multi-update with rollback-aware tests |
| API examples | Apollo Sandbox examples for create/reorder/publish                                                                 |

---

## 5. Scope Out

Khong lam trong Sprint 3 tru khi team chu dong mo rong:

- Learner enrollment/payment execution.
- Learning player/progress tracking.
- Course stats/dropoff analytics.
- Real cloud video upload pipeline, transcoding, malware scan.
- Admin moderation/report queue.
- Quiz/knowledge check.
- Messaging, support ticket, notification UI.
- Production deployment changes.

Upload note:

- Sprint 3 can support `video_url` input and an upload shell/adapter.
- Full cloud media security belongs Upload/Media or production hardening sprint.
- UI khong duoc claim da co upload production neu chi dang dung URL/manual attach.

---

## 6. Key Decisions

| Decision          | Sprint 3 chot                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| Section order     | Backend tu tinh next order khi create; reorder phai gui full section ID list                            |
| Lesson order      | Backend tu tinh next order trong section; reorder phai gui full lesson ID list                          |
| Lesson type       | `video`, `flashcard`, `article` only                                                                    |
| Video content     | MVP accepts trusted/dev `video_url`, `duration_seconds > 0`; upload shell optional                      |
| Flashcard content | Minimum 2 cards, each card has front/back                                                               |
| Article content   | Body min 100 chars; backend sanitize or reject unsafe script/HTML                                       |
| Free preview      | First lesson should default `is_free_preview = true`; UI allows toggle                                  |
| Delete safety     | Draft content can hard delete; published/progress content should be blocked or deferred with `CONFLICT` |
| Publish           | No bypass. Course publishes only when every section has at least 1 lesson                               |
| Public outline    | Public published detail can show metadata; locked lesson body waits enrollment/player sprint            |

---

## 7. Definition Of Ready

- [x] Sprint 2 Backend lint/test/build pass.
- [x] Sprint 2 Frontend lint/test/build pass.
- [x] Course schema/model/service stable.
- [x] Instructor can create/edit course draft.
- [x] Content placeholder route exists.
- [x] BA Section/Lesson contract reviewed.
- [x] Decide upload strategy for Sprint 3: URL baseline vs upload shell.
- [x] Decide article handling: plain text baseline or sanitized rich text.
- [x] Test DB can create indexes for `sections` and `lessons`.

---

## 8. Definition Of Done

Sprint 3 chi duoc xem la hoan tat khi:

- [x] Backend has `Section` and `Lesson` models with indexes.
- [x] GraphQL schema exposes Section/Lesson types, inputs, queries and mutations.
- [x] Instructor owner can create/update/delete/reorder sections.
- [x] Instructor owner can create/update/delete/reorder lessons.
- [x] Non-owner and learner operations are rejected.
- [x] Lesson content validation by type is tested.
- [x] Course totals and section lesson counts are recomputed.
- [x] `publishCourse` succeeds for valid content tree.
- [x] `publishCourse` still blocks missing section/empty section.
- [x] Public course detail shows real outline after publish.
- [x] Frontend content manager supports loading/empty/error/forbidden/success.
- [x] Frontend lesson editors map backend field errors.
- [x] Backend lint/test/build pass.
- [x] Frontend lint/test/build pass.
- [x] Sprint Report records done/deferred/evidence.

---

## 9. Suggested Implementation Order

| Thu tu | Nhom                                 | Ly do                             |
| -----: | ------------------------------------ | --------------------------------- |
|      1 | GraphQL Section/Lesson contract      | Backend/frontend cung bam schema  |
|      2 | Section/Lesson models + indexes      | DB contract truoc service         |
|      3 | Validation helpers                   | Chan invalid content som          |
|      4 | SectionService CRUD/reorder          | Nen cho content tree              |
|      5 | LessonService CRUD/reorder           | Noi dung that cho course          |
|      6 | CourseService publish success/totals | Hoan thien rule Sprint 2 deferred |
|      7 | Backend integration tests            | Khoa RBAC/validation/reorder      |
|      8 | Frontend GraphQL documents/types     | Khop schema that                  |
|      9 | Content Manager UI                   | Section/lesson tree               |
|     10 | Lesson editors                       | Video/flashcard/article           |
|     11 | Publish checklist/success UI         | Demo vertical slice               |
|     12 | QA smoke + Sprint Report             | Chot evidence                     |

---

## 10. Risks

| Risk                              | Anh huong              | Giam thieu                                       |
| --------------------------------- | ---------------------- | ------------------------------------------------ |
| Scope lan sang upload cloud       | Qua tai sprint         | Dung `video_url` baseline, upload shell optional |
| Reorder mat/mat ID                | Sai content tree       | Full-list validation, duplicate/missing tests    |
| Article unsafe HTML               | XSS risk               | Plain text baseline or sanitize/reject script    |
| Delete published/progress content | Mat du lieu learner    | Block hard delete neu published/progress         |
| Publish success sai               | Course rong len public | Tests no section/empty section/valid tree        |
| Frontend editor phuc tap          | Delay UI               | Lam editor baseline truoc, rich features sau     |

---

## 11. Demo Script

1. Seed/login instructor.
2. Tao course draft hoac dung course draft tu Sprint 2 smoke seed.
3. Mo `/instructor/courses/:courseId/content`.
4. Tao section "Introduction" va "Practice".
5. Tao video lesson trong section 1.
6. Tao flashcard lesson trong section 1.
7. Tao article lesson trong section 2.
8. Reorder lesson va section.
9. Thu publish voi section empty, thay checklist block.
10. Them lesson vao section empty.
11. Publish thanh cong.
12. Mo `/courses/:courseId`, thay outline.
13. Login learner/guest thu route content, bi redirect/forbidden.

---

## 12. Notes For Sprint 4

| Sprint 4 input                    | Notes                               |
| --------------------------------- | ----------------------------------- |
| Course published with lesson tree | Can cho enrollment/payment          |
| Public outline stable             | Can cho learner enrollment decision |
| Free preview lesson flag          | Can cho public/learner preview      |
| Lesson content validation stable  | Can cho learning player/progress    |
