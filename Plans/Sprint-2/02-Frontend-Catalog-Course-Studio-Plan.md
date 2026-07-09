# 02 - Frontend Catalog & Course Studio Plan

> **Muc dich:** Mo ta chi tiet cach code frontend Sprint 2 cho public catalog, course detail va instructor course core, dam bao dung route/screen BA.

---

## 1. Frontend Output Can Co

| Output                        | Mo ta                                                                               |
| ----------------------------- | ----------------------------------------------------------------------------------- |
| Public catalog                | `/courses` hien course `published`, search/filter/pagination                        |
| Course detail                 | `/courses/:courseId` hien thong tin course, instructor, outline baseline, CTA state |
| Instructor dashboard baseline | `/instructor` hien KPI/list ngan tu `getMyCourses` neu co                           |
| Instructor my courses         | `/instructor/courses` hien course cua instructor, status tabs                       |
| Create course                 | `/instructor/courses/new` form tao draft                                            |
| Edit course                   | `/instructor/courses/:courseId/edit` form sua course                                |
| Publish checklist             | UI hien thieu section/lesson khi `publishCourse` bi chan                            |
| GraphQL docs                  | Course fragments, queries, mutations, error mapping                                 |
| Component tests               | Catalog/detail/form/guard/loading/empty/error states                                |

---

## 2. BA Route & Screen Mapping

| Screen                       | Route                                   | API                                    | Sprint 2 scope                                   |
| ---------------------------- | --------------------------------------- | -------------------------------------- | ------------------------------------------------ |
| `SCR-CMN-01 Home`            | `/`                                     | `getPublishedCourses`                  | Co the hien featured/latest courses              |
| `SCR-CMN-02 Search`          | `/courses`                              | `searchCourses`, `getPublishedCourses` | Full Sprint 2 public catalog                     |
| `SCR-CMN-03 Course Detail`   | `/courses/:courseId`                    | `getCourseById`                        | Detail + CTA state; no enroll execution          |
| `SCR-INS-01 Dashboard`       | `/instructor`                           | `getMyCourses` summary                 | Baseline dashboard/card                          |
| `SCR-INS-02 My Courses`      | `/instructor/courses`                   | `getMyCourses`                         | Full Sprint 2                                    |
| `SCR-INS-03 Create Course`   | `/instructor/courses/new`               | `createCourse`                         | Full Sprint 2                                    |
| `SCR-INS-04 Edit Course`     | `/instructor/courses/:courseId/edit`    | `getCourseById`, `updateCourse`        | Full Sprint 2                                    |
| `SCR-INS-05 Content Manager` | `/instructor/courses/:courseId/content` | `publishCourse`                        | Checklist/placeholder only, full editor Sprint 3 |

---

## 3. Proposed Frontend File Structure

```text
Frontend/src/
├── graphql/
│   ├── fragments/
│   │   └── course.ts
│   ├── queries/
│   │   └── courses.ts
│   └── mutations/
│       └── courses.ts
├── features/
│   ├── catalog/
│   │   ├── components/
│   │   │   ├── CourseCard.tsx
│   │   │   ├── CourseFilterBar.tsx
│   │   │   ├── CourseGrid.tsx
│   │   │   ├── CourseHero.tsx
│   │   │   └── CourseOutlinePreview.tsx
│   │   ├── course.types.ts
│   │   └── courseFilters.ts
│   └── instructor/
│       ├── components/
│       │   ├── CourseForm.tsx
│       │   ├── InstructorCourseTable.tsx
│       │   ├── PublishChecklist.tsx
│       │   └── StatusTabs.tsx
│       └── instructorCourse.types.ts
└── routes/
    ├── CoursesPage.tsx
    ├── CourseDetailPage.tsx
    ├── InstructorDashboardPage.tsx
    ├── InstructorCoursesPage.tsx
    ├── InstructorCourseCreatePage.tsx
    ├── InstructorCourseEditPage.tsx
    └── InstructorCourseContentPage.tsx
```

Neu repo hien tai dang co route file phang trong `src/routes`, van co the giu file route o do va dat UI reusable trong `features/catalog`/`features/instructor`.

---

## 4. GraphQL Client Contract

### 4.1 Fragment

```ts
export const COURSE_CARD_FRAGMENT = gql`
  fragment CourseCardFields on Course {
    _id
    title
    description
    thumbnail_url
    price
    level
    category
    tags
    total_lessons
    total_duration_min
    enrollment_count
    instructor {
      _id
      full_name
      avatar_url
    }
  }
`;
```

### 4.2 Queries

| Query                   | Used by                         | Notes                                                 |
| ----------------------- | ------------------------------- | ----------------------------------------------------- |
| `GET_PUBLISHED_COURSES` | Home, `/courses`                | Filter + pagination                                   |
| `SEARCH_COURSES`        | `/courses`                      | Can be same query if backend supports `filter.search` |
| `GET_COURSE_DETAIL`     | `/courses/:courseId`, edit page | Public published; owner draft/archived                |
| `GET_MY_COURSES`        | Instructor dashboard/list       | Status filter + pagination                            |

### 4.3 Mutations

| Mutation         | Used by                 | Notes                                                      |
| ---------------- | ----------------------- | ---------------------------------------------------------- |
| `CREATE_COURSE`  | Create course page      | Redirect to edit/content after success                     |
| `UPDATE_COURSE`  | Edit course page        | Keep dirty state and success toast                         |
| `PUBLISH_COURSE` | Content/checklist page  | Sprint 2 mostly shows blocked checklist if missing content |
| `ARCHIVE_COURSE` | My courses quick action | Optional baseline; destructive action needs confirm        |

---

## 5. Public Catalog UX

### 5.1 `/courses`

Required states:

| State         | UI requirement                                |
| ------------- | --------------------------------------------- |
| Loading       | Skeleton/course card placeholders             |
| Success       | Responsive grid/list, course count/pagination |
| Empty catalog | Message + clear filters CTA                   |
| Empty search  | Show keyword, clear search/filter CTA         |
| Error         | ErrorState with retry                         |
| Mobile        | Filters collapse/stack; cards remain readable |

Controls:

- Search input with debounce 300-500ms.
- Category select/menu.
- Level segmented/select.
- Price type segmented: All, Free, Paid.
- Pagination controls with disabled first/last states.
- Course card click opens `/courses/:courseId`.

### 5.2 Course Card

Card must show:

- Thumbnail or neutral fallback.
- Title.
- Instructor name.
- Level/category badges.
- Price: `Free` if `0`, otherwise formatted currency.
- Total lessons/duration if available.
- Short description clamp.

Card must not show:

- Draft/archived status in public catalog.
- Internal IDs except route path.
- Raw error/debug info.

---

## 6. Course Detail UX

Required sections:

| Section               | Content                                                                                                                            |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Hero                  | Title, thumbnail, instructor, level/category, tags                                                                                 |
| Summary               | Description, total lessons, duration, enrollment count                                                                             |
| Outline baseline      | Sections/lessons if API returns; otherwise "No preview content yet"                                                                |
| CTA                   | Free course: enroll CTA disabled/out of Sprint 2 or future label; Paid course: price + mock checkout note disabled/out of Sprint 2 |
| Instructor owner hint | If owner views own draft, show edit/content actions                                                                                |

CTA rule Sprint 2:

- Frontend can display `Enroll`/`Checkout` visual state, but should not claim enrollment is implemented unless backend Sprint 4 API is wired.
- Existing mock payment demo can remain accessible for regression, not treated as complete course enrollment in Sprint 2.

---

## 7. Instructor Course UX

### 7.1 `/instructor/courses`

Required:

- Status tabs: All, Draft, Published, Archived.
- Course table/cards with title, status, price, updated date, lessons/duration, actions.
- Empty state:
  - No courses: CTA create course.
  - Filter empty: CTA clear filter.
- Actions:
  - Edit.
  - Content/checklist.
  - Archive optional with confirm.

### 7.2 Course Form

Fields:

| Field         | UI control                        | Validation             |
| ------------- | --------------------------------- | ---------------------- |
| Title         | Text input                        | Required, 10-200 chars |
| Description   | Textarea                          | Required, min 20 chars |
| Level         | Select/segmented                  | Required enum          |
| Category      | Select                            | Required enum          |
| Price         | Number input                      | Required, `>= 0`       |
| Tags          | Chip input or comma text baseline | Max recommended 10     |
| Thumbnail URL | URL input                         | Optional valid URL     |
| Free preview  | Toggle                            | Optional update only   |

Form behavior:

- Disable submit while saving.
- Show field errors from client validation and backend `BAD_USER_INPUT`.
- Show success state after save.
- Keep user on form or redirect according to page:
  - Create success: redirect to edit/content.
  - Edit success: stay and show saved state.

### 7.3 Publish Checklist

Sprint 2 checklist should display:

| Item                     | Source                                               |
| ------------------------ | ---------------------------------------------------- |
| Course info complete     | Local/API course fields                              |
| At least 1 section       | Backend `publishCourse` field error `sections`       |
| Every section has lesson | Backend `publishCourse` field error `lessons`        |
| Thumbnail recommended    | UI warning only, not hard block unless BA later says |

If user clicks publish and backend returns `BAD_USER_INPUT`, map to checklist instead of generic error.

---

## 8. Route Guard Rules

| Route                                   | Guard                                                                 |
| --------------------------------------- | --------------------------------------------------------------------- |
| `/courses`                              | Public/optional auth                                                  |
| `/courses/:courseId`                    | Public/optional auth                                                  |
| `/instructor`                           | `authRequired` + `roleRequired(["instructor"])`                       |
| `/instructor/courses`                   | `authRequired` + `roleRequired(["instructor"])`                       |
| `/instructor/courses/new`               | `authRequired` + `roleRequired(["instructor"])`                       |
| `/instructor/courses/:courseId/edit`    | `authRequired` + `roleRequired(["instructor"])`; owner checked by API |
| `/instructor/courses/:courseId/content` | `authRequired` + `roleRequired(["instructor"])`; owner checked by API |

Frontend khong duoc chi dua vao UI hidden action de bao mat. Backend RBAC la bat buoc.

---

## 9. Error Mapping

| Backend error     | UI behavior                                        |
| ----------------- | -------------------------------------------------- |
| `UNAUTHENTICATED` | Redirect `/login?next=<current>`                   |
| `FORBIDDEN`       | Show forbidden state, no retry spam                |
| `NOT_FOUND`       | Show NotFound page/detail not available            |
| `BAD_USER_INPUT`  | Map field errors or publish checklist              |
| `CONFLICT`        | Show domain message, keep data unchanged           |
| Network error     | Retry button and keep previous filters if possible |

---

## 10. Frontend Test Plan

| Test ID      | Case                            | Expected                                |
| ------------ | ------------------------------- | --------------------------------------- |
| FE-Course-01 | Catalog loading/success         | Course cards render                     |
| FE-Course-02 | Empty catalog/filter            | Empty state + clear CTA                 |
| FE-Course-03 | Search/filter changes variables | GraphQL called with correct filter      |
| FE-Course-04 | Course detail success           | Hero/meta/CTA render                    |
| FE-Course-05 | Course detail not found         | NotFound/ErrorState render              |
| FE-Course-06 | Instructor route learner access | Forbidden/redirect behavior             |
| FE-Course-07 | Create form validation          | Invalid title/description/price blocked |
| FE-Course-08 | Create course success           | Mutation called, redirect/edit state    |
| FE-Course-09 | Edit course backend field error | Field error displayed                   |
| FE-Course-10 | Publish blocked missing section | Checklist marks missing section/lesson  |

---

## 11. Frontend Done Checklist

- [x] Routes added and guarded correctly.
- [x] Course GraphQL documents match backend schema.
- [x] Catalog supports loading/empty/error/success.
- [x] Filters preserve state through query params or component state.
- [x] Course detail handles public and owner draft view.
- [x] Instructor can create/edit draft course.
- [x] Publish blocked state is understandable.
- [x] UI does not claim payment/enrollment is complete in Sprint 2.
- [x] Frontend `npm run lint`, `npm test`, `npm run build` pass.

---

## 12. Implementation Evidence

| Evidence                        | Result                                                                 |
| ------------------------------- | ---------------------------------------------------------------------- |
| Catalog filter UX               | Search debounce 400ms, URL-backed filters, clear action, empty state   |
| Course form validation          | Tags are limited to 10 items and 30 chars per tag, matching backend BA |
| Backend field error mapping     | Edit form displays `BAD_USER_INPUT` field errors                       |
| Instructor guard                | Learner/guest cannot open instructor-only route                        |
| Frontend automated verification | `npm run lint`, `npm test` 8 files / 27 tests, `npm run build` passed  |
| Remaining frontend hardening    | Route-level lazy loading can be added later to reduce 529KB JS chunk   |
