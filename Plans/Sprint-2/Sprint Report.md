# Sprint 2 Report - Course Catalog & Course Core

> **Muc dich:** Ghi lai ket qua thuc thi Sprint 2 sau khi code/test xong. File nay duoc tao truoc de team biet can thu thap evidence gi trong qua trinh dev.

---

## 1. Sprint Summary

| Item                 | Ket qua                                   |
| -------------------- | ----------------------------------------- |
| Sprint               | Sprint 2 - Course Catalog & Course Core   |
| Status               | Completed                                 |
| Start date           | 2026-06-24                                |
| End date             | 2026-06-24                                |
| Milestone            | `M2 - Course/Catalog/Authoring baseline`  |
| Sprint goal achieved | Yes - automated QA and local smoke passed |

---

## 2. Planned Scope

| Nhom         | Scope                                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------------------ |
| Backend      | Course model, CourseService, public catalog/detail, instructor create/update/my courses, publish guard |
| Frontend     | Catalog, course detail, instructor course list/create/edit, publish checklist                          |
| Database/API | `courses` collection/indexes, Course GraphQL contract                                                  |
| QA           | Course positive/negative/RBAC tests, manual smoke                                                      |
| DevOps       | Lint/test/build, index verification, evidence                                                          |

---

## 3. Completed Items

| ID        | Item                                                   | Evidence                                                           |
| --------- | ------------------------------------------------------ | ------------------------------------------------------------------ |
| BE-02-01  | Course GraphQL type/input/enum/list contract           | `npm run build` pass                                               |
| BE-02-02  | `Course` Mongoose model and indexes                    | `courses.test.ts` index assertion pass                             |
| BE-02-05  | Public catalog/search/detail APIs                      | `getPublishedCourses`, `searchCourses`, `getCourseById` tests pass |
| BE-02-08  | Instructor creates draft course                        | `createCourse` integration test pass                               |
| BE-02-09  | Instructor updates own course with owner guard         | `updateCourse` integration test pass                               |
| BE-02-10  | `publishCourse` blocks missing section/lesson content  | `BAD_USER_INPUT` field `sections` test pass                        |
| BE-02-11  | `archiveCourse` baseline hides course from public APIs | archive integration test pass                                      |
| DB-02-02  | Public listing and filter indexes                      | `CourseModel` index assertion pass                                 |
| DB-02-05  | Free/paid filter index                                 | `{ status: 1, price: 1, created_at: -1 }` assertion pass           |
| API-02-01 | Course type/input/enum contract                        | GraphQL introspection contract test pass                           |
| API-02-02 | Public Course queries callable                         | GraphQL introspection + integration tests pass                     |
| API-02-03 | Instructor Course operations callable                  | GraphQL introspection + integration tests pass                     |
| QA-02-BE  | Backend Course positive/negative/RBAC regression       | Backend test suite: 5 files / 32 tests pass                        |
| QA-02-06  | Local public catalog smoke                             | Seeded smoke data, `getPublishedCourses`, `getCourseById` pass     |
| QA-02-07  | Local instructor course core smoke                     | Login, `getMyCourses`, create, update, publish guard pass          |
| QA-02-08  | Final QA/DevOps execution checklist                    | `04-QA-DevOps-Execution-Checklist.md` completed                    |
| OPS-02-07 | Sprint 2 smoke seed command                            | `npm run seed:sprint2` creates instructor and Course smoke data    |
| FE-02-01  | Course GraphQL fragments, queries and mutations        | `npm run build` pass                                               |
| FE-02-05  | Public `/courses` catalog page                         | Course page component test pass                                    |
| FE-02-08  | Public `/courses/:courseId` detail page                | Course detail component test pass                                  |
| FE-02-11  | Instructor `/instructor/courses` page                  | Route and table implementation completed                           |
| FE-02-13  | Instructor create course page                          | Create form mutation/redirect test pass                            |
| FE-02-14  | Instructor edit course page                            | Edit form implementation completed                                 |
| FE-02-15  | Instructor content checklist page                      | Publish checklist error-mapping test pass                          |
| QA-02-FE  | Frontend Course positive/checklist regression          | Frontend test suite: 8 files / 27 tests pass                       |

---

## 4. Not Completed / Deferred Items

| Item                                   | Ly do                           | Bien phap                            | Target sprint |
| -------------------------------------- | ------------------------------- | ------------------------------------ | ------------- |
| Full section CRUD/reorder              | Nam trong Sprint 3 content tree | Tach sang Sprint 3                   | Sprint 3      |
| Full lesson editor                     | Nam trong Sprint 3              | Tach video/flashcard/article editor  | Sprint 3      |
| Publish success with real content tree | Can section/lesson CRUD         | Hoan thien sau khi content tree xong | Sprint 3      |
| Enrollment/payment execution           | Thuoc learner flow              | Lam sau Course domain                | Sprint 4      |
| Learning progress/player               | Thuoc learner flow              | Lam sau enrollment                   | Sprint 4      |
| Admin course moderation UI             | Thuoc Admin/Audit               | Lam sau core user/course/learning    | Sprint 6      |

---

## 5. Backend Evidence

| Command/Test                                 | Result                 | Notes                                                                                |
| -------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------ |
| `cd Backend && npm run lint`                 | Passed                 | ESLint completed successfully                                                        |
| `cd Backend && npm test`                     | Passed                 | 5 test files / 32 tests passed                                                       |
| `cd Backend && npm run build`                | Passed                 | TypeScript compile passed                                                            |
| Course DB index contract                     | Passed                 | Includes public listing, instructor, text search and free/paid indexes               |
| Course GraphQL introspection contract        | Passed                 | Course type/input/enum/query/mutation names match Sprint 2 BA                        |
| Course validation hardening                  | Passed                 | Search keyword max 100 chars, tag max 30 chars, `searchCourses.keyword` is `String!` |
| Local GraphQL public catalog smoke           | Passed                 | Published smoke courses returned, draft course hidden                                |
| Local GraphQL instructor course smoke        | Passed                 | Login/create/update/publish guard passed                                             |
| Apollo Sandbox public catalog test           | Covered by local smoke | README has query example                                                             |
| Apollo Sandbox instructor create/update test | Covered by local smoke | README has mutation example                                                          |
| RBAC negative tests                          | Passed                 | Learner create and cross-instructor update rejected                                  |

---

## 6. Frontend Evidence

| Command/Test                           | Result                          | Notes                                                                                    |
| -------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- |
| `cd Frontend && npm run lint`          | Passed                          | ESLint completed successfully                                                            |
| `cd Frontend && npm test`              | Passed                          | 8 test files / 27 tests passed                                                           |
| `cd Frontend && npm run build`         | Passed with warning             | Build passed; Vite warns main JS chunk is 529.48KB after minification                    |
| Sprint 2 QA/DevOps execution checklist | Completed                       | `04-QA-DevOps-Execution-Checklist.md` records backend/frontend gates and remaining risks |
| Local route `/courses`                 | Passed                          | Vite route returns HTTP 200; catalog behavior covered by API smoke and component test    |
| Local route `/instructor/courses`      | Passed                          | Vite route returns HTTP 200; instructor behavior covered by API smoke and component test |
| Local route `/instructor/courses/new`  | Passed                          | Vite route returns HTTP 200; create flow covered by API smoke and component test         |
| Browser visual smoke                   | Not required for Sprint 2 close | Recommended before demo recording or production hardening                                |

---

## 7. Manual Smoke Result

| Flow                                             | Status               | Notes                                                                           |
| ------------------------------------------------ | -------------------- | ------------------------------------------------------------------------------- |
| Guest sees published catalog only                | Local smoke pass     | `getPublishedCourses` returned published smoke courses only                     |
| Search/filter/pagination                         | Local smoke pass     | Smoke search `Sprint 2 Smoke`; integration test covers filters/pagination       |
| Course detail published                          | Local smoke pass     | `getCourseById` loaded a published smoke course                                 |
| Public draft course hidden                       | Automated pass       | Public draft detail returns `NOT_FOUND`                                         |
| Instructor logs in                               | Local smoke pass     | Smoke instructor `instructor.sprint2@example.test` authenticated                |
| Instructor sees own draft courses                | Automated/local pass | `getMyCourses(status: draft)` returned only owner draft course                  |
| Instructor creates draft                         | Local smoke pass     | `createCourse` created smoke draft                                              |
| Instructor edits own course                      | Local smoke pass     | `updateCourse` changed smoke course title/price                                 |
| Instructor cannot edit another instructor course | Automated pass       | Cross-owner update returns `FORBIDDEN`                                          |
| Publish blocked missing section/lesson           | Automated/local pass | `publishCourse` returns `BAD_USER_INPUT` for missing sections and empty lessons |
| Frontend catalog renders courses                 | Automated pass       | `CoursePages.test.tsx` verifies public catalog                                  |
| Frontend catalog filters are stable              | Automated pass       | Empty state, category filter variables and 400ms search debounce covered        |
| Frontend course detail keeps enrollment scoped   | Automated pass       | CTA stays disabled until Sprint 4                                               |
| Frontend create course redirects to edit         | Automated pass       | Create page mutation test passes                                                |
| Frontend edit maps backend field errors          | Automated pass       | `BAD_USER_INPUT` field `title` displays on edit form                            |
| Frontend form blocks invalid tags                | Automated pass       | Tag over 30 chars is blocked before mutation                                    |
| Frontend publish checklist maps backend error    | Automated pass       | Missing `sections` error shown in checklist                                     |
| Frontend role guard blocks learner instructor UI | Automated pass       | `RequireRole` forbidden state test passes                                       |
| Frontend dev routes available                    | Local smoke pass     | `/courses`, `/instructor/courses`, `/instructor/courses/new` return HTTP 200    |

---

## 8. Bugs / Risks

| Issue                        | Severity | Owner    | Next action                                                                   |
| ---------------------------- | -------- | -------- | ----------------------------------------------------------------------------- |
| Vite bundle chunk over 500KB | Low      | Frontend | Consider route-level lazy loading in later hardening sprint                   |
| Visual browser smoke         | Low      | QA/Dev   | Recommended before demo recording; local smoke already pass                   |
| Live Atlas seed not rerun    | Low      | Dev/QA   | Run `npm run seed:sprint2` manually before demo if fresh cloud data is needed |

---

## 9. Decision Log

| Decision                                                   | Reason                                                      | Impact                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------ |
| Sprint 2 does not implement full lesson editor             | Keep scope focused and ready for stable catalog/course core | Lesson/content tree moves to Sprint 3                        |
| Sprint 2 publish path must not bypass section/lesson rules | BA requires section/lesson before publish                   | Publish can be blocked with checklist until Sprint 3         |
| Payment/enrollment execution remains out of Sprint 2       | BA payment mock belongs learner enrollment flow             | Course detail shows CTA state, Sprint 4 wires real mock flow |

---

## 10. Next Sprint Input

| Sprint 3 input                     | Notes                                              |
| ---------------------------------- | -------------------------------------------------- |
| Course model/API stable            | Needed for section/lesson CRUD                     |
| Instructor course edit page stable | Content manager can build on it                    |
| Publish checklist baseline         | Replace blocked checklist with real content checks |
| Course detail outline baseline     | Populate with real sections/lessons after Sprint 3 |
