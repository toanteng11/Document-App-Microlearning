# 00 - Sprint 2 Overview

> **Sprint:** Sprint 2 - Course Catalog & Course Core  
> **Milestone:** `M2 - Course/Catalog/Authoring baseline`  
> **Dua tren:** Sprint 0 foundation va Sprint 1 Auth/Profile da hoan thanh.  
> **Thoi luong de xuat:** 1-2 tuan tuy nang luc team.  
> **Trang thai:** Completed - backend/frontend/database/API/QA evidence recorded.

---

## 1. Sprint Goal

Cuoi Sprint 2, he thong phai co mot vertical slice that cho Course domain:

| Goal                   | Mo ta                                                                                                |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| Public catalog         | Guest/learner/instructor xem course `published`, search/filter/pagination                            |
| Course detail          | User xem thong tin course, instructor, level/category/price, outline baseline va CTA dung trang thai |
| Instructor course core | Instructor tao course draft, xem/sua course cua minh                                                 |
| Publish guard baseline | Backend/UI chan publish neu course thieu section/lesson theo BA                                      |
| RBAC baseline          | Learner/guest khong tao/sua course; instructor khong sua course cua instructor khac                  |
| Test baseline          | Course catalog/authoring co positive, negative va security/RBAC test toi thieu                       |

Demo cuoi Sprint 2 phai thuc hien duoc:

1. Guest vao `/courses`, thay danh sach course `published`.
2. Guest search/filter theo keyword/category/level/price type va thay pagination.
3. Guest vao `/courses/:courseId`, thay detail, instructor, gia, outline baseline va CTA.
4. Instructor login, vao `/instructor/courses`, thay danh sach course cua minh.
5. Instructor tao course draft moi.
6. Instructor sua title/description/level/category/price/tags/thumbnail URL.
7. Learner hoac guest thu tao course bi chan boi auth/role guard.
8. Instructor A thu sua course cua Instructor B bi `FORBIDDEN`.
9. Instructor bam publish khi thieu section/lesson thi thay publish checklist/loi nghiep vu ro rang.

---

## 2. BA References

| Chu de                     | Tai lieu nguon                                                                |
| -------------------------- | ----------------------------------------------------------------------------- |
| Requirement Course/Catalog | `../../BA-Documents/01-requirements/Functional-Requirements.md`               |
| User flow Course           | `../../BA-Documents/03-user-flows/User-Flow.md`                               |
| API GraphQL                | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`                    |
| Database indexes           | `../../BA-Documents/02-data-model/Database-Indexes-And-Queries.md`            |
| Screen list                | `../../BA-Documents/05-ui-ux/Screen-List.md`                                  |
| Test cases                 | `../../BA-Documents/06-testing/Test-Cases.md`                                 |
| Backend architecture       | `../../BA-Documents/08-backend-implementation/Backend-Architecture.md`        |
| Mongoose model spec        | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md`         |
| Resolver/service contract  | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`   |
| Authorization matrix       | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md`        |
| Validation spec            | `../../BA-Documents/08-backend-implementation/Validation-Spec.md`             |
| Route map                  | `../../BA-Documents/09-frontend-implementation/Route-Map.md`                  |
| Screen implementation      | `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| GraphQL client spec        | `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md`        |

---

## 3. Sprint 0/1 Input

Sprint 2 duoc phep gia dinh cac nen sau da co:

| Nen tang                                              | Trang thai yeu cau                           |
| ----------------------------------------------------- | -------------------------------------------- |
| Backend Express server                                | Done tu Sprint 0                             |
| MongoDB connection                                    | Done tu Sprint 0                             |
| Env validation baseline                               | Done tu Sprint 0/1                           |
| GraphQL endpoint/context/error envelope               | Done tu Sprint 0/1                           |
| RequestId/logger/error middleware                     | Done tu Sprint 0                             |
| Auth/Profile/User model                               | Done tu Sprint 1                             |
| Auth guards `requireAuth`, `requireRole`, active user | Done tu Sprint 1                             |
| Frontend React/Vite shell                             | Done tu Sprint 0                             |
| Apollo Client baseline                                | Done tu Sprint 0                             |
| AuthProvider/route guards                             | Done tu Sprint 1                             |
| Public/Instructor layouts                             | Co skeleton, can gan screen Sprint 2         |
| Mock payment demo                                     | Da co baseline, khong mo rong trong Sprint 2 |

Neu mot phan nen tren bi loi khi bat dau Sprint 2, sua nhu bug foundation/auth truoc khi mo them Course feature.

---

## 4. Scope In

### 4.1 Backend

| Nhom                | Scope                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| Model               | `Course` model dung BA, indexes cho listing/search/instructor my courses                        |
| Query public        | `getPublishedCourses`, `searchCourses`, `getCourseById` voi public visibility rule              |
| Query instructor    | `getMyCourses`, `getInstructorCourseDetail` hoac dung `getCourseById` co owner visibility       |
| Mutation instructor | `createCourse`, `updateCourse`, `archiveCourse` owner baseline                                  |
| Publish guard       | `publishCourse` kiem tra owner, section count, lesson count; neu thieu thi tra `BAD_USER_INPUT` |
| Service             | CourseService tach khoi resolver, resolver mong                                                 |
| Validation          | Title, description, level, category, price, tags, thumbnail URL                                 |
| RBAC                | Public read published only; instructor owner write; admin override chi baseline neu BA da co    |
| Seed/fixture        | Course fixture cho catalog: published free, published paid, draft, archived                     |
| Tests               | Integration tests cho catalog, create/update, RBAC, publish blocked                             |

### 4.2 Frontend

| Nhom              | Scope                                                                                                 |
| ----------------- | ----------------------------------------------------------------------------------------------------- |
| Routes public     | `/`, `/courses`, `/courses/:courseId`                                                                 |
| Routes instructor | `/instructor`, `/instructor/courses`, `/instructor/courses/new`, `/instructor/courses/:courseId/edit` |
| Catalog UI        | Course grid/list, search input, filter bar, pagination, empty state                                   |
| Course detail UI  | Course hero, metadata, instructor block, outline baseline, CTA state                                  |
| Instructor UI     | Course dashboard/list, status tabs, create/edit course form                                           |
| Publish checklist | UI hien ly do chua publish neu thieu section/lesson; khong lam full content editor                    |
| GraphQL client    | Course fragments, queries, mutations, error mapping                                                   |
| Tests             | Component tests cho catalog/detail/form/guard va smoke local                                          |

### 4.3 Database/API

| Nhom       | Scope                                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| Collection | `courses`                                                                                                |
| Indexes    | `status+category+level+created_at`, `instructor_id+status+updated_at`, text index title/description/tags |
| API types  | `Course`, `CourseListResult`, `CourseFilterInput`, `CreateCourseInput`, `UpdateCourseInput`              |
| Enum       | `CourseLevel`, `CourseStatus`, `CourseCategory`, `PriceType`                                             |
| Error      | `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT`, `CONFLICT`                                |
| Pagination | `PaginationInput` voi default `page=1`, `limit=20`, max `100`                                            |

### 4.4 QA/DevOps

| Nhom           | Scope                                                                |
| -------------- | -------------------------------------------------------------------- |
| Test data      | Instructor A, Instructor B, learner, published/draft/archived course |
| Backend tests  | TC-COURSE-01..06 subset, RBAC negative                               |
| Frontend tests | Catalog empty/loading/error, form validation, forbidden handling     |
| CI             | Lint/test/build pass ca Backend va Frontend                          |
| Observability  | Log requestId/operation/error code, khong log sensitive auth token   |
| Docs           | Sprint Report cap nhat evidence va deferred items                    |

---

## 5. Scope Out

Khong lam trong Sprint 2:

- Section CRUD/reorder day du.
- Lesson CRUD/reorder day du va lesson editor video/flashcard/article.
- Upload file thumbnail/video that; Sprint 2 chi chap nhan `thumbnail_url` neu upload chua san sang.
- Enrollment free va payment checkout tu course detail.
- Learning dashboard/player/progress.
- Review/rating/bookmark/certificate.
- Messaging, notification, support ticket.
- Admin course moderation UI day du.
- Production deployment that.

---

## 6. Key Decisions

| Quyet dinh            | Chot cho Sprint 2                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Course identity       | Dung `_id` trong route `/courses/:courseId` theo BA route map; slug co the backlog neu BA cap nhat                  |
| Public visibility     | Public query chi tra course `published`; draft/archived tra `NOT_FOUND` cho public                                  |
| Instructor visibility | Instructor duoc xem/sua course minh so huu o moi status                                                             |
| Publish               | Khong bypass rule section/lesson; Sprint 2 co negative path/checklist, success path phu thuoc Sprint 3 content tree |
| Paid course           | Detail hien gia va CTA, nhung checkout/enroll execution nam Sprint 4                                                |
| Thumbnail             | Cho phep `thumbnail_url`; upload file that tach sang Upload sprint                                                  |
| Search                | Dung text search MongoDB khi co keyword, filter status/category/level/price type                                    |
| Denormalized fields   | `total_lessons`, `total_duration_min`, `enrollment_count` do service cap nhat, frontend khong gui                   |

---

## 7. Definition Of Ready

- [x] Sprint 0 backend/frontend foundation van chay duoc.
- [x] Sprint 1 Auth/Profile tests van pass.
- [x] MongoDB Atlas/dev connection san sang.
- [x] BA API contract co Course operations.
- [x] BA route map co `/courses`, `/courses/:courseId`, `/instructor/courses`.
- [x] Team chot Sprint 2 chi lam Course core, chua full lesson editor/enrollment.
- [x] Course fixture strategy da chot de demo catalog.
- [x] Error code va pagination convention da dung voi Sprint 0/1.

---

## 8. Definition Of Done

Sprint 2 chi duoc xem la hoan tat khi:

- [x] Backend co `Course` model va indexes dung BA.
- [x] GraphQL schema co Course enum/type/input/list result can cho Sprint 2.
- [x] `getPublishedCourses`, `searchCourses`, `getCourseById` hoat dong voi visibility rule.
- [x] `getMyCourses`, `createCourse`, `updateCourse`, `publishCourse` guard baseline hoat dong.
- [x] Instructor khong sua course cua instructor khac.
- [x] Guest/learner khong tao/sua/publish course.
- [x] Public khong thay draft/archived course.
- [x] Frontend co catalog/search/detail routes.
- [x] Frontend co instructor course list/create/edit routes.
- [x] UI hien loading/empty/error/forbidden state chinh chu.
- [x] Backend tests pass.
- [x] Frontend tests pass.
- [x] Lint/build pass ca Backend va Frontend.
- [x] Sprint Report ghi ro done/deferred/evidence.

---

## 9. Suggested Implementation Order

| Thu tu | Nhom                                    | Ly do                                          |
| -----: | --------------------------------------- | ---------------------------------------------- |
|      1 | Course type/input/error contract        | Backend/frontend cung bam mot schema           |
|      2 | Course model + indexes                  | DB contract la nen cho service                 |
|      3 | Course validation                       | Chan du lieu xau truoc service                 |
|      4 | CourseService create/update/list/detail | Nghiep vu tach khoi resolver                   |
|      5 | GraphQL resolvers                       | Mo API that cho frontend                       |
|      6 | Backend tests                           | Khoa RBAC/visibility/search truoc khi UI di xa |
|      7 | Frontend GraphQL documents/types        | Khop schema that                               |
|      8 | Public catalog/detail UI                | Demo value cho guest/learner                   |
|      9 | Instructor course list/create/edit UI   | Demo value cho instructor                      |
|     10 | Publish checklist UI                    | Giai thich ro vi sao chua publish duoc         |
|     11 | QA smoke + CI                           | Chot evidence va report                        |

---

## 10. Sprint 2 Risks

| Risk                            | Anh huong                            | Giam thieu                                                                   |
| ------------------------------- | ------------------------------------ | ---------------------------------------------------------------------------- |
| Scope lan sang lesson editor    | Sprint bi qua tai                    | Giu lesson editor cho Sprint 3, Sprint 2 chi publish checklist/negative path |
| Public lo draft/archived course | Loi nghiep vu va security            | Test visibility o query public/detail                                        |
| Instructor owner check sai      | Course bi sua cheo                   | Test Instructor A/B negative                                                 |
| Search/filter cham              | Catalog cham khi nhieu data          | Tao index dung BA, pagination default limit 20                               |
| Frontend goi field chua co      | UI loi schema                        | Tao GraphQL document sau khi schema Sprint 2 chot                            |
| Publish rule gay hieu nham      | Instructor khong biet can bo sung gi | UI hien checklist section/lesson thieu                                       |

---

## 11. Demo Script

1. Seed/tao san 2 course `published`, 1 course `draft`, 1 course `archived`.
2. Mo `/courses` khi chua login, kiem tra chi thay published course.
3. Search keyword, loc category/level/price type, doi page.
4. Mo detail mot course free va mot course paid, kiem tra metadata/CTA.
5. Login instructor, vao `/instructor/courses`.
6. Tao draft course moi.
7. Sua draft course, doi gia/tag/thumbnail URL.
8. Bam publish va thay checklist loi thieu section/lesson.
9. Login learner, thu vao route create course bi chan.
10. Goi API sua course cua instructor khac va thay `FORBIDDEN`.

---

## 12. Notes For Sprint 3

| Item            | Ghi chu                                                                      |
| --------------- | ---------------------------------------------------------------------------- |
| Section CRUD    | Can lam ngay sau Sprint 2 de publish success                                 |
| Lesson editor   | Video/flashcard/article validation va UI editor                              |
| Upload          | Thumbnail/video upload that co the lam song song hoac Sprint 3/4 tuy scope   |
| Publish success | Chuyen tu publish blocked sang publish success khi content tree du dieu kien |
| Course preview  | Free preview lesson public can can lesson API Sprint 3                       |
