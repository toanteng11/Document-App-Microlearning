# Sprint 8 Overview - UAT, Performance & Production Release Readiness

---

## 1. Sprint Goal

Sprint 8 không tập trung thêm module nghiệp vụ lớn. Mục tiêu là biến hệ thống sau Sprint 7 thành một release candidate có thể kiểm thử UAT, đánh giá Go/No-Go và chuẩn bị deploy production/staging một cách có bằng chứng.

| Goal | Mô tả |
| ---- | ----- |
| UAT readiness | Chuẩn hóa UAT theo actor, dữ liệu test, checklist, bug triage và sign-off |
| Release readiness | Có release metadata, config check, schema freeze, smoke scripts, rollback runbook |
| Production evidence | Gom test/build/security/backup/restore/observability evidence vào một pack |
| Performance & UX polish | Xử lý Vite chunk-size warning, kiểm tra responsive, keyboard và error boundary |
| Cloud/ops readiness | Kiểm tra Cloudinary/DB/backup/metrics/logs theo BA deployment docs |

---

## 2. BA References

| Nhóm | Tài liệu |
| ---- | -------- |
| Roadmap | `BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| UAT | `BA-Documents/07-production-readiness/UAT-Acceptance-Criteria.md` |
| Evidence | `BA-Documents/07-production-readiness/Production-Evidence-Checklist.md` |
| Release | `BA-Documents/07-production-readiness/Release-Deployment-Requirements.md` |
| Config | `BA-Documents/07-production-readiness/Environment-Config-Matrix.md` |
| Deployment | `BA-Documents/11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md` |
| Environment | `BA-Documents/11-deployment-cloud-architecture/Deployment-Environments.md` |
| Database | `BA-Documents/11-deployment-cloud-architecture/Database-Deployment.md` |
| Security/backup | `BA-Documents/11-deployment-cloud-architecture/Security-Backup-Architecture.md` |
| Monitoring | `BA-Documents/11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md` |
| Handoff | `Plans/Sprint-7/Sprint Report.md`, `Plans/Sprint-7/07-Sprint-7-Closeout-Evidence.md` |

---

## 3. Scope In

| Area | Sprint 8 scope |
| ---- | -------------- |
| Backend | Release metadata, config readiness check, UAT seed script, smoke script helpers, production env validation tightening |
| Frontend | Route-level lazy loading/manual chunks, global error boundary, critical route loading states, a11y/responsive polish |
| Database/API | GraphQL schema freeze artifact, API examples for UAT, index verification report, backup/restore drill checklist |
| QA/UAT | UAT scenario execution plan for Guest/Learner/Instructor/Admin/Ops, bug triage, sign-off template |
| DevOps | Release checklist, rollback runbook, smoke commands, evidence pack, Cloudinary/Atlas/monitoring hardening checklist |

---

## 4. Scope Out

| Item | Reason | Handling |
| ---- | ------ | -------- |
| New business feature | Sprint 8 is release readiness | Put into future backlog |
| Real payment provider | BA MVP defines mock payment | Future P2 |
| Full production IaC | Needs provider decision and credentials | Create deployment checklist; IaC can be Sprint 9/deployment |
| Paid malware scanner | Vendor/policy not selected | Record risk and future hook |
| Full OpenTelemetry rollout | Platform dependent | Keep structured logs/metrics baseline; plan provider integration |

---

## 5. Definition Of Ready

Sprint 8 task can start when:

- Sprint 7 gates remain pass.
- `.env.example` has no real secret.
- UAT actor list and test data expectation are clear.
- Backend/Frontend critical routes are known.
- Production evidence templates are ready.
- No new GraphQL breaking change is planned without release note.

---

## 6. Definition Of Done

Sprint 8 is Done when:

- Backend lint/test/build pass.
- Frontend lint/test/build pass.
- Route lazy loading/performance task completed or measured with explicit risk.
- UAT data seed and account matrix prepared.
- Critical UAT scenario report has pass/fail/bug triage.
- Backup/restore drill is executed or documented with exact manual steps and owner.
- Health/ready/metrics/release smoke evidence recorded.
- Go/No-Go decision template completed.
- Deferred production risks have owner, target sprint and mitigation.

---

## 7. Execution Order

| Day | Focus | Output |
| --- | ----- | ------ |
| Day 1 | Release baseline | Readiness scripts, release metadata, UAT seed design |
| Day 2 | Frontend performance/a11y | Lazy routes/manual chunks, error boundary, critical route polish |
| Day 3 | Database/API/evidence | Schema artifact, index report, backup/restore plan, API smoke examples |
| Day 4 | UAT execution | Actor scenarios, bug triage, regression, evidence collection |
| Day 5 | Go/No-Go closeout | Release report, rollback checklist, final gates, Sprint Report |

---

## 8. Sprint 8 Demo Script

1. Show release metadata and health/ready/metrics.
2. Run backend/frontend lint/test/build evidence.
3. Run UAT seed or show UAT account matrix.
4. Demo learner flow: register/login, catalog, enroll/free or mock paid, learn lesson, progress.
5. Demo instructor flow: create course, upload thumbnail/video, publish.
6. Demo admin flow: user/course/ticket/audit check.
7. Show production evidence pack and Go/No-Go board.
8. Show rollback/restore plan and remaining risk list.

---

## 9. Key Risks

| Risk | Severity | Mitigation |
| ---- | -------- | ---------- |
| UAT finds critical bug late | High | Run actor scenarios early; triage P0/P1 daily |
| Bundle optimization causes routing regression | Medium | Add route tests and preview smoke |
| Backup/restore depends on cloud provider access | Medium | Record exact manual/provider steps and run available dry-run |
| Cloudinary production hardening incomplete | Medium | Keep dev/staging mode explicit; record production checklist owner |
| Evidence pack becomes paperwork only | Medium | Link every evidence row to command/output/screenshot/path |

