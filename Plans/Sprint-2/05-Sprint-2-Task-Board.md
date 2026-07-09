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
| BE-02-01 | Add Course GraphQL type/input/enum contract | High     | Sprint 1 schema    | Done   | Schema compiles, names match BA                           |
| BE-02-02 | Implement `Course` model and indexes        | High     | BE-02-01           | Done   | Fields/indexes match BA model/index docs                  |
| BE-02-03 | Implement course validation                 | High     | BE-02-02           | Done   | Title/description/price/tags/URL rules covered            |
| BE-02-04 | Implement course repository/query helpers   | Medium   | BE-02-02           | Done   | Listing/detail/my courses queries reusable                |
| BE-02-05 | Implement public listing/search service     | High     | BE-02-03, BE-02-04 | Done   | Published only, filters, pagination                       |
| BE-02-06 | Implement course detail visibility          | High     | BE-02-05           | Done   | Public published, owner draft, public draft not found     |
| BE-02-07 | Implement instructor `getMyCourses`         | High     | BE-02-04           | Done   | Only current instructor courses                           |
| BE-02-08 | Implement `createCourse`                    | High     | BE-02-03           | Done   | Instructor creates draft owner course                     |
| BE-02-09 | Implement `updateCourse`                    | High     | BE-02-08           | Done   | Owner only, allowlist fields                              |
| BE-02-10 | Implement `publishCourse` guard baseline    | High     | BE-02-09           | Done   | Missing section/lesson returns `BAD_USER_INPUT`           |
| BE-02-11 | Implement `archiveCourse` baseline          | Medium   | BE-02-09           | Done   | Archived hidden from public                               |
| BE-02-12 | Add Course resolvers                        | High     | BE-02-05..11       | Done   | All Sprint 2 operations callable                          |
| BE-02-13 | Add Course fixtures/test helpers            | High     | BE-02-02           | Done   | Instructor A/B, learner, published/draft/archived courses |
| BE-02-14 | Add backend integration tests               | High     | BE-02-12, BE-02-13 | Done   | TC-COURSE-01..06 subset covered                           |
| BE-02-15 | Regression Sprint 0/1 backend tests         | High     | BE-02-14           | Done   | Existing auth/profile/payment/health tests pass           |

---

## 3. Frontend Tasks

| ID       | Task                                           | Priority | Dependency                       | Status | Acceptance Criteria                           |
| -------- | ---------------------------------------------- | -------- | -------------------------------- | ------ | --------------------------------------------- |
| FE-02-01 | Add Course GraphQL fragments/queries/mutations | High     | BE schema stable                 | Done   | Documents match backend schema                |
| FE-02-02 | Add course domain types/helpers                | Medium   | FE-02-01                         | Done   | Course/filter/status types central            |
| FE-02-03 | Build CourseCard/CourseGrid                    | High     | FE-02-02                         | Done   | Card shows title/instructor/price/meta        |
| FE-02-04 | Build CourseFilterBar                          | High     | FE-02-02                         | Done   | Search/category/level/price controls          |
| FE-02-05 | Implement `/courses` page                      | High     | FE-02-03, FE-02-04               | Done   | Loading/empty/error/success/pagination        |
| FE-02-06 | Implement Home featured courses baseline       | Medium   | FE-02-03                         | Done   | Home can show latest published courses        |
| FE-02-07 | Build course detail components                 | High     | FE-02-01                         | Done   | Hero/meta/outline/CTA states                  |
| FE-02-08 | Implement `/courses/:courseId` page            | High     | FE-02-07                         | Done   | Published detail, not found handled           |
| FE-02-09 | Build InstructorCourseTable/StatusTabs         | High     | FE-02-01                         | Done   | My courses with status filter                 |
| FE-02-10 | Implement `/instructor` baseline dashboard     | Medium   | FE-02-09                         | Done   | Summary/empty CTA                             |
| FE-02-11 | Implement `/instructor/courses` page           | High     | FE-02-09                         | Done   | Own courses list with actions                 |
| FE-02-12 | Build CourseForm                               | High     | FE-02-02                         | Done   | Client validation and field errors            |
| FE-02-13 | Implement create course page                   | High     | FE-02-12                         | Done   | Mutation success creates draft                |
| FE-02-14 | Implement edit course page                     | High     | FE-02-12                         | Done   | Owner edit, forbidden/not found handled       |
| FE-02-15 | Build PublishChecklist/content placeholder     | High     | FE-02-14                         | Done   | Missing section/lesson errors shown clearly   |
| FE-02-16 | Add frontend component tests                   | High     | FE-02-05, FE-02-08, FE-02-13..15 | Done   | Catalog/detail/form/checklist tests pass      |
| FE-02-17 | Regression Sprint 0/1 frontend tests           | High     | FE-02-16                         | Done   | Existing auth/profile/payment demo tests pass |

---

## 4. Database & API Tasks

| ID        | Task                                | Priority | Dependency    | Status | Acceptance Criteria                                                      |
| --------- | ----------------------------------- | -------- | ------------- | ------ | ------------------------------------------------------------------------ |
| DB-02-01  | Define `courses` collection schema  | High     | BE-02-02      | Done   | Required/default/service-owned fields correct                            |
| DB-02-02  | Add public listing index            | High     | DB-02-01      | Done   | `status+category+level+created_at` exists                                |
| DB-02-03  | Add instructor my courses index     | High     | DB-02-01      | Done   | `instructor_id+status+updated_at` exists                                 |
| DB-02-04  | Add course text index               | Medium   | DB-02-01      | Done   | One text index on title/description/tags                                 |
| DB-02-05  | Add free/paid filter index          | High     | DB-02-01      | Done   | `status+price+created_at` exists according to BA database index contract |
| API-02-01 | Verify Course enum/type/input names | High     | BE-02-01      | Done   | Match API contract                                                       |
| API-02-02 | Verify public Course queries        | High     | BE-02-12      | Done   | `getPublishedCourses`, `searchCourses`, `getCourseById` callable         |
| API-02-03 | Verify instructor Course operations | High     | BE-02-12      | Done   | `getMyCourses`, `createCourse`, `updateCourse`, `publishCourse` callable |
| API-02-04 | Verify error envelope               | High     | BE-02-14      | Done   | requestId/code/field errors stable                                       |
| API-02-05 | Document Apollo Sandbox examples    | Medium   | API-02-02..04 | Done   | Query/mutation examples available for manual test                        |

---

## 5. QA Tasks

| ID       | Task                                     | Priority | Dependency      | Status | Acceptance Criteria                           |
| -------- | ---------------------------------------- | -------- | --------------- | ------ | --------------------------------------------- |
| QA-02-01 | Prepare Course fixtures                  | High     | BE model        | Done   | Published/free/paid/draft/archived data ready |
| QA-02-02 | Backend catalog test matrix              | High     | BE-02-14        | Done   | `TC-COURSE-01..03` mapped                     |
| QA-02-03 | Backend instructor/RBAC test matrix      | High     | BE-02-14        | Done   | `TC-COURSE-04..06` mapped                     |
| QA-02-04 | Frontend catalog/detail tests            | High     | FE-02-16        | Done   | Loading/empty/success/error covered           |
| QA-02-05 | Frontend instructor form/checklist tests | High     | FE-02-16        | Done   | Validation/publish blocked covered            |
| QA-02-06 | Manual smoke public catalog              | High     | BE/FE complete  | Done   | Smoke pass against local backend/frontend     |
| QA-02-07 | Manual smoke instructor course core      | High     | BE/FE complete  | Done   | Create/edit/publish blocked flow pass         |
| QA-02-08 | Security/RBAC review                     | High     | BE/FE complete  | Done   | No public leak, owner checks pass             |
| QA-02-09 | Final QA/DevOps execution checklist      | High     | QA/OPS complete | Done   | Evidence and residual risks recorded          |

---

## 6. DevOps Tasks

| ID        | Task                                  | Priority | Dependency     | Status | Acceptance Criteria                               |
| --------- | ------------------------------------- | -------- | -------------- | ------ | ------------------------------------------------- |
| OPS-02-01 | Verify no new required env secret     | Medium   | BE design      | Done   | `.env.example` unchanged or documented if changed |
| OPS-02-02 | Verify Mongo index creation locally   | High     | DB-02-02..05   | Done   | Indexes visible/created by model                  |
| OPS-02-03 | Run backend lint/test/build           | High     | BE complete    | Done   | All pass                                          |
| OPS-02-04 | Run frontend lint/test/build          | High     | FE complete    | Done   | All pass                                          |
| OPS-02-05 | Update README if Course setup changes | Medium   | BE/FE complete | Done   | Dev can run/test Course flow                      |
| OPS-02-06 | Fill Sprint Report                    | High     | QA complete    | Done   | Done/deferred/evidence recorded                   |
| OPS-02-07 | Add Sprint 2 smoke seed command       | Medium   | QA-02-06..07   | Done   | `npm run seed:sprint2` can recreate smoke data    |
| OPS-02-08 | Verify generated artifact status      | Medium   | FE/BE build    | Done   | Build did not add tracked `dist` artifacts        |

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
| Public catalog returns draft courses         | Done   | Backend integration test                |
| Public detail leaks archived/draft data      | Done   | Backend integration test                |
| Learner can create course                    | Done   | Backend/frontend guard test             |
| Instructor A updates Instructor B course     | Done   | Backend integration test                |
| Client updates `status` directly             | Done   | Backend validation/service test         |
| Publish succeeds with no section/lesson      | Done   | Backend integration + UI checklist test |
| Course UI claims payment/enrollment complete | Done   | Frontend review/smoke                   |
| Sprint 0/1 auth/profile regression           | Done   | Full test suite                         |
