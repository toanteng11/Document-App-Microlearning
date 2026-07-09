# Sprint 3 Report - Content Authoring & Publish Success

> **Muc dich:** Ghi lai ket qua thuc thi Sprint 3 sau khi code/test xong. File nay la bao cao closeout chinh thuc de chuyen sang Sprint 4.

---

## 1. Sprint Summary

| Item                 | Ket qua                                        |
| -------------------- | ---------------------------------------------- |
| Sprint               | Sprint 3 - Content Authoring & Publish Success |
| Status               | Completed                                      |
| Start date           | 2026-06-30                                     |
| End date             | 2026-06-30                                     |
| Milestone            | `M3 - Section/Lesson Content Tree`             |
| Sprint goal achieved | Yes                                            |

---

## 2. Planned Scope

| Nhom         | Scope                                                                 |
| ------------ | --------------------------------------------------------------------- |
| Backend      | Section/Lesson models, services, validation, reorder, publish success |
| Frontend     | Content Manager, section controls, lesson editors, publish success UI |
| Database/API | `sections`, `lessons`, indexes, GraphQL contract                      |
| QA           | TC-LESSON subset, RBAC, reorder, content validation, publish success  |
| DevOps       | Lint/test/build, seed docs, evidence                                  |

---

## 3. Completed Items

| ID       | Item                            | Evidence                                                                       |
| -------- | ------------------------------- | ------------------------------------------------------------------------------ |
| BE-S3-01 | Section/Lesson GraphQL contract | `Backend/tests/integration/graphql.test.ts`                                    |
| BE-S3-03 | `Section` model/indexes         | `Backend/src/models/Section.model.ts`                                          |
| BE-S3-04 | `Lesson` model/indexes          | `Backend/src/models/Lesson.model.ts`                                           |
| BE-S3-07 | SectionService CRUD             | `Backend/src/modules/sections/section.service.ts`                              |
| BE-S3-08 | Section reorder/delete          | `sections-lessons.test.ts`                                                     |
| BE-S3-09 | LessonService CRUD              | `Backend/src/modules/lessons/lesson.service.ts`                                |
| BE-S3-10 | Lesson reorder/delete           | `sections-lessons.test.ts`                                                     |
| BE-S3-12 | `publishCourse` success path    | `Backend/src/modules/courses/course.service.ts`                                |
| DB-S3    | Section/Lesson indexes          | Index assertions in `sections-lessons.test.ts`                                 |
| API-S3   | Queries/mutations callable      | Integration tests and GraphQL contract test                                    |
| QA-BE-S3 | Backend automated QA            | `npm run build`, `npm run lint`, `npm test` passed                             |
| FE-S3-01 | Section/Lesson GraphQL docs     | `Frontend/src/graphql/fragments`, `queries/content.ts`, `mutations/content.ts` |
| FE-S3-07 | Content manager page            | `Frontend/src/routes/InstructorCourseContentPage.tsx`                          |
| FE-S3-08 | Video lesson editor             | `LessonEditorForm` video mode                                                  |
| FE-S3-09 | Flashcard lesson editor         | `LessonEditorForm` flashcard mode                                              |
| FE-S3-10 | Article lesson editor           | `LessonEditorForm` article mode                                                |
| FE-S3-14 | Publish checklist/success UI    | `PublishChecklist`, content page publish flow                                  |
| FE-S3-15 | Public outline                  | `CourseOutlinePreview` real nested lessons                                     |
| QA-FE-S3 | Frontend automated QA           | `npm run lint`, `npm test`, `npm run build` passed                             |

---

## 4. Not Completed / Deferred Items

| Item                        | Ly do                          | Bien phap                                  | Target sprint    |
| --------------------------- | ------------------------------ | ------------------------------------------ | ---------------- |
| Cloud video upload pipeline | Out of Sprint 3; URL baseline  | Add provider upload, scan, storage policy  | Upload/Hardening |
| Learner player/progress     | Out of Sprint 3                | Build after enrollment/player scope        | Sprint 4         |
| Course stats                | Needs enrollment/progress data | Build after learner flows                  | Sprint 5+        |
| Bundle lazy loading         | Vite chunk-size warning only   | Add route-level lazy loading/manual chunks | Optimization     |

---

## 5. Backend Evidence

| Command/Test                     | Result | Notes                                        |
| -------------------------------- | ------ | -------------------------------------------- |
| `cd Backend && npm run lint`     | PASS   | ESLint clean                                 |
| `cd Backend && npm test`         | PASS   | 6 test files / 40 tests                      |
| `cd Backend && npm run build`    | PASS   | TypeScript compile clean                     |
| Section/Lesson DB index contract | PASS   | `sections-lessons.test.ts`                   |
| GraphQL Section/Lesson contract  | PASS   | `graphql.test.ts` Sprint 3 contract          |
| RBAC negative tests              | PASS   | Learner blocked, cross-owner blocked         |
| Publish success/blocked tests    | PASS   | Valid tree publishes, empty section rejected |

---

## 6. Frontend Evidence

| Command/Test                   | Result | Notes                                                                 |
| ------------------------------ | ------ | --------------------------------------------------------------------- |
| `cd Frontend && npm run lint`  | PASS   | ESLint clean                                                          |
| `cd Frontend && npm test`      | PASS   | 9 test files / 34 tests                                               |
| `cd Frontend && npm run build` | PASS   | TypeScript + Vite build; non-failing chunk-size warning               |
| Content manager tests          | PASS   | `ContentSprint3.test.tsx`                                             |
| Lesson editor tests            | PASS   | Video create, flashcard invalid; existing form/error tests still pass |
| Publish success tests          | PASS   | Valid content tree publish success covered                            |

---

## 7. Manual Smoke Result

| Flow                                | Status                  | Notes                                                |
| ----------------------------------- | ----------------------- | ---------------------------------------------------- |
| Instructor creates sections         | API + FE automated PASS | Backend integration + frontend mutation test         |
| Instructor creates video lesson     | API + FE automated PASS | Backend integration + frontend create route test     |
| Instructor creates flashcard lesson | API + FE automated PASS | Backend integration + frontend validation test       |
| Instructor creates article lesson   | API + FE automated PASS | Backend integration + article editor implemented     |
| Instructor reorders content tree    | API + FE automated PASS | Backend full-list reorder + frontend section reorder |
| Publish valid course succeeds       | API + FE automated PASS | Backend integration + frontend publish success test  |
| Public detail shows outline         | API + FE automated PASS | Backend visibility + frontend nested outline test    |
| Learner/guest cannot edit content   | API + FE automated PASS | Backend RBAC + frontend route guard regression       |

---

## 8. Bugs / Risks

| Issue                                | Severity | Owner | Next action                                   |
| ------------------------------------ | -------- | ----- | --------------------------------------------- |
| Cloud upload pipeline deferred       | Low      | BE    | Add upload service in hardening               |
| Learner player/progress out of scope | Medium   | BE/FE | Use Sprint 3 content tree in S4               |
| Frontend bundle chunk-size warning   | Low      | FE    | Add lazy routes/manual chunks in optimization |

---

## 9. Decision Log

| Decision                                                     | Reason                      | Impact                                  |
| ------------------------------------------------------------ | --------------------------- | --------------------------------------- |
| Sprint 3 focuses on authoring, not learner player            | Keeps scope controlled      | Sprint 4 consumes published lesson tree |
| Upload can be URL/shell baseline if upload service not ready | Avoid blocking content tree | Full media hardening deferred           |
| Reorder requires full ID list                                | BA `BR-LESSON-11`           | Prevents lost/duplicate ordering        |

---

## 10. Next Sprint Input

| Sprint 4 input                | Notes                                      |
| ----------------------------- | ------------------------------------------ |
| Published course with lessons | Required for enrollment/payment            |
| Free preview lesson           | Required for public preview                |
| Lesson content schema         | Required for learner player/progress       |
| Course outline public         | Required for learner decision and checkout |

---

## 11. Sprint 3 Closeout Decision

| Item                   | Decision                                                |
| ---------------------- | ------------------------------------------------------- |
| Closeout status        | Closed                                                  |
| Closeout date          | 2026-06-30                                              |
| Backend readiness      | Ready for Sprint 4                                      |
| Frontend readiness     | Ready for Sprint 4                                      |
| Database/API readiness | Ready for Sprint 4                                      |
| Sprint 4 can start     | Yes                                                     |
| Handoff document       | `Sprint-4-Handoff.md`                                   |
| Remaining design debt  | Upload pipeline, learner player/progress, bundle split  |
| Production impact      | Deferred items are documented and do not block Sprint 4 |

Sprint 3 is accepted because instructor-side course content authoring is now available from API to UI: sections, lessons, ordering, validation, publish success and public outline are implemented and covered by automated evidence. Sprint 4 should consume this content tree for learner enrollment, payment demo integration, learner lesson player and progress tracking.
