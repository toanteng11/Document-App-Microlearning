# 04 - Sprint 3 QA, DevOps & Execution Checklist

> **Muc dich:** Tao checklist QA/DevOps cho Sprint 3 de dam bao content authoring khong chi code xong ma con co validation, RBAC, reorder safety, publish success va evidence.

---

## 1. QA Strategy

Sprint 3 QA tap trung vao 5 rui ro lon:

| Risk                                         | Cach test                                                 |
| -------------------------------------------- | --------------------------------------------------------- |
| Reorder lam mat/trung section/lesson         | Full-list validation tests, duplicate/missing ID negative |
| Instructor sua content cua course khac       | Instructor A/B RBAC negative                              |
| Invalid content duoc publish                 | Lesson content validation + publish tests                 |
| Delete lam mat progress/content da published | `CONFLICT` delete safety tests                            |
| UI publish gay hieu nham                     | Checklist blocked/success component tests                 |

---

## 2. Backend Test Checklist

| ID          | Test                                  | Expected                           |
| ----------- | ------------------------------------- | ---------------------------------- |
| QA-BE-S3-01 | Create section valid                  | Section created, order auto        |
| QA-BE-S3-02 | Create section invalid title          | `BAD_USER_INPUT field=title`       |
| QA-BE-S3-03 | Learner creates section               | `FORBIDDEN`                        |
| QA-BE-S3-04 | Non-owner updates section             | `FORBIDDEN`                        |
| QA-BE-S3-05 | Reorder sections valid full list      | Orders updated                     |
| QA-BE-S3-06 | Reorder sections missing/duplicate ID | `BAD_USER_INPUT`                   |
| QA-BE-S3-07 | Create video lesson valid             | Lesson created, totals recomputed  |
| QA-BE-S3-08 | Create video missing URL/duration     | `BAD_USER_INPUT`                   |
| QA-BE-S3-09 | Create flashcard <2 cards             | `BAD_USER_INPUT`                   |
| QA-BE-S3-10 | Create article body <100 or unsafe    | `BAD_USER_INPUT`                   |
| QA-BE-S3-11 | Reorder lessons valid full list       | Orders updated                     |
| QA-BE-S3-12 | Reorder lessons foreign/missing ID    | `BAD_USER_INPUT`                   |
| QA-BE-S3-13 | Delete lesson published/progress      | `CONFLICT`                         |
| QA-BE-S3-14 | Publish valid tree                    | Course `published`, totals correct |
| QA-BE-S3-15 | Publish empty section                 | `BAD_USER_INPUT field=lessons`     |
| QA-BE-S3-16 | Public detail outline sorted          | Sections/lessons sorted            |
| QA-BE-S3-17 | Regression Sprint 0/1/2               | Existing tests still pass          |

Backend commands:

```powershell
cd Backend
npm run lint
npm test
npm run build
```

Backend automated evidence on 2026-06-30:

- `npm run build`: PASS.
- `npm run lint`: PASS.
- `npm test`: PASS, 6 test files / 40 tests.

---

## 3. Frontend Test Checklist

| ID          | Test                            | Expected                                  |
| ----------- | ------------------------------- | ----------------------------------------- |
| QA-FE-S3-01 | Content manager loading/success | Section tree renders                      |
| QA-FE-S3-02 | Content manager empty           | Add section CTA                           |
| QA-FE-S3-03 | Create section validation       | Invalid title blocked                     |
| QA-FE-S3-04 | Create section success          | Mutation variables correct                |
| QA-FE-S3-05 | Reorder section controls        | Full sectionIds sent                      |
| QA-FE-S3-06 | Create video lesson valid       | Video content variables correct           |
| QA-FE-S3-07 | Create flashcard invalid        | Error before mutation                     |
| QA-FE-S3-08 | Create article invalid          | Error before mutation                     |
| QA-FE-S3-09 | Edit lesson backend error       | Field error displayed                     |
| QA-FE-S3-10 | Delete lesson conflict          | Conflict message displayed                |
| QA-FE-S3-11 | Publish blocked                 | Checklist explains missing section/lesson |
| QA-FE-S3-12 | Publish success                 | Status published and public detail link   |
| QA-FE-S3-13 | Learner opens content manager   | Redirect/forbidden                        |
| QA-FE-S3-14 | Public detail outline           | Real outline renders                      |

Frontend commands:

```powershell
cd Frontend
npm run lint
npm test
npm run build
```

Frontend automated evidence on 2026-06-30:

- `npm run lint`: PASS.
- `npm test`: PASS, 9 test files / 34 tests.
- `npm run build`: PASS.
- Build note: Vite reports a non-failing chunk-size warning; lazy loading/manual chunks can be handled in a later optimization pass.

---

## 4. Manual Smoke Script

### 4.1 Backend/API Smoke

1. Start backend.
2. Login instructor.
3. Create draft course or use Sprint 2 smoke draft.
4. Create two sections.
5. Create video lesson.
6. Create flashcard lesson.
7. Create article lesson.
8. Reorder sections.
9. Reorder lessons.
10. Publish valid course.
11. Query public `getCourseById` and verify outline.

### 4.2 Frontend Smoke

1. Start backend and frontend.
2. Login instructor.
3. Open `/instructor/courses/:courseId/content`.
4. Create/edit/reorder section.
5. Add each lesson type.
6. Try invalid flashcard/article and verify UI error.
7. Publish course and verify success state.
8. Open `/courses/:courseId` and verify outline.

### 4.3 Regression

1. Auth/Profile still works.
2. Public catalog still shows only published courses.
3. Instructor course create/edit from Sprint 2 still works.
4. Payment demo remains isolated and not used for Sprint 3.

### 4.4 Sprint 3 Closeout Result

| Flow                            | Result   | Evidence                                                    |
| ------------------------------- | -------- | ----------------------------------------------------------- |
| Backend content authoring smoke | PASS     | Backend integration tests cover create/reorder/publish      |
| Frontend content manager smoke  | PASS     | `ContentSprint3.test.tsx` covers content manager operations |
| Public outline smoke            | PASS     | Backend visibility tests + frontend outline regression      |
| Sprint 0/1/2 regression         | PASS     | Backend 6/40 tests, frontend 9/34 tests                     |
| Live browser demo               | Optional | Script retained above for local demo before stakeholder QA  |
| Cloud upload/media security     | N/A      | Deferred by design; Sprint 3 uses URL-based video content   |

---

## 5. Security Checklist

| Check                                   | Expected                                     |
| --------------------------------------- | -------------------------------------------- |
| Guest create section/lesson             | Blocked                                      |
| Learner create section/lesson           | Blocked                                      |
| Instructor A edits Instructor B content | `FORBIDDEN`                                  |
| Public draft section/lesson access      | `NOT_FOUND` or locked metadata only          |
| Reorder with foreign IDs                | `BAD_USER_INPUT`                             |
| Article unsafe content                  | Rejected or sanitized                        |
| Delete published/progress content       | `CONFLICT`                                   |
| Logs                                    | No token/password/raw large content logged   |
| Error response                          | code/requestId, no stack trace in production |

---

## 6. DevOps Checklist

| ID        | Task               | Acceptance                                        |
| --------- | ------------------ | ------------------------------------------------- |
| OPS-S3-01 | Env review         | Done - no new secret required for URL baseline    |
| OPS-S3-02 | Index verification | Done - Section/Lesson indexes asserted in tests   |
| OPS-S3-03 | Backend CI         | Done - lint/test/build pass                       |
| OPS-S3-04 | Frontend CI        | Done - lint/test/build pass                       |
| OPS-S3-05 | Seed fixture       | Sprint 3 seed/test helper available or documented |
| OPS-S3-06 | README update      | How to test content authoring documented          |
| OPS-S3-07 | Sprint report      | Done/deferred/evidence recorded                   |

---

## 7. Done Evidence

Cuoi Sprint 3, `Sprint Report.md` phai ghi:

- Backend commands da chay va ket qua.
- Frontend commands da chay va ket qua.
- Section/Lesson API operations da test.
- Screen/route da test.
- Automated/manual smoke status.
- Deferred upload/media/hardening items.
- Bug/risk con lai.

---

## 8. Deferred By Design

| Item                        | Ly do                           | Target           |
| --------------------------- | ------------------------------- | ---------------- |
| Cloud video upload pipeline | Can upload/media security rieng | Upload/Hardening |
| Learner player/progress     | Thuoc Sprint 4                  | Sprint 4         |
| Enrollment/payment          | Thuoc learner flow              | Sprint 4         |
| Course stats                | Can enrollment/progress data    | Sprint 5+        |
| Admin moderation            | Admin/Audit scope               | Sprint 6+        |

---

## 9. Sprint 3 Closeout Gate

| Gate                            | Status | Notes                                                               |
| ------------------------------- | ------ | ------------------------------------------------------------------- |
| Backend build/lint/test         | PASS   | `npm run build`, `npm run lint`, `npm test` passed on 2026-06-30    |
| Frontend lint/test/build        | PASS   | `npm run lint`, `npm test`, `npm run build` passed on 2026-06-30    |
| Section/Lesson API contract     | PASS   | GraphQL schema, resolvers, validation and RBAC covered by tests     |
| Instructor content authoring UI | PASS   | Content manager, lesson editor, publish checklist covered by tests  |
| Deployment/env impact           | PASS   | No new required env variables; upload secrets deferred              |
| Allowed to prepare Sprint 4     | YES    | Sprint 4 can consume published course tree and free preview lessons |
