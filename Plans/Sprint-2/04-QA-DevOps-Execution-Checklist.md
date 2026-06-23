# 04 - Sprint 2 QA, DevOps & Execution Checklist

> **Muc dich:** Tao checklist thuc thi Sprint 2 de dam bao Course domain khong chi code xong ma con test, build, smoke va ghi evidence ro rang.

---

## 1. QA Strategy

Sprint 2 QA tap trung vao 4 rui ro lon:

| Rui ro                               | Cach test                               |
| ------------------------------------ | --------------------------------------- |
| Public catalog lo draft/archived     | Integration tests + manual smoke public |
| Instructor sua course cua nguoi khac | RBAC negative tests Instructor A/B      |
| Search/filter/pagination sai         | Fixture nhieu course, assert result     |
| UI publish gay hieu nham             | Component/manual test publish checklist |

---

## 2. Backend Test Checklist

| ID          | Test                                        | Expected                                  |
| ----------- | ------------------------------------------- | ----------------------------------------- |
| QA-BE-02-01 | `getPublishedCourses` without auth          | 200 GraphQL, only published               |
| QA-BE-02-02 | Filter category/level/free/paid             | Result dung filter                        |
| QA-BE-02-03 | Search keyword                              | Result published only, pagination correct |
| QA-BE-02-04 | Public `getCourseById` published            | Return detail                             |
| QA-BE-02-05 | Public `getCourseById` draft/archived       | `NOT_FOUND`                               |
| QA-BE-02-06 | Instructor `getMyCourses`                   | Only own courses                          |
| QA-BE-02-07 | Instructor `createCourse` valid             | Draft created, owner current instructor   |
| QA-BE-02-08 | Learner `createCourse`                      | `FORBIDDEN`                               |
| QA-BE-02-09 | Instructor update own course                | Updated allowed fields                    |
| QA-BE-02-10 | Instructor update another instructor course | `FORBIDDEN`                               |
| QA-BE-02-11 | Publish course missing sections             | `BAD_USER_INPUT`, field `sections`        |
| QA-BE-02-12 | Invalid title/description/price             | `BAD_USER_INPUT`, stable field            |
| QA-BE-02-13 | Archive course baseline                     | Hidden from public listing/detail         |
| QA-BE-02-14 | Regression Sprint 0/1                       | Existing test suite still pass            |

Backend commands:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

---

## 3. Frontend Test Checklist

| ID          | Test                           | Expected                                  |
| ----------- | ------------------------------ | ----------------------------------------- |
| QA-FE-02-01 | Catalog loading                | Skeleton/loading state visible            |
| QA-FE-02-02 | Catalog success                | Cards render published courses            |
| QA-FE-02-03 | Catalog empty                  | Empty state + clear CTA                   |
| QA-FE-02-04 | Filter/search interaction      | Query variables change correctly          |
| QA-FE-02-05 | Course detail success          | Hero/meta/CTA render                      |
| QA-FE-02-06 | Course detail not found        | NotFound/ErrorState                       |
| QA-FE-02-07 | Instructor course list         | Own courses render with status tabs       |
| QA-FE-02-08 | Create form validation         | Invalid data blocked                      |
| QA-FE-02-09 | Create form success            | Mutation called, success redirect/state   |
| QA-FE-02-10 | Edit form backend field error  | Field message displayed                   |
| QA-FE-02-11 | Publish blocked                | Checklist explains missing section/lesson |
| QA-FE-02-12 | Learner/guest instructor route | Redirect/forbidden according to guard     |

Frontend commands:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

---

## 4. Manual Smoke Script

### 4.1 Public

1. Start backend and frontend.
2. Open `/courses` in anonymous browser.
3. Confirm only published courses are visible.
4. Search a keyword that matches one published course.
5. Filter by category/level/free/paid.
6. Open a course detail.
7. Confirm title, instructor, price, metadata, CTA and outline baseline render.
8. Try opening known draft course ID from URL; expect not found.

### 4.2 Instructor

1. Login as instructor A.
2. Open `/instructor/courses`.
3. Create a new draft course.
4. Edit title, description, price, tags and thumbnail URL.
5. Try publish while no section/lesson exists.
6. Confirm publish checklist explains missing section/lesson.
7. Try direct URL/API for instructor B course; expect forbidden.

### 4.3 Regression

1. Register/login/logout still works.
2. Profile page still works.
3. Health/ready/serverInfo still works.
4. Mock payment demo remains available but is not treated as complete course enrollment.

---

## 5. Security Checklist

| Check                                | Expected                                                             |
| ------------------------------------ | -------------------------------------------------------------------- |
| Guest create/update course           | Blocked                                                              |
| Learner create/update course         | Blocked                                                              |
| Instructor update other owner course | Blocked                                                              |
| Public draft detail                  | `NOT_FOUND`, not data leak                                           |
| Archived course public listing       | Hidden                                                               |
| Client sends service-owned fields    | Ignored/rejected                                                     |
| Logs                                 | No token/password/cookie secret                                      |
| Error response                       | Has requestId/code, no stack trace in production mode                |
| GraphQL introspection                | Dev allowed, production follows env policy                           |
| Rate limit/depth limit               | Not required Sprint 2, but no regression of existing security config |

---

## 6. DevOps Checklist

| ID        | Task                     | Acceptance                                                        |
| --------- | ------------------------ | ----------------------------------------------------------------- |
| OPS-02-01 | Env review               | No new required secret for Course core                            |
| OPS-02-02 | Mongo index verification | Course indexes created by model/init                              |
| OPS-02-03 | CI backend               | Lint/test/build pass                                              |
| OPS-02-04 | CI frontend              | Lint/test/build pass                                              |
| OPS-02-05 | Seed/test fixture docs   | Fixture users/courses documented for QA                           |
| OPS-02-06 | Log review               | Course operations log requestId/error code without sensitive data |
| OPS-02-07 | Sprint report            | Evidence, deferred items, risks recorded                          |

---

## 7. Done Evidence

Cuoi Sprint 2, `Sprint Report.md` phai ghi:

- Backend commands da chay va ket qua.
- Frontend commands da chay va ket qua.
- Manual smoke pass/fail.
- Danh sach API operations da test trong Apollo Sandbox.
- Danh sach screen da test tren browser.
- Deferred items sang Sprint 3/4 va ly do.
- Bug/risk con lai.

---

## 8. Deferred By Design

Nhung phan sau neu chua lam trong Sprint 2 thi khong tinh la fail, mien la da ghi ro trong Sprint Report:

| Item                       | Ly do                                       |
| -------------------------- | ------------------------------------------- |
| Full section CRUD/reorder  | Thuoc Sprint 3 content tree                 |
| Full lesson editor         | Thuoc Sprint 3                              |
| Publish success path       | Can section/lesson CRUD Sprint 3            |
| Upload thumbnail file that | Thuoc Upload/Media scope, co the Sprint 3/4 |
| Enroll/payment/progress    | Thuoc Sprint 4                              |
| Admin course moderation UI | Thuoc Admin/Audit sprint sau                |
