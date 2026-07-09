# Sprint 8 - UAT, Performance & Production Release Readiness

> Mục đích: chuyển hệ thống sau Sprint 7 từ trạng thái MVP đã hardened sang release candidate có thể UAT, có evidence pack, có rollback/restore plan và có checklist Go/No-Go rõ ràng.

> Closeout status 2026-07-02: Sprint 8 development execution is closed as a conditional release candidate. Backend/frontend automated gates, UAT seed, release smoke and preview smoke passed. Production Go still requires manual Atlas backup/restore, production secrets and visual UAT sign-off.

---

## 1. Document Map

| File | Mục đích |
| ---- | -------- |
| `00-Sprint-8-Overview.md` | Mục tiêu, scope, BA references, Definition of Ready/Done, execution order |
| `01-Backend-Release-Readiness-Plan.md` | Backend tasks cho release config, UAT seed, release metadata, smoke scripts, security hardening |
| `02-Frontend-UAT-Performance-A11Y-Plan.md` | Frontend tasks cho route lazy loading, accessibility, responsive/UAT polish, error boundary |
| `03-Database-GraphQL-API-Release-Plan.md` | Schema freeze, API release contract, database index/report, backup/restore drill plan |
| `04-QA-DevOps-UAT-Execution-Checklist.md` | QA/UAT/DevOps checklist, commands, gates, evidence, Go/No-Go rule |
| `05-Sprint-8-Task-Board.md` | Task board chi tiết theo ID, priority, dependency, acceptance criteria |
| `06-Sprint-8-UAT-Smoke-Guide.md` | Hướng dẫn chạy UAT theo actor và production-readiness smoke |
| `07-Production-Evidence-Pack.md` | Template evidence pack cho release candidate |
| `08-Go-No-Go-Decision-Template.md` | Template quyết định Go/No-Go và risk acceptance |
| `09-Sprint-8-Closeout-Evidence.md` | Bằng chứng chốt Sprint 8 và các risk còn deferred |
| `Sprint Report.md` | Report closeout Sprint 8 sau khi thực hiện |

---

## 2. North Star

Cuối Sprint 8, dự án phải có:

1. UAT critical path cho Guest/Learner/Instructor/Admin/Ops được chuẩn hóa thành checklist và report.
2. Release candidate evidence pack có test report, security/config check, database/index check, backup/restore drill, smoke result và rollback plan.
3. Frontend build được tối ưu bước đầu bằng route-level lazy loading/manual chunks, giảm cảnh báo bundle lớn.
4. Accessibility/keyboard smoke cho các màn critical.
5. Backend production config check rõ ràng cho staging/production.
6. UAT seed data đủ actor, course, lesson, enrollment, ticket, notification, upload sample.
7. Go/No-Go board đủ owner, evidence, decision và risk acceptance.

---

## 3. How To Use

1. Đọc `00` để hiểu phạm vi Sprint 8.
2. Backend thực hiện theo `01`, đặc biệt release-readiness check và UAT seed.
3. Frontend thực hiện theo `02`, ưu tiên performance/a11y cho route critical.
4. Database/API thực hiện theo `03`, đóng schema freeze và backup/restore drill.
5. QA/DevOps chạy `04` và `06`, ghi bằng chứng vào `07`.
6. Chỉ close Sprint 8 khi `Sprint Report.md` và `08-Go-No-Go-Decision-Template.md` có kết quả rõ.

---

## 4. Hard Boundary

Sprint 8 không mở scope lớn mới:

| Out of scope | Lý do |
| ------------ | ----- |
| Payment provider thật | BA MVP đang dùng mock paid checkout |
| Realtime messaging | P2; polling/current inbox đủ cho MVP |
| Quiz/certificate/review/rating | P1/P2, cần contract riêng |
| Full IaC production | Sprint 8 có thể tạo runbook/checklist, IaC đầy đủ là deployment sprint riêng nếu cần |
| Malware scanner provider thật | Nếu chưa chọn vendor, chỉ ghi risk và hook/quarantine backlog |

---

## 5. Current Stability Baseline

| Area | Command | Result |
| ---- | ------- | ------ |
| Backend | `npm run lint` | Pass |
| Backend | `npm test` | Pass, 11 files / 68 tests |
| Backend | `npm run build` | Pass |
| Frontend | `npm run lint` | Pass |
| Frontend | `npm test` | Pass, 13 files / 59 tests |
| Frontend | `npm run build` | Pass, Vite chunk-size warning remains |

This baseline is the starting point for Sprint 8. Any Sprint 8 code must keep these gates green.
