# Sprint 5 - Messaging, Support Tickets & Notifications

> Muc dich: Hoan thien lop giao tiep va ho tro van hanh sau Sprint 4. Learner co the nhan tin voi Instructor trong course da enroll, user tao support ticket, Admin xu ly ticket lifecycle, va tat ca actor co notification center/read badge.

> Implementation status 2026-06-30: Sprint 5 completed. Backend, frontend, automated QA and live smoke are closed.

---

## 1. Document Map

| File | Muc dich |
| ---- | -------- |
| `00-Sprint-5-Overview.md` | Muc tieu, scope, BA references, Definition of Ready/Done, demo script |
| `01-Backend-Messaging-Support-Notifications-Plan.md` | Ke hoach backend cho MessageService, TicketService, NotificationService va audit side effect toi thieu |
| `02-Frontend-Messaging-Support-Notifications-Plan.md` | Ke hoach frontend cho inbox, notification center, support screens va admin ticket workflow toi thieu |
| `03-Database-GraphQL-API-Plan.md` | Database schema/index, GraphQL contract, resolver map, Apollo test examples |
| `04-QA-DevOps-Execution-Checklist.md` | Test matrix, security/authorization checklist, smoke script, CI/build gates |
| `05-Sprint-5-Task-Board.md` | Task board chi tiet co ID, priority, dependency va acceptance criteria |
| `06-Sprint-5-Manual-Smoke-Guide.md` | Huong dan test tay Apollo/UI cho messaging, ticket va notification |
| `Sprint Report.md` | Mau closeout Sprint 5 voi evidence, deferred item va handoff Sprint 6 |

---

## 2. How To Use

1. Doc `00-Sprint-5-Overview.md` de chot ranh gioi scope.
2. Code backend theo `01` va API contract trong `03`.
3. Code frontend theo `02` sau khi schema backend on dinh.
4. QA theo `04`, update task board `05` khi co evidence.
5. Chay smoke theo `06`, cap nhat `Sprint Report.md` va handoff Sprint 6.

---

## 3. Sprint 5 North Star

Cuoi Sprint 5, cac flow sau phai chay duoc:

1. Learner da enroll course nhan tin cho Instructor cua course do.
2. Instructor xem inbox theo course va tra loi learner.
3. Tin nhan moi tao notification cho receiver.
4. Receiver mark read message va unread badge giam dung.
5. Learner/Instructor/Admin tao support ticket.
6. User xem danh sach ticket cua minh.
7. Admin xem ticket queue, assign ticket cho admin, resolve va close dung state.
8. Ticket update tao notification cho ticket owner.
9. User xem notification center, mark one/all read, unread badge ve 0.

---

## 4. Hard Boundary

Sprint 5 **khong** lam:

| Out of scope | Ly do |
| ------------ | ----- |
| Realtime WebSocket/GraphQL subscription | BA roadmap ghi realtime messaging la P2; Sprint 5 dung polling/refetch |
| Report message/moderation queue | BA de P1/Future, can report collection va abuse limit |
| Admin users/courses/audit dashboard day du | Roadmap Sprint 6; Sprint 5 chi can admin ticket workflow toi thieu |
| Support staff role rieng | BA MVP chi co `admin`; support staff la future RBAC |
| File attachment trong message/ticket | Upload hardening nam o Sprint 7 |
| Email/push notification | MVP chi in-app notification |
| User xoa notification | BA quy dinh system purge theo retention |
| Ticket comment thread rieng | BA current contract chua co API comment, Sprint 5 xu ly ticket detail/status |

---

## 5. Source Documents

| Nhom | Tai lieu |
| ---- | -------- |
| Sprint handoff | `../Sprint-4/Sprint Report.md`, `../Sprint-4/README.md` |
| Roadmap | `../../BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| Business rules | `../../BA-Documents/01-requirements/Business-Rules.md` |
| Functional requirements | `../../BA-Documents/01-requirements/Functional-Requirements.md` |
| User flow | `../../BA-Documents/03-user-flows/User-Flow.md`, `User-Journey.md` |
| API contract | `../../BA-Documents/04-api-system/API-Contract-GraphQL.md`, `API-Examples.md` |
| Database/model | `../../BA-Documents/02-data-model/Collection-Schema-Design.md`, `Database-Indexes-And-Queries.md`, `../../BA-Documents/08-backend-implementation/Mongoose-Model-Spec.md` |
| Backend contract | `../../BA-Documents/08-backend-implementation/Resolver-Service-Contract.md`, `Validation-Spec.md` |
| UI/routes | `../../BA-Documents/05-ui-ux/Screen-List.md`, `Wireframe-Notes.md`, `../../BA-Documents/09-frontend-implementation/Route-Map.md`, `Screen-Implementation-Spec.md` |
| QA | `../../BA-Documents/06-testing/Test-Cases.md`, `../../BA-Documents/08-backend-implementation/Backend-Test-Plan.md`, `../../BA-Documents/09-frontend-implementation/Frontend-Test-Plan.md` |
