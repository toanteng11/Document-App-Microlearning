# 03 - Sprint 2 Database, GraphQL & API Plan

> **Muc dich:** Chot contract database va GraphQL cho Sprint 2 de backend/frontend code cung mot nguon su that.

---

## 1. Database Scope

### 1.1 Collection `courses`

| Field                | Type     | Required | Rule                                        |
| -------------------- | -------- | -------: | ------------------------------------------- |
| `_id`                | ObjectId |      Yes | Auto                                        |
| `title`              | String   |      Yes | trim, 10-200 chars                          |
| `description`        | String   |      Yes | min 20 chars                                |
| `thumbnail_url`      | String   |       No | valid URL                                   |
| `instructor_id`      | ObjectId |      Yes | ref `users`                                 |
| `price`              | Number   |      Yes | default 0, min 0                            |
| `level`              | String   |      Yes | enum                                        |
| `category`           | String   |      Yes | enum                                        |
| `tags`               | String[] |       No | normalized lowercase                        |
| `status`             | String   |      Yes | `draft/published/archived`, default `draft` |
| `is_free_preview`    | Boolean  |      Yes | default true                                |
| `total_lessons`      | Number   |      Yes | default 0, service-owned                    |
| `total_duration_min` | Number   |      Yes | default 0, service-owned                    |
| `enrollment_count`   | Number   |      Yes | default 0, service-owned                    |
| `created_at`         | Date     |      Yes | auto                                        |
| `updated_at`         | Date     |      Yes | auto                                        |

### 1.2 Indexes

| Index                                                  | Unique | Purpose               |
| ------------------------------------------------------ | ------ | --------------------- |
| `{ status: 1, category: 1, level: 1, created_at: -1 }` | No     | Public listing/filter |
| `{ instructor_id: 1, status: 1, updated_at: -1 }`      | No     | Instructor my courses |
| `{ title: "text", description: "text", tags: "text" }` | No     | Search course         |
| `{ status: 1, price: 1, created_at: -1 }`              | No     | Free/paid filter      |
| `{ created_at: -1 }`                                   | No     | Default sort/fallback |

Index rule:

- Chi tao mot text index tren `courses`.
- Chi tao index cho field co query pattern trong Sprint 2 hoac da duoc BA database contract yeu cau.

---

## 2. GraphQL Scope

### 2.1 Enums

```graphql
enum CourseLevel {
  beginner
  intermediate
  advanced
}

enum CourseStatus {
  draft
  published
  archived
}

enum CourseCategory {
  technology
  business
  design
  marketing
  data_science
  language
  personal_development
  other
}

enum PriceType {
  free
  paid
  all
}
```

### 2.2 Type

```graphql
type Course {
  _id: ID!
  title: String!
  description: String!
  thumbnail_url: String
  instructor: User!
  price: Float!
  level: CourseLevel!
  category: CourseCategory!
  tags: [String!]!
  status: CourseStatus!
  is_free_preview: Boolean!
  total_lessons: Int!
  total_duration_min: Int!
  enrollment_count: Int!
  sections: [Section!]
  created_at: Date!
  updated_at: Date!
}

type CourseListResult {
  courses: [Course!]!
  pagination: PaginationInfo!
}
```

### 2.3 Inputs

```graphql
input CreateCourseInput {
  title: String!
  description: String!
  level: CourseLevel!
  category: CourseCategory!
  price: Float = 0
  tags: [String!]
}

input UpdateCourseInput {
  title: String
  description: String
  level: CourseLevel
  category: CourseCategory
  price: Float
  tags: [String!]
  thumbnail_url: String
  is_free_preview: Boolean
}

input CourseFilterInput {
  search: String
  category: CourseCategory
  level: CourseLevel
  priceType: PriceType = all
}
```

---

## 3. API Operation Contract

| Operation             | Type     | Args                             | Return              | Access                 | Sprint 2 acceptance                                 |
| --------------------- | -------- | -------------------------------- | ------------------- | ---------------------- | --------------------------------------------------- |
| `getPublishedCourses` | Query    | `filter`, `pagination`           | `CourseListResult!` | Public                 | Only published, filter/page correct                 |
| `searchCourses`       | Query    | `keyword: String!`, `pagination` | `CourseListResult!` | Public                 | Published only, text search                         |
| `getCourseById`       | Query    | `id: ID!`                        | `Course`            | Public/Auth optional   | Public sees published; owner sees own draft         |
| `getMyCourses`        | Query    | `status`, `pagination`           | `CourseListResult!` | Instructor             | Only current instructor courses                     |
| `createCourse`        | Mutation | `input: CreateCourseInput!`      | `Course!`           | Instructor             | Creates draft owned by actor                        |
| `updateCourse`        | Mutation | `id`, `input`                    | `Course!`           | Instructor owner       | Updates allowlist fields                            |
| `publishCourse`       | Mutation | `id`                             | `Course!`           | Instructor owner       | Blocks missing section/lesson with `BAD_USER_INPUT` |
| `archiveCourse`       | Mutation | `id`, `reason?`                  | `Course!`           | Instructor owner/Admin | Optional baseline; hides from public                |

`deleteCourse`, `createSection`, `createLesson`, `getCourseStats`, `getAllCoursesAdmin` khong nam trong required Sprint 2. Neu can, chi de stub/document cho Sprint 3+.

---

## 4. Query Behavior

### 4.1 Public Listing

Input example:

```graphql
query GetPublishedCourses(
  $filter: CourseFilterInput
  $pagination: PaginationInput
) {
  getPublishedCourses(filter: $filter, pagination: $pagination) {
    courses {
      _id
      title
      price
      level
      category
      status
    }
    pagination {
      total
      page
      limit
      totalPages
      hasNextPage
      hasPrevPage
    }
  }
}
```

Rules:

- Force `status = published`.
- Default `page = 1`, `limit = 20`.
- Max `limit = 100`.
- Sort default `created_at desc`.
- `priceType = free` maps to `price = 0`.
- `priceType = paid` maps to `price > 0`.

### 4.2 Course Detail

Rules:

- Public can read only `published`.
- Instructor owner can read own `draft/published/archived`.
- For public request to draft/archived, return `NOT_FOUND`, not `FORBIDDEN`, to avoid leaking private course existence.
- Nested `instructor` must be resolved without exposing sensitive fields.
- `sections` can be empty in Sprint 2 if content tree is not implemented yet.

### 4.3 Instructor My Courses

Rules:

- Require role `instructor`.
- Filter by `instructor_id = actor._id`.
- Optional `status`.
- Sort `updated_at desc`.

---

## 5. Mutation Behavior

### 5.1 `createCourse`

Input constraints:

- `title`: 10-200 chars.
- `description`: min 20 chars.
- `price`: `>= 0`.
- `level/category`: enum.
- `tags`: normalize lowercase and remove duplicates.

System fields:

- `status = draft`.
- `instructor_id = actor._id`.
- `total_lessons = 0`.
- `total_duration_min = 0`.
- `enrollment_count = 0`.

### 5.2 `updateCourse`

Allowed fields:

- `title`
- `description`
- `level`
- `category`
- `price`
- `tags`
- `thumbnail_url`
- `is_free_preview`

Rejected/ignored fields:

- `status`
- `instructor_id`
- `total_lessons`
- `total_duration_min`
- `enrollment_count`

### 5.3 `publishCourse`

Required checks:

1. Actor has instructor role.
2. Course exists.
3. Actor owns course.
4. Course has at least 1 section.
5. Every section has at least 1 lesson.

Sprint 2 minimum:

- Steps 1-3 implemented fully.
- Steps 4-5 implemented as guard/check if collections exist, or return deterministic `BAD_USER_INPUT` while Section/Lesson tree is deferred.
- Never publish a course that violates BA.

### 5.4 `archiveCourse`

Rules:

- Owner or Admin.
- Set `status = archived`.
- Keep enrollments/progress untouched.
- Public listing/detail no longer shows archived course.
- Reason is recommended for audit, but admin audit UI is out of Sprint 2.

---

## 6. Error Contract

| Condition                                | Code                                   | UI mapping        |
| ---------------------------------------- | -------------------------------------- | ----------------- |
| Missing auth for instructor API          | `UNAUTHENTICATED`                      | Redirect login    |
| Wrong role                               | `FORBIDDEN`                            | Forbidden state   |
| Not owner                                | `FORBIDDEN`                            | Forbidden state   |
| Course not found/public draft            | `NOT_FOUND`                            | Not found page    |
| Invalid input                            | `BAD_USER_INPUT`                       | Field errors      |
| Publish missing section                  | `BAD_USER_INPUT` with field `sections` | Publish checklist |
| Publish section empty lesson             | `BAD_USER_INPUT` with field `lessons`  | Publish checklist |
| Archive/update invalid status transition | `CONFLICT`                             | Domain error      |

All errors must keep requestId in response/log according to Sprint 0 error envelope.

---

## 7. Fixture & Seed Data

| Fixture               | Purpose                                            |
| --------------------- | -------------------------------------------------- |
| `instructorA`         | Owner positive tests                               |
| `instructorB`         | Owner negative tests                               |
| `learnerA`            | Role negative tests and public auth optional tests |
| `publishedFreeCourse` | Public catalog/detail/free CTA                     |
| `publishedPaidCourse` | Public catalog/detail/paid CTA                     |
| `draftCourse`         | Instructor own draft, public hidden                |
| `archivedCourse`      | Public hidden/archive regression                   |

Seed/test data must not contain real secrets or real paid provider data.

---

## 8. Traceability Matrix Sprint 2

| BA/Test        | API                                 | Backend                | Frontend                  |
| -------------- | ----------------------------------- | ---------------------- | ------------------------- |
| `TC-COURSE-01` | `getPublishedCourses`               | Public listing service | `/courses`                |
| `TC-COURSE-02` | `getPublishedCourses/searchCourses` | Filter/search service  | FilterBar/SearchInput     |
| `TC-COURSE-03` | `getCourseById`                     | Detail visibility      | `/courses/:courseId`      |
| `TC-COURSE-04` | `createCourse`                      | Create draft owner     | `/instructor/courses/new` |
| `TC-COURSE-05` | `updateCourse`                      | Owner check            | Edit page forbidden       |
| `TC-COURSE-06` | `publishCourse`                     | Section/lesson guard   | PublishChecklist          |
| `TC-UI-02`     | All list queries                    | Empty result           | Empty states              |
| `TC-UI-05`     | N/A                                 | N/A                    | Keyboard/focus baseline   |

---

## 9. API Done Checklist

- [x] GraphQL schema compiles.
- [x] API names match BA exactly for Sprint 2 required operations.
- [x] Shared enum names/values match BA.
- [x] Pagination wrapper is used for list responses.
- [x] Public listing never returns draft/archived.
- [x] Owner-only APIs have negative tests.
- [x] Field validation returns stable error code/field.
- [x] API examples in docs are available for Apollo Sandbox/manual test.

---

## 10. Execution Evidence

| Area                                    | Status | Evidence                                                                                                                                                                |
| --------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Course collection schema                | Done   | `Backend/src/models/Course.model.ts`                                                                                                                                    |
| Course indexes                          | Done   | `Backend/tests/integration/courses.test.ts` asserts public listing, instructor, text search, free/paid and fallback indexes                                             |
| Course GraphQL type/input/enum contract | Done   | `Backend/tests/integration/graphql.test.ts` introspection test locks `Course`, `CourseListResult`, `CreateCourseInput`, `UpdateCourseInput`, `CourseFilterInput`, enums |
| Public Course queries                   | Done   | `getPublishedCourses`, `searchCourses`, `getCourseById` integration tests pass                                                                                          |
| Instructor Course operations            | Done   | `getMyCourses`, `createCourse`, `updateCourse`, `publishCourse`, `archiveCourse` schema exists; create/update/publish/archive behavior covered by integration tests     |
| Error contract                          | Done   | `BAD_USER_INPUT`, `FORBIDDEN`, `NOT_FOUND` paths covered in Course integration tests; error envelope regression covered in GraphQL bootstrap tests                      |
| Validation contract                     | Done   | `searchCourses.keyword` is `String!`; search max 100 chars; tags max 10 items and 30 chars each                                                                         |
| Frontend GraphQL docs                   | Done   | `Frontend/src/graphql/queries/courses.ts`, `Frontend/src/graphql/mutations/courses.ts`, `Frontend/src/graphql/fragments/course.ts`                                      |
| Apollo manual examples                  | Done   | `Backend/README.md` contains Course query/mutation examples                                                                                                             |
| Local smoke seed                        | Done   | `npm run seed:sprint2` creates one instructor and Course smoke data                                                                                                     |
| Local DB/GraphQL/API smoke              | Done   | Public catalog/detail, instructor login/my courses/create/update/publish guard passed against `http://localhost:4000/graphql`                                           |

Deferred outside Sprint 2:

- Full `sections`/`lessons` CRUD, reorder and real content tree move to Sprint 3.
- `deleteCourse`, `getCourseStats`, `getAllCoursesAdmin` move to later course/admin sprints.
- Enrollment/payment execution for real learner access moves to learner/payment sprint.
