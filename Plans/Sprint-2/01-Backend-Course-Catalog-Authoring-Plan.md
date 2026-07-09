# 01 - Backend Course Catalog & Authoring Plan

> **Muc dich:** Mo ta chi tiet cach code backend Sprint 2 cho Course domain, dam bao bam sat BA va khong lam lech sang full lesson/enrollment.

---

## 1. Backend Output Can Co

| Output            | Mo ta                                                                        |
| ----------------- | ---------------------------------------------------------------------------- |
| Course model      | Mongoose model `Course` voi fields/indexes dung BA                           |
| Course validation | Zod/Joi/classic validation theo style hien co cua backend                    |
| Course service    | `CourseService` xu ly query, create, update, publish guard, archive baseline |
| Course resolver   | Resolver mong, goi service, khong nhot business logic                        |
| Course schema     | GraphQL type/input/enum/list result trong `typeDefs`                         |
| Course RBAC       | Public read published; instructor owner write                                |
| Course tests      | Integration tests cho public catalog, instructor CRUD, RBAC, publish blocked |
| Course fixtures   | Test fixtures cho published/free/paid/draft/archived course                  |

---

## 2. BA/API Traceability

| Backend item          | BA/API reference                                    | Sprint 2 cach thuc thi                                       |
| --------------------- | --------------------------------------------------- | ------------------------------------------------------------ |
| `Course` type/model   | `API-Contract-GraphQL.md`, `Mongoose-Model-Spec.md` | Implement day du fields co trong BA                          |
| `getPublishedCourses` | Operation catalogue 7.2                             | Public query, chi status `published`                         |
| `searchCourses`       | Operation catalogue 7.2                             | Search keyword + pagination, published only                  |
| `getCourseById`       | Operation catalogue 7.2                             | Public thay published; owner thay course cua minh            |
| `getMyCourses`        | Operation catalogue 7.2                             | Instructor owner only                                        |
| `createCourse`        | Operation catalogue 7.2                             | Instructor only, status mac dinh `draft`                     |
| `updateCourse`        | Operation catalogue 7.2                             | Instructor owner only, khong cho update service-owned fields |
| `publishCourse`       | Resolver contract CourseService                     | Validate owner + section/lesson rule, blocked neu thieu      |
| `archiveCourse`       | Resolver contract CourseService                     | Owner/admin baseline, giu enrollments untouched              |
| Course indexes        | `Database-Indexes-And-Queries.md`                   | Tao indexes public listing/search/my courses                 |
| Test cases            | `TC-COURSE-01..06`                                  | Cover MVP subset Sprint 2                                    |

---

## 3. Proposed Backend File Structure

```text
Backend/src/
├── graphql/
│   ├── resolvers/
│   │   └── courses.resolver.ts
│   └── typeDefs/
│       └── courses.typeDefs.ts
├── models/
│   └── Course.model.ts
├── modules/
│   └── courses/
│       ├── course.constants.ts
│       ├── course.repository.ts
│       ├── course.service.ts
│       ├── course.types.ts
│       ├── course.validation.ts
│       └── README.md
└── tests/
    └── integration/
        └── courses.test.ts
```

Neu repo hien tai dang gom resolver/typeDef trong `index.ts`, co the tach file rieng hoac giu pattern hien co, nhung module `courses` nen tach service/validation de tranh resolver day logic.

---

## 4. Course Model Contract

| Field                | Rule                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------- |
| `title`              | Required, trim, 10-200 chars                                                                          |
| `description`        | Required, min 20 chars                                                                                |
| `thumbnail_url`      | Optional URL                                                                                          |
| `instructor_id`      | Required ObjectId ref `users`                                                                         |
| `price`              | Required, default `0`, min `0`                                                                        |
| `level`              | Required enum `beginner/intermediate/advanced`                                                        |
| `category`           | Required enum `technology/business/design/marketing/data_science/language/personal_development/other` |
| `tags`               | Optional string array, trim, lowercase, unique, max recommended 10                                    |
| `status`             | Required enum `draft/published/archived`, default `draft`                                             |
| `is_free_preview`    | Required boolean, default `true`                                                                      |
| `total_lessons`      | Service-owned number, default `0`                                                                     |
| `total_duration_min` | Service-owned number, default `0`                                                                     |
| `enrollment_count`   | Service-owned number, default `0`                                                                     |
| `created_at`         | Auto                                                                                                  |
| `updated_at`         | Auto                                                                                                  |

Indexes:

```text
{ status: 1, category: 1, level: 1, created_at: -1 }
{ instructor_id: 1, status: 1, updated_at: -1 }
{ title: "text", description: "text", tags: "text" }
{ created_at: -1 }
```

Khong cho client update truc tiep:

- `instructor_id`
- `status`
- `total_lessons`
- `total_duration_min`
- `enrollment_count`
- `created_at`
- `updated_at`

---

## 5. GraphQL Schema Backend

### 5.1 Enums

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

### 5.2 Types/Inputs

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

input CourseFilterInput {
  search: String
  category: CourseCategory
  level: CourseLevel
  priceType: PriceType = all
}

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
```

Neu `Section` type chua co model/resolver day du trong Sprint 2, backend co the tra `sections: []` cho public detail va publish checklist se noi ro can Sprint 3 content tree.

---

## 6. Resolver & Service Contract

| Operation                                 | Access                 | Service method                      | Sprint 2 behavior                                    |
| ----------------------------------------- | ---------------------- | ----------------------------------- | ---------------------------------------------------- |
| `getPublishedCourses(filter, pagination)` | Public                 | `courseService.getPublishedCourses` | Status fixed `published`, apply search/filter/page   |
| `searchCourses(keyword, pagination)`      | Public                 | `courseService.searchCourses`       | Alias/shortcut cho keyword search, published only    |
| `getCourseById(id)`                       | Public/Auth optional   | `courseService.getCourseById`       | Public thay published; owner thay own draft/archived |
| `getMyCourses(status, pagination)`        | Instructor             | `courseService.getMyCourses`        | Filter theo current instructor                       |
| `createCourse(input)`                     | Instructor             | `courseService.createCourse`        | Tao draft, owner = actor                             |
| `updateCourse(id, input)`                 | Instructor owner       | `courseService.updateCourse`        | Update allowlist fields                              |
| `publishCourse(id)`                       | Instructor owner       | `courseService.publishCourse`       | Neu thieu section/lesson tra `BAD_USER_INPUT`        |
| `archiveCourse(id, reason?)`              | Instructor owner/Admin | `courseService.archiveCourse`       | Set `archived`, khong hard delete                    |

---

## 7. CourseService Detail

### `createCourse(input, actor)`

1. Require `instructor` role va active user.
2. Validate input.
3. Normalize `tags`: trim, lowercase, remove duplicate.
4. Tao course:
   - `instructor_id = actor._id`
   - `status = draft`
   - `total_lessons = 0`
   - `total_duration_min = 0`
   - `enrollment_count = 0`
5. Return course moi kem instructor resolver.

### `updateCourse(id, input, actor)`

1. Require `instructor`.
2. Load course by id.
3. Neu khong ton tai: `NOT_FOUND`.
4. Neu actor khong so huu: `FORBIDDEN`.
5. Neu course `archived`, chi cho update neu BA cho phep; de an toan Sprint 2 nen reject `CONFLICT`.
6. Validate input va allowlist fields.
7. Normalize tags/thumbnail URL.
8. Return course sau update.

### `getPublishedCourses(filter, pagination)`

1. Force `status = published`.
2. Apply filter:
   - `category`
   - `level`
   - `priceType = free`: `price = 0`
   - `priceType = paid`: `price > 0`
   - `search`: text search title/description/tags.
3. Sort mac dinh `created_at desc`.
4. Return `CourseListResult` voi `PaginationInfo`.

### `getCourseById(id, actor?)`

1. Load course.
2. Neu khong ton tai: `NOT_FOUND`.
3. Neu `published`: public duoc xem.
4. Neu `draft/archived`:
   - Instructor owner duoc xem.
   - Admin co the xem neu BA admin scope da bat.
   - Con lai tra `NOT_FOUND` de khong lo private course.
5. Resolve instructor.
6. `sections` co the tra empty list trong Sprint 2 neu content tree chua lam.

### `publishCourse(id, actor)`

1. Require `instructor`.
2. Load course va check owner.
3. Count sections by `course_id`.
4. Count lessons per section.
5. Neu no section: throw `BAD_USER_INPUT` voi field `sections`.
6. Neu section without lesson: throw `BAD_USER_INPUT` voi field `lessons`.
7. Khi Sprint 3 co content tree, update `status = published` va recompute denormalized fields.
8. Sprint 2 acceptance toi thieu: negative path dung, khong publish sai BA.

---

## 8. Validation Rules

| Field/Input               | Rule                                | Error                                   |
| ------------------------- | ----------------------------------- | --------------------------------------- |
| `CreateCourseInput.title` | 10-200 chars, trim                  | `BAD_USER_INPUT`, field `title`         |
| `description`             | Min 20 chars                        | `BAD_USER_INPUT`, field `description`   |
| `price`                   | Number `>= 0`                       | `BAD_USER_INPUT`, field `price`         |
| `level`                   | Valid enum                          | GraphQL validation                      |
| `category`                | Valid enum                          | GraphQL validation                      |
| `tags`                    | Max recommended 10, each 1-30 chars | `BAD_USER_INPUT`, field `tags`          |
| `thumbnail_url`           | Valid URL if provided               | `BAD_USER_INPUT`, field `thumbnail_url` |
| `pagination.page`         | `>= 1`                              | `BAD_USER_INPUT`, field `page`          |
| `pagination.limit`        | `1..100`, default 20                | `BAD_USER_INPUT`, field `limit`         |

---

## 9. Authorization Matrix Sprint 2

| Actor            | Public catalog | Course detail published | Course detail draft        | Create course                     | Update own course              | Update other instructor course | Publish own course           |
| ---------------- | -------------- | ----------------------- | -------------------------- | --------------------------------- | ------------------------------ | ------------------------------ | ---------------------------- |
| Guest            | Allow          | Allow                   | Not found                  | Deny                              | Deny                           | Deny                           | Deny                         |
| Learner          | Allow          | Allow                   | Not found                  | Deny                              | Deny                           | Deny                           | Deny                         |
| Instructor owner | Allow          | Allow                   | Allow                      | Allow                             | Allow                          | Deny                           | Allow with checklist         |
| Instructor other | Allow          | Allow                   | Not found                  | Allow own only                    | Deny                           | Deny                           | Deny                         |
| Admin            | Allow          | Allow                   | Allow if admin API enabled | Out of Sprint 2 or admin override | Out of Sprint 2/admin override | Admin override if BA enabled   | Admin override if BA enabled |

---

## 10. Backend Test Plan

| Test ID      | Case                                   | Expected                                   |
| ------------ | -------------------------------------- | ------------------------------------------ |
| BE-Course-01 | Public `getPublishedCourses`           | Only published courses, pagination correct |
| BE-Course-02 | Public filter category/level/free/paid | Result matches filter                      |
| BE-Course-03 | Public search keyword                  | Draft/archived never returned              |
| BE-Course-04 | Public `getCourseById` draft course    | `NOT_FOUND`                                |
| BE-Course-05 | Instructor create course               | Course draft, owner current instructor     |
| BE-Course-06 | Learner create course                  | `FORBIDDEN`                                |
| BE-Course-07 | Instructor update own course           | Updated allowed fields only                |
| BE-Course-08 | Instructor update other course         | `FORBIDDEN`                                |
| BE-Course-09 | Update service-owned fields attempt    | Ignored/rejected, data unchanged           |
| BE-Course-10 | Publish without section                | `BAD_USER_INPUT`, field `sections`         |
| BE-Course-11 | Archive own course baseline            | Status archived, public detail/list hidden |
| BE-Course-12 | Regression Auth/Profile/Payment mock   | Existing Sprint 0/1 tests still pass       |

---

## 11. Backend Done Checklist

- [x] `Course.model.ts` exists and indexes are defined.
- [x] Course validation blocks invalid payload.
- [x] Resolvers call services, no heavy business logic in resolver.
- [x] Public query never leaks draft/archived courses.
- [x] Owner check is covered by tests.
- [x] Pagination response matches shared `PaginationInfo`.
- [x] Error format keeps `requestId` and GraphQL `extensions.code`.
- [x] Backend `npm run lint`, `npm test`, `npm run build` pass.
