# Sprint 3 - Content Authoring & Publish Success

> **Muc dich:** Tap trung toan bo Sprint 3 vao content tree cho course: section CRUD/reorder, lesson CRUD/editor, validate noi dung theo type, va bien `publishCourse` tu blocked checklist thanh publish success khi course du dieu kien.

---

## 1. Document Map

| File                                        | Muc dich                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `00-Sprint-3-Overview.md`                   | Muc tieu, scope, input tu Sprint 0/1/2, Definition of Ready/Done, demo script               |
| `01-Backend-Section-Lesson-Content-Plan.md` | Ke hoach backend cho SectionService, LessonService, publish success, RBAC, validation       |
| `02-Frontend-Course-Studio-Content-Plan.md` | Ke hoach frontend cho Content Manager, section accordion, lesson editors, publish checklist |
| `03-Database-GraphQL-API-Plan.md`           | Database schema/index, GraphQL contract, resolver map, API examples                         |
| `04-QA-DevOps-Execution-Checklist.md`       | Test matrix, security checklist, smoke script, CI/build gates                               |
| `05-Sprint-3-Task-Board.md`                 | Task board chi tiet co the dua vao Jira/GitHub Projects/Notion                              |
| `Sprint Report.md`                          | Bao cao closeout Sprint 3 sau khi code/test xong                                            |
| `Sprint-4-Handoff.md`                       | Dau vao va rui ro can ban giao de bat dau Sprint 4 learner/payment/progress                 |

---

## 2. How To Use

1. Doc `00-Sprint-3-Overview.md` de chot scope.
2. Code backend theo `01` va API contract trong `03`.
3. Code frontend theo `02` sau khi schema backend on dinh.
4. QA theo `04`, update task board `05` khi co evidence.
5. Cuoi sprint dien `Sprint Report.md`.

---

## 3. Sprint 3 North Star

Cuoi Sprint 3, instructor phai tao duoc mot course co noi dung that:

1. Tao section.
2. Tao video lesson, flashcard lesson, article lesson.
3. Reorder section/lesson.
4. Sua/xoa section/lesson an toan.
5. Bam publish va course chuyen sang `published` khi moi section co it nhat 1 lesson.
6. Public course detail hien outline section/lesson thay vi placeholder.
