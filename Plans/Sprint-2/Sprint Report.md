# Sprint 2 Report - Course Catalog & Course Core

> **Muc dich:** Ghi lai ket qua thuc thi Sprint 2 sau khi code/test xong. File nay duoc tao truoc de team biet can thu thap evidence gi trong qua trinh dev.

---

## 1. Sprint Summary

| Item                 | Ket qua                                  |
| -------------------- | ---------------------------------------- |
| Sprint               | Sprint 2 - Course Catalog & Course Core  |
| Status               | Not started                              |
| Start date           | TBD                                      |
| End date             | TBD                                      |
| Milestone            | `M2 - Course/Catalog/Authoring baseline` |
| Sprint goal achieved | TBD                                      |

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

| ID  | Item | Evidence |
| --- | ---- | -------- |
| TBD | TBD  | TBD      |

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

| Command/Test                                 | Result | Notes |
| -------------------------------------------- | ------ | ----- |
| `cd Backend && npm run lint`                 | TBD    | TBD   |
| `cd Backend && npm test`                     | TBD    | TBD   |
| `cd Backend && npm run build`                | TBD    | TBD   |
| Apollo Sandbox public catalog test           | TBD    | TBD   |
| Apollo Sandbox instructor create/update test | TBD    | TBD   |
| RBAC negative tests                          | TBD    | TBD   |

---

## 6. Frontend Evidence

| Command/Test                        | Result | Notes |
| ----------------------------------- | ------ | ----- |
| `cd Frontend && npm run lint`       | TBD    | TBD   |
| `cd Frontend && npm test`           | TBD    | TBD   |
| `cd Frontend && npm run build`      | TBD    | TBD   |
| Browser smoke `/courses`            | TBD    | TBD   |
| Browser smoke `/courses/:courseId`  | TBD    | TBD   |
| Browser smoke `/instructor/courses` | TBD    | TBD   |
| Browser smoke create/edit course    | TBD    | TBD   |

---

## 7. Manual Smoke Result

| Flow                                             | Status | Notes |
| ------------------------------------------------ | ------ | ----- |
| Guest sees published catalog only                | TBD    | TBD   |
| Search/filter/pagination                         | TBD    | TBD   |
| Course detail published                          | TBD    | TBD   |
| Public draft course hidden                       | TBD    | TBD   |
| Instructor creates draft                         | TBD    | TBD   |
| Instructor edits own course                      | TBD    | TBD   |
| Instructor cannot edit another instructor course | TBD    | TBD   |
| Publish blocked missing section/lesson           | TBD    | TBD   |

---

## 8. Bugs / Risks

| Issue | Severity | Owner | Next action |
| ----- | -------- | ----- | ----------- |
| TBD   | TBD      | TBD   | TBD         |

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
