# Sprint 2 - Course Catalog & Course Core

> **Muc dich:** Chuyen pham vi `M2 - Course/Catalog/Authoring baseline` tu BA, Sprint 0 foundation va Sprint 1 Auth/Profile thanh ke hoach code ro rang cho backend, frontend, database/API, QA va DevOps.

---

## 1. Bo Tai Lieu Trong Sprint 2

| File                                          | Dung de lam gi                                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `00-Sprint-2-Overview.md`                     | Chot muc tieu, pham vi, BA references, Definition of Ready/Done va demo cuoi sprint                                     |
| `01-Backend-Course-Catalog-Authoring-Plan.md` | Ke hoach code backend: Course model, CourseService, catalog queries, instructor course draft/edit, RBAC va test         |
| `02-Frontend-Catalog-Course-Studio-Plan.md`   | Ke hoach code frontend: public catalog, course detail, instructor course list/create/edit va publish checklist baseline |
| `03-Database-GraphQL-API-Plan.md`             | Contract database, GraphQL operations, validation, error code va traceability cho Course domain                         |
| `04-QA-DevOps-Execution-Checklist.md`         | Checklist test, security, env, CI va manual smoke cho Sprint 2                                                          |
| `05-Sprint-2-Task-Board.md`                   | Task board chi tiet co ID, priority, dependency va acceptance criteria                                                  |
| `Sprint Report.md`                            | Mau bao cao sprint de ghi phan da lam/chua lam/ly do/bien phap khi ket thuc Sprint 2                                    |

---

## 2. Pham Vi Chinh

Sprint 2 tap trung vao mot lat cat Course dau tien co the demo:

1. Guest xem danh sach course `published`, search/filter/pagination va vao course detail.
2. Instructor xem danh sach course cua minh, tao course draft, sua thong tin course.
3. Backend co Course model/service/resolver dung BA, RBAC dung role `instructor`, public chi doc course `published`.
4. Publish course chua di sau vao lesson editor, nhung phai co guard/checklist theo BA: neu course thieu section/lesson thi tra loi loi nghiep vu ro rang.

Khong dua full section/lesson editor, enrollment/progress, payment checkout flow that, messaging, ticket, admin course moderation vao Sprint 2.

---

## 3. Tai Lieu BA Bat Buoc Doc Truoc Khi Code

| Nhom                 | Tai lieu                                                                      |
| -------------------- | ----------------------------------------------------------------------------- |
| Requirement Course   | `../../BA-Documents/01-requirements/Functional-Requirements.md`               |
| User flow            | `../../BA-Documents/03-user-flows/User-Flow.md`                               |
| API contract         | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`                    |
| Data indexes         | `../../BA-Documents/02-data-model/Database-Indexes-And-Queries.md`            |
| Backend model        | `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md`         |
| Backend service      | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`   |
| Authorization        | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md`        |
| Validation           | `../../BA-Documents/08-backend-implementation/Validation-Spec.md`             |
| Frontend routes      | `../../BA-Documents/09-frontend-implementation/Route-Map.md`                  |
| Frontend screens     | `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| GraphQL client       | `../../BA-Documents/09-frontend-implementation/GraphQL-Client-Spec.md`        |
| Test cases           | `../../BA-Documents/06-testing/Test-Cases.md`                                 |
| Production readiness | `../../BA-Documents/07-production-readiness/Production-Evidence-Checklist.md` |

---

## 4. Cach Dung Sprint 2 De Code

De xuat thu tu lam:

1. Doc `00-Sprint-2-Overview.md` de hieu ranh gioi sprint.
2. Backend code theo `01-Backend-Course-Catalog-Authoring-Plan.md`.
3. Database/API chot theo `03-Database-GraphQL-API-Plan.md` truoc khi frontend goi API that.
4. Frontend code song song theo `02-Frontend-Catalog-Course-Studio-Plan.md`, co the dung mock data ngan han neu backend chua xong.
5. QA dung `04-QA-DevOps-Execution-Checklist.md` de tao test va smoke script.
6. Theo doi tien do bang `05-Sprint-2-Task-Board.md`.
7. Cuoi sprint dien `Sprint Report.md` voi evidence test/build/smoke.

---

## 5. Quy Tac Khong Lam Lech BA

| Chu de            | Quy tac                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------- |
| Public catalog    | Chi hien course `published`; course `draft/archived` khong lo ra public API/UI              |
| Instructor course | Instructor chi xem/sua course minh so huu; learner khong duoc tao/sua course                |
| Publish rule      | Khong cho publish neu chua co section hoac co section rong lesson                           |
| Payment           | Course detail co the hien paid CTA, nhung enrollment/payment execution nam o Sprint 4       |
| Lesson editor     | Section/lesson CRUD day du va lesson editor nam o Sprint 3                                  |
| Admin moderation  | Admin archive/course management UI khong nam trong Sprint 2                                 |
| Data integrity    | `status`, `total_lessons`, `total_duration_min`, `enrollment_count` la service-owned fields |
| Search            | Dung text index cua `courses`, khong tao text index tran lan                                |
