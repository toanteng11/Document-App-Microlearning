# Sprint 6 - Admin Management & Audit

> Muc dich: hoan thien lop quan tri sau Sprint 5. Admin co the xem dashboard KPI, quan ly user, quan ly course, xu ly ticket voi assignee selector tot hon, va xem audit log bat bien cho cac hanh dong quan trong.

> Implementation status 2026-07-01: Sprint 6 closed with automated QA evidence and MongoDB Atlas seed evidence. Live Apollo/UI smoke is deferred to local manual verification with `06-Sprint-6-Manual-Smoke-Guide.md`.

---

## 1. Document Map

| File | Muc dich |
| ---- | -------- |
| `00-Sprint-6-Overview.md` | Muc tieu, scope, BA references, Definition of Ready/Done, demo script |
| `01-Backend-Admin-Audit-Plan.md` | Ke hoach backend cho AdminUserService, AdminCourseService, AuditService persistence va dashboard summary |
| `02-Frontend-Admin-Audit-Plan.md` | Ke hoach frontend cho admin dashboard, users, courses, audit logs va navigation |
| `03-Database-GraphQL-API-Plan.md` | Database schema/index, GraphQL contract, resolver map, Apollo examples |
| `04-QA-DevOps-Execution-Checklist.md` | Test matrix, security checklist, closeout commands, regression gates |
| `05-Sprint-6-Task-Board.md` | Task board chi tiet co ID, priority, dependency va acceptance criteria |
| `06-Sprint-6-Manual-Smoke-Guide.md` | Huong dan test tay Apollo/UI cho admin users, courses, audit va ticket handoff |
| `Sprint Report.md` | Mau closeout Sprint 6 voi evidence, deferred items va handoff Sprint 7 |

---

## 2. How To Use

1. Doc `00-Sprint-6-Overview.md` de chot ranh gioi scope.
2. Code backend theo `01` va API contract trong `03`.
3. Code frontend theo `02` sau khi schema backend on dinh.
4. QA theo `04`, cap nhat task board `05` khi co evidence.
5. Chay smoke theo `06`, cap nhat `Sprint Report.md` va handoff Sprint 7.

---

## 3. Sprint 6 North Star

Cuoi Sprint 6, admin phai lam duoc cac flow sau:

1. Mo `/admin` va xem KPI tong quan ve user, course, ticket va audit gan day.
2. Mo `/admin/users`, tim kiem/filter user theo role/status va phan trang.
3. Mo user detail, doi role hop le, khoa/mo khoa user hop le.
4. He thong chan admin tu khoa chinh minh va chan go role admin cuoi cung.
5. Mo `/admin/courses`, xem tat ca course ke ca draft/archived.
6. Mo course detail, archive course voi ly do bat buoc khi admin thao tac.
7. Mo `/admin/tickets`, chon assignee tu danh sach admin active thay vi chi "assign to me".
8. Mo `/admin/audit-logs`, filter audit theo actor/action/target/date va xem metadata read-only.
9. Cac hanh dong destructive/nhay cam ghi audit log vao MongoDB.

---

## 4. Hard Boundary

Sprint 6 **khong** lam:

| Out of scope | Ly do |
| ------------ | ----- |
| Upload avatar/course media hardening | Sprint 7 production hardening |
| CSRF strict-by-default rollout | Sprint 7 security hardening |
| Realtime admin dashboard | BA MVP khong yeu cau subscription |
| Financial/revenue dashboard that uses real payment gateway | Payment hien tai la mock payment |
| Hard delete user/course | BA uu tien lock/archive de giu evidence |
| Restore archived course | Chua co API trong BA hien tai |
| Support staff role rieng | MVP chi co `admin`; RBAC mo rong la future |
| Message moderation/report queue | Future scope, chi giu `moderation_status` tu Sprint 5 |
| Export CSV/PDF audit | Nice-to-have sau khi audit viewer on dinh |

---

## 5. Source Documents

| Nhom | Tai lieu |
| ---- | -------- |
| Sprint handoff | `../Sprint-5/Sprint Report.md`, `../Sprint-5/README.md` |
| Roadmap | `../../BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| Epic map | `../03-Epic-Backlog-Map.md` |
| Authorization | `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md` |
| Business rules | `../../BA-Documents/01-requirements/Business-Rules.md` |
| Functional requirements | `../../BA-Documents/01-requirements/Functional-Requirements.md` |
| API contract | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`, `../../BA-Documents/08-backend-implementation/GraphQL-Schema-Final.md` |
| Database/model | `../../BA-Documents/02-data-model/Collection-Schema-Design.md`, `../../BA-Documents/02-data-model/Database-Indexes-And-Queries.md`, `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md` |
| Backend contract | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`, `../../BA-Documents/08-backend-implementation/Validation-Spec.md` |
| UI/routes | `../../BA-Documents/05-ui-ux/Screen-List.md`, `../../BA-Documents/09-frontend-implementation/Route-Map.md`, `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
| QA | `../../BA-Documents/06-testing/Test-Cases.md`, `../../BA-Documents/08-backend-implementation/Backend-Test-Plan.md`, `../../BA-Documents/09-frontend-implementation/Frontend-Test-Plan.md` |
