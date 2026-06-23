# 05 - Sprint 2 Task Board

> **Muc dich:** Task board chi tiet cho Sprint 2, co the dua vao Jira/GitHub Projects/Notion de code theo tung owner.
> **Trang thai ban dau:** Ready for Sprint 2 planning, chua danh dau Done cho den khi co code/evidence.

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

| ID       | Task                                        | Priority | Dependency         | Status | Acceptance Criteria                                       |
| -------- | ------------------------------------------- | -------- | ------------------ | ------ | --------------------------------------------------------- |
| BE-02-01 | Add Course GraphQL type/input/enum contract | High     | Sprint 1 schema    | Ready  | Schema compiles, names match BA                           |
| BE-02-02 | Implement `Course` model and indexes        | High     | BE-02-01           | Ready  | Fields/indexes match BA model/index docs                  |
| BE-02-03 | Implement course validation                 | High     | BE-02-02           | Ready  | Title/description/price/tags/URL rules covered            |
| BE-02-04 | Implement course repository/query helpers   | Medium   | BE-02-02           | Ready  | Listing/detail/my courses queries reusable                |
| BE-02-05 | Implement public listing/search service     | High     | BE-02-03, BE-02-04 | Ready  | Published only, filters, pagination                       |
| BE-02-06 | Implement course detail visibility          | High     | BE-02-05           | Ready  | Public published, owner draft, public draft not found     |
| BE-02-07 | Implement instructor `getMyCourses`         | High     | BE-02-04           | Ready  | Only current instructor courses                           |
| BE-02-08 | Implement `createCourse`                    | High     | BE-02-03           | Ready  | Instructor creates draft owner course                     |
| BE-02-09 | Implement `updateCourse`                    | High     | BE-02-08           | Ready  | Owner only, allowlist fields                              |
| BE-02-10 | Implement `publishCourse` guard baseline    | High     | BE-02-09           | Ready  | Missing section/lesson returns `BAD_USER_INPUT`           |
| BE-02-11 | Implement `archiveCourse` baseline          | Medium   | BE-02-09           | Ready  | Archived hidden from public                               |
| BE-02-12 | Add Course resolvers                        | High     | BE-02-05..11       | Ready  | All Sprint 2 operations callable                          |
| BE-02-13 | Add Course fixtures/test helpers            | High     | BE-02-02           | Ready  | Instructor A/B, learner, published/draft/archived courses |
| BE-02-14 | Add backend integration tests               | High     | BE-02-12, BE-02-13 | Ready  | TC-COURSE-01..06 subset covered                           |
| BE-02-15 | Regression Sprint 0/1 backend tests         | High     | BE-02-14           | Ready  | Existing auth/profile/payment/health tests pass           |

---

## 3. Frontend Tasks

| ID       | Task                                           | Priority | Dependency                       | Status | Acceptance Criteria                           |
| -------- | ---------------------------------------------- | -------- | -------------------------------- | ------ | --------------------------------------------- |
| FE-02-01 | Add Course GraphQL fragments/queries/mutations | High     | BE schema stable                 | Ready  | Documents match backend schema                |
| FE-02-02 | Add course domain types/helpers                | Medium   | FE-02-01                         | Ready  | Course/filter/status types central            |
| FE-02-03 | Build CourseCard/CourseGrid                    | High     | FE-02-02                         | Ready  | Card shows title/instructor/price/meta        |
| FE-02-04 | Build CourseFilterBar                          | High     | FE-02-02                         | Ready  | Search/category/level/price controls          |
| FE-02-05 | Implement `/courses` page                      | High     | FE-02-03, FE-02-04               | Ready  | Loading/empty/error/success/pagination        |
| FE-02-06 | Implement Home featured courses baseline       | Medium   | FE-02-03                         | Ready  | Home can show latest published courses        |
| FE-02-07 | Build course detail components                 | High     | FE-02-01                         | Ready  | Hero/meta/outline/CTA states                  |
| FE-02-08 | Implement `/courses/:courseId` page            | High     | FE-02-07                         | Ready  | Published detail, not found handled           |
| FE-02-09 | Build InstructorCourseTable/StatusTabs         | High     | FE-02-01                         | Ready  | My courses with status filter                 |
| FE-02-10 | Implement `/instructor` baseline dashboard     | Medium   | FE-02-09                         | Ready  | Summary/empty CTA                             |
| FE-02-11 | Implement `/instructor/courses` page           | High     | FE-02-09                         | Ready  | Own courses list with actions                 |
| FE-02-12 | Build CourseForm                               | High     | FE-02-02                         | Ready  | Client validation and field errors            |
| FE-02-13 | Implement create course page                   | High     | FE-02-12                         | Ready  | Mutation success creates draft                |
| FE-02-14 | Implement edit course page                     | High     | FE-02-12                         | Ready  | Owner edit, forbidden/not found handled       |
| FE-02-15 | Build PublishChecklist/content placeholder     | High     | FE-02-14                         | Ready  | Missing section/lesson errors shown clearly   |
| FE-02-16 | Add frontend component tests                   | High     | FE-02-05, FE-02-08, FE-02-13..15 | Ready  | Catalog/detail/form/checklist tests pass      |
| FE-02-17 | Regression Sprint 0/1 frontend tests           | High     | FE-02-16                         | Ready  | Existing auth/profile/payment demo tests pass |

---

## 4. Database & API Tasks

| ID        | Task                                | Priority | Dependency    | Status | Acceptance Criteria                                                      |
| --------- | ----------------------------------- | -------- | ------------- | ------ | ------------------------------------------------------------------------ |
| DB-02-01  | Define `courses` collection schema  | High     | BE-02-02      | Ready  | Required/default/service-owned fields correct                            |
| DB-02-02  | Add public listing index            | High     | DB-02-01      | Ready  | `status+category+level+created_at` exists                                |
| DB-02-03  | Add instructor my courses index     | High     | DB-02-01      | Ready  | `instructor_id+status+updated_at` exists                                 |
| DB-02-04  | Add course text index               | Medium   | DB-02-01      | Ready  | One text index on title/description/tags                                 |
| API-02-01 | Verify Course enum/type/input names | High     | BE-02-01      | Ready  | Match API contract                                                       |
| API-02-02 | Verify public Course queries        | High     | BE-02-12      | Ready  | `getPublishedCourses`, `searchCourses`, `getCourseById` callable         |
| API-02-03 | Verify instructor Course operations | High     | BE-02-12      | Ready  | `getMyCourses`, `createCourse`, `updateCourse`, `publishCourse` callable |
| API-02-04 | Verify error envelope               | High     | BE-02-14      | Ready  | requestId/code/field errors stable                                       |
| API-02-05 | Document Apollo Sandbox examples    | Medium   | API-02-02..04 | Ready  | Query/mutation examples available for manual test                        |

---

## 5. QA Tasks

| ID       | Task                                     | Priority | Dependency     | Status | Acceptance Criteria                           |
| -------- | ---------------------------------------- | -------- | -------------- | ------ | --------------------------------------------- |
| QA-02-01 | Prepare Course fixtures                  | High     | BE model       | Ready  | Published/free/paid/draft/archived data ready |
| QA-02-02 | Backend catalog test matrix              | High     | BE-02-14       | Ready  | `TC-COURSE-01..03` mapped                     |
| QA-02-03 | Backend instructor/RBAC test matrix      | High     | BE-02-14       | Ready  | `TC-COURSE-04..06` mapped                     |
| QA-02-04 | Frontend catalog/detail tests            | High     | FE-02-16       | Ready  | Loading/empty/success/error covered           |
| QA-02-05 | Frontend instructor form/checklist tests | High     | FE-02-16       | Ready  | Validation/publish blocked covered            |
| QA-02-06 | Manual smoke public catalog              | High     | BE/FE complete | Ready  | Smoke pass against local backend/frontend     |
| QA-02-07 | Manual smoke instructor course core      | High     | BE/FE complete | Ready  | Create/edit/publish blocked flow pass         |
| QA-02-08 | Security/RBAC review                     | High     | BE/FE complete | Ready  | No public leak, owner checks pass             |

---

## 6. DevOps Tasks

| ID        | Task                                  | Priority | Dependency     | Status | Acceptance Criteria                               |
| --------- | ------------------------------------- | -------- | -------------- | ------ | ------------------------------------------------- |
| OPS-02-01 | Verify no new required env secret     | Medium   | BE design      | Ready  | `.env.example` unchanged or documented if changed |
| OPS-02-02 | Verify Mongo index creation locally   | High     | DB-02-02..04   | Ready  | Indexes visible/created by model                  |
| OPS-02-03 | Run backend lint/test/build           | High     | BE complete    | Ready  | All pass                                          |
| OPS-02-04 | Run frontend lint/test/build          | High     | FE complete    | Ready  | All pass                                          |
| OPS-02-05 | Update README if Course setup changes | Medium   | BE/FE complete | Ready  | Dev can run/test Course flow                      |
| OPS-02-06 | Fill Sprint Report                    | High     | QA complete    | Ready  | Done/deferred/evidence recorded                   |

---

## 7. Suggested Build Order

| Batch   | Output                                           |
| ------- | ------------------------------------------------ |
| Batch 1 | Course schema/model/index/validation             |
| Batch 2 | Public catalog/detail service + backend tests    |
| Batch 3 | Instructor create/update/my courses + RBAC tests |
| Batch 4 | Publish guard/archive baseline + API examples    |
| Batch 5 | Frontend GraphQL docs + catalog page             |
| Batch 6 | Course detail + instructor list/form             |
| Batch 7 | Publish checklist + frontend tests               |
| Batch 8 | Regression, smoke, Sprint Report                 |

---

## 8. Sprint 2 Negative Checks

| Check                                        | Status | Evidence                                |
| -------------------------------------------- | ------ | --------------------------------------- |
| Public catalog returns draft courses         | Ready  | Backend integration test                |
| Public detail leaks archived/draft data      | Ready  | Backend integration test                |
| Learner can create course                    | Ready  | Backend/frontend guard test             |
| Instructor A updates Instructor B course     | Ready  | Backend integration test                |
| Client updates `status` directly             | Ready  | Backend validation/service test         |
| Publish succeeds with no section/lesson      | Ready  | Backend integration + UI checklist test |
| Course UI claims payment/enrollment complete | Ready  | Frontend review/smoke                   |
| Sprint 0/1 auth/profile regression           | Ready  | Full test suite                         |
