# 05 - Sprint 3 Task Board

> **Muc dich:** Task board chi tiet cho Sprint 3, co the dua vao Jira/GitHub Projects/Notion de code theo tung owner.
> **Trang thai ban dau:** Ready for Sprint 3 planning.

---

## 1. Status Legend

| Status        | Y nghia                              |
| ------------- | ------------------------------------ |
| `Ready`       | Du thong tin de bat dau code         |
| `In Progress` | Dang code/test                       |
| `Blocked`     | Thieu quyet dinh hoac dependency     |
| `Done`        | Da code/test/evidence pass           |
| `Deferred`    | Chu dong chuyen sprint sau, co ly do |

---

## 2. Backend Tasks

| ID       | Task                                    | Priority | Dependency         | Status | Acceptance Criteria                                           |
| -------- | --------------------------------------- | -------- | ------------------ | ------ | ------------------------------------------------------------- |
| BE-S3-01 | Add Section GraphQL type/input/ops      | High     | Sprint 2 schema    | Done   | Schema compiles, names match BA                               |
| BE-S3-02 | Add Lesson GraphQL type/input/ops       | High     | BE-S3-01           | Done   | LessonContent union/input supported                           |
| BE-S3-03 | Implement `Section` model/indexes       | High     | BE-S3-01           | Done   | `course_id+order` unique                                      |
| BE-S3-04 | Implement `Lesson` model/indexes        | High     | BE-S3-02           | Done   | `section_id+order` unique                                     |
| BE-S3-05 | Add Section validation                  | High     | BE-S3-03           | Done   | Title/description rules                                       |
| BE-S3-06 | Add Lesson content validation           | High     | BE-S3-04           | Done   | Video/flashcard/article rules                                 |
| BE-S3-07 | Implement SectionService create/update  | High     | BE-S3-05           | Done   | Owner-only CRUD                                               |
| BE-S3-08 | Implement SectionService reorder/delete | High     | BE-S3-07           | Done   | Full-list reorder, safe delete                                |
| BE-S3-09 | Implement LessonService create/update   | High     | BE-S3-06           | Done   | Owner-only, totals recompute                                  |
| BE-S3-10 | Implement LessonService reorder/delete  | High     | BE-S3-09           | Done   | Full-list reorder, safe delete                                |
| BE-S3-11 | Implement content queries               | High     | BE-S3-07, BE-S3-09 | Done   | `getSectionsByCourse`, `getLessonsBySection`, `getLessonById` |
| BE-S3-12 | Update `publishCourse` success path     | High     | BE-S3-09           | Done   | Valid tree publishes; invalid tree blocked                    |
| BE-S3-13 | Add seed/test fixtures                  | Medium   | BE-S3-03..04       | Done   | valid tree, empty section, invalid lessons                    |
| BE-S3-14 | Add backend integration tests           | High     | BE-S3-12           | Done   | TC-LESSON subset covered                                      |
| BE-S3-15 | Regression Sprint 0/1/2 backend tests   | High     | BE-S3-14           | Done   | Existing tests pass                                           |

---

## 3. Frontend Tasks

| ID       | Task                                    | Priority | Dependency       | Status | Acceptance Criteria                  |
| -------- | --------------------------------------- | -------- | ---------------- | ------ | ------------------------------------ |
| FE-S3-01 | Add Section/Lesson GraphQL docs         | High     | BE schema stable | Done   | Queries/mutations match backend      |
| FE-S3-02 | Add content domain types/helpers        | High     | FE-S3-01         | Done   | Lesson type/content typed            |
| FE-S3-03 | Build ContentTree/SectionAccordion      | High     | FE-S3-02         | Done   | Sections/lessons sorted and readable |
| FE-S3-04 | Build SectionForm                       | High     | FE-S3-02         | Done   | Create/edit validation               |
| FE-S3-05 | Build ReorderControls                   | Medium   | FE-S3-03         | Done   | Up/down sends full ID list           |
| FE-S3-06 | Build LessonList/type badge/actions     | High     | FE-S3-03         | Done   | Lesson metadata/actions visible      |
| FE-S3-07 | Implement content manager page          | High     | FE-S3-03..06     | Done   | Loading/empty/error/success          |
| FE-S3-08 | Build VideoLessonForm                   | High     | FE-S3-02         | Done   | URL/duration validation              |
| FE-S3-09 | Build FlashcardLessonForm               | High     | FE-S3-02         | Done   | Minimum 2 cards                      |
| FE-S3-10 | Build ArticleLessonForm                 | High     | FE-S3-02         | Done   | Body min 100 chars                   |
| FE-S3-11 | Implement lesson create routes          | High     | FE-S3-08..10     | Done   | Create mutation and redirect         |
| FE-S3-12 | Implement lesson edit routes            | High     | FE-S3-08..10     | Done   | Load/update field errors             |
| FE-S3-13 | Implement delete section/lesson confirm | Medium   | FE-S3-07         | Done   | `CONFLICT` displayed                 |
| FE-S3-14 | Update publish checklist success        | High     | FE-S3-07         | Done   | Blocked and success states           |
| FE-S3-15 | Update public detail outline            | Medium   | FE-S3-01         | Done   | Real outline renders                 |
| FE-S3-16 | Add frontend component tests            | High     | FE-S3-07..15     | Done   | Critical flows covered               |
| FE-S3-17 | Regression Sprint 0/1/2 frontend tests  | High     | FE-S3-16         | Done   | Existing tests pass                  |

---

## 4. Database & API Tasks

| ID        | Task                             | Priority | Dependency    | Status | Acceptance Criteria                           |
| --------- | -------------------------------- | -------- | ------------- | ------ | --------------------------------------------- |
| DB-S3-01  | Define `sections` collection     | High     | BE-S3-03      | Done   | Fields/defaults correct                       |
| DB-S3-02  | Add section order index          | High     | DB-S3-01      | Done   | `course_id+order` unique                      |
| DB-S3-03  | Define `lessons` collection      | High     | BE-S3-04      | Done   | Fields/content shape correct                  |
| DB-S3-04  | Add lesson order indexes         | High     | DB-S3-03      | Done   | `section_id+order`, `course_id`, `section_id` |
| API-S3-01 | Verify Section/Lesson type names | High     | BE-S3-01..02  | Done   | Match BA GraphQL schema                       |
| API-S3-02 | Verify content queries           | High     | BE-S3-11      | Done   | Query operations callable                     |
| API-S3-03 | Verify section mutations         | High     | BE-S3-08      | Done   | CRUD/reorder callable                         |
| API-S3-04 | Verify lesson mutations          | High     | BE-S3-10      | Done   | CRUD/reorder callable                         |
| API-S3-05 | Verify publish success/blocked   | High     | BE-S3-12      | Done   | Both paths stable                             |
| API-S3-06 | Document Apollo examples         | Medium   | API-S3-02..05 | Done   | Manual test examples available                |

---

## 5. QA Tasks

| ID       | Task                           | Priority | Dependency     | Status | Acceptance Criteria                               |
| -------- | ------------------------------ | -------- | -------------- | ------ | ------------------------------------------------- |
| QA-S3-01 | Prepare content fixtures       | High     | BE models      | Done   | Valid/invalid content tree ready                  |
| QA-S3-02 | Backend section test matrix    | High     | BE-S3-14       | Done   | Create/update/reorder/delete covered              |
| QA-S3-03 | Backend lesson test matrix     | High     | BE-S3-14       | Done   | Type validation/reorder/delete covered            |
| QA-S3-04 | Backend publish success matrix | High     | BE-S3-12       | Done   | Valid and invalid publish paths                   |
| QA-S3-05 | Frontend content manager tests | High     | FE-S3-16       | Done   | Loading/empty/success/error                       |
| QA-S3-06 | Frontend lesson editor tests   | High     | FE-S3-16       | Done   | Video/flashcard/article validation                |
| QA-S3-07 | Manual smoke content authoring | High     | BE/FE complete | Done   | Automated smoke PASS; live demo script documented |
| QA-S3-08 | Security/RBAC review           | High     | BE/FE complete | Done   | No owner leak, no unsafe content                  |

---

## 6. DevOps Tasks

| ID        | Task                         | Priority | Dependency   | Status | Acceptance Criteria                     |
| --------- | ---------------------------- | -------- | ------------ | ------ | --------------------------------------- |
| OPS-S3-01 | Verify env changes           | Medium   | BE design    | Done   | No new secret required for URL baseline |
| OPS-S3-02 | Verify Mongo indexes         | High     | DB-S3-02..04 | Done   | Index assertions pass                   |
| OPS-S3-03 | Run backend lint/test/build  | High     | BE complete  | Done   | All pass                                |
| OPS-S3-04 | Run frontend lint/test/build | High     | FE complete  | Done   | All pass                                |
| OPS-S3-05 | Update README/API examples   | Medium   | API complete | Done   | Dev can test Sprint 3                   |
| OPS-S3-06 | Fill Sprint Report           | High     | QA complete  | Done   | Backend/frontend evidence recorded      |

---

## 7. Suggested Build Order

| Batch   | Output                                                |
| ------- | ----------------------------------------------------- |
| Batch 1 | GraphQL contract + models + indexes                   |
| Batch 2 | SectionService CRUD/reorder + tests                   |
| Batch 3 | LessonService CRUD/reorder/content validation + tests |
| Batch 4 | Publish success + public outline + tests              |
| Batch 5 | Frontend GraphQL docs/types                           |
| Batch 6 | Content manager + section UI                          |
| Batch 7 | Lesson editors + reorder/delete                       |
| Batch 8 | Publish success UI + public outline                   |
| Batch 9 | Regression, smoke, Sprint Report                      |

---

## 8. Sprint 3 Negative Checks

| Check                                   | Status | Evidence                        |
| --------------------------------------- | ------ | ------------------------------- |
| Learner creates section/lesson          | Done   | Backend guard tests             |
| Instructor A edits Instructor B content | Done   | Backend integration test        |
| Reorder missing/duplicate IDs           | Done   | Backend test                    |
| Flashcard <2 cards                      | Done   | Backend + frontend validation   |
| Article unsafe/short body               | Done   | Backend + frontend validation   |
| Delete published/progress content       | Done   | Backend conflict test           |
| Publish empty section succeeds          | Done   | Backend + frontend blocked test |
| Public draft content leaks              | Done   | Backend visibility test         |
