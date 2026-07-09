# Sprint 7 - Upload, Security Hardening & Observability

> Muc dich: dua he thong tu trang thai MVP feature-complete sang production-hardening baseline. Sprint 7 tap trung vao Cloudinary upload an toan, GraphQL/rate-limit/CSRF hardening, logging/metrics/runbook va evidence de chuan bi Sprint 8 UAT + release readiness.

> Closeout status 2026-07-01: Sprint 7 implementation, automated QA, database/API verification, DevOps dry-runs and live backend/frontend smoke passed. Stakeholder UAT and production hardening move to Sprint 8 release readiness.

---

## 1. Document Map

| File | Muc dich |
| ---- | -------- |
| `00-Sprint-7-Overview.md` | Muc tieu, scope, BA references, risk, Definition of Ready/Done, demo script |
| `01-Backend-Upload-Security-Observability-Plan.md` | Ke hoach backend cho upload REST API, upload metadata, security middleware, jobs va observability |
| `02-Frontend-Upload-UX-Security-Plan.md` | Ke hoach frontend cho avatar/course/video upload UX, progress, error state, CSRF header va route smoke |
| `03-Database-GraphQL-REST-API-Plan.md` | Database schema, REST upload contract, GraphQL impact, rate limit/depth/cost contract, error codes |
| `04-QA-DevOps-Execution-Checklist.md` | Test matrix, security gates, CI/local commands, smoke, evidence va release gate |
| `05-Sprint-7-Task-Board.md` | Task board chi tiet co ID, priority, dependency va acceptance criteria |
| `06-Sprint-7-Manual-Smoke-Guide.md` | Huong dan test tay upload/security/observability tren local/dev |
| `07-Sprint-7-Closeout-Evidence.md` | Evidence closeout da chay: gates, dry-run jobs, Atlas indexes, health/ready/metrics smoke |
| `Sprint Report.md` | Mau closeout Sprint 7 voi evidence, deferred items va handoff Sprint 8 |

---

## 2. How To Use

1. Doc `00-Sprint-7-Overview.md` de chot ranh gioi Sprint 7.
2. Code backend theo `01` va contract trong `03`.
3. Code frontend theo `02` sau khi upload REST contract on dinh.
4. QA theo `04`, cap nhat task board `05` theo tung evidence.
5. Chay smoke theo `06`, ghi evidence vao `07` va cap nhat `Sprint Report.md`.
6. Chi chuyen sang Sprint 8 khi automated QA pass, live smoke can thiet pass va deferred risk duoc ghi ro.

---

## 3. Sprint 7 North Star

Cuoi Sprint 7, he thong phai co production-hardening baseline:

1. User upload avatar that, khong nhap Avatar URL thu cong la duong chinh.
2. Instructor upload thumbnail course va video/thumbnail lesson qua upload UI co progress.
3. Backend chi chap nhan file dung type/size/magic bytes; file sai bi reject an toan.
4. File luu bang storage key random, khong dung ten file nguoi dung lam key.
5. Upload metadata duoc ghi vao `upload_assets`, co trang thai va link target.
6. Orphan upload cleanup job/script co dry-run va test.
7. GraphQL co depth/complexity/pagination limit theo env.
8. Rate limit baseline hoat dong cho public/auth/upload/admin-sensitive routes.
9. CSRF protection duoc enforce khi dung cookie auth va co test negative.
10. Logs co requestId, operationName/route, status, duration, userId safe; khong log secret/token.
11. Health/ready/metrics baseline san sang cho Sprint 8 UAT/deployment.

---

## 4. Decisions Locked By Owner / Tech Lead

| Decision | Chot |
| -------- | ---- |
| Upload provider | Cloudinary la provider chinh cho Sprint 7 |
| Upload route | Frontend upload file len backend REST; backend validate roi moi upload sang Cloudinary |
| Secret safety | Frontend khong giu Cloudinary API secret, khong upload unsigned truc tiep |
| Local fallback | Local provider chi dung cho test/offline fallback khi Cloudinary env khong co |
| CSRF | Enforce voi cookie-auth mutation/upload khi `CSRF_ENABLED=true`; bearer token khong can CSRF |
| Apollo Sandbox | Tiep tuc dung bearer token de test manual, tranh bi CSRF chan |
| File limits | Avatar 2MB, image thumbnail 5MB, video 500MB |
| Manual URL fallback | Giu fallback URL trong Sprint 7 de khong break luong cu |

---

## 5. Hard Boundary

Sprint 7 **khong** lam:

| Out of scope | Ly do |
| ------------ | ----- |
| Payment provider that | Payment that la P2, BA da chot mock payment cho MVP |
| Realtime messaging | P2; polling/current inbox du cho MVP |
| Advanced analytics/BI | Sprint 8 tap trung UAT/release, analytics nang cao la future |
| Full cloud IaC production | Sprint 7 tao readiness hooks/evidence; Sprint 8 co the lap deployment package |
| Malware scan provider paid | Ghi adapter/quarantine hook; can chot security vendor/policy rieng |
| Support Staff/Moderator role rieng | BA MVP hien chi co admin/instructor/learner |
| Audit export CSV/PDF | Nice-to-have sau khi security baseline on dinh |

---

## 6. Source Documents

| Nhom | Tai lieu |
| ---- | -------- |
| Sprint handoff | `../Sprint-6/Sprint Report.md`, `../Sprint-6/README.md` |
| Roadmap | `../../BA-Documents/10-delivery-planning/Implementation-Roadmap.md` |
| Security | `../../BA-Documents/07-production-readiness/Security-Requirements.md`, `../../BA-Documents/11-deployment-cloud-architecture/Security-Backup-Architecture.md` |
| Deployment | `../../BA-Documents/11-deployment-cloud-architecture/Deployment-Cloud-Architecture.md`, `../../BA-Documents/11-deployment-cloud-architecture/Deployment-Environments.md` |
| Database | `../../BA-Documents/11-deployment-cloud-architecture/Database-Deployment.md`, `../../BA-Documents/02-data-model/Database-Indexes-And-Queries.md` |
| Observability | `../../BA-Documents/11-deployment-cloud-architecture/Monitoring-Logging-Runbook.md` |
| Production evidence | `../../BA-Documents/07-production-readiness/Production-Evidence-Checklist.md`, `../../BA-Documents/07-production-readiness/Release-Deployment-Requirements.md` |
| Backend | `../../BA-Documents/08-backend-implementation/Backend-Test-Plan.md`, `../../BA-Documents/08-backend-implementation/Authorization-Matrix.md` |
| Frontend | `../../BA-Documents/09-frontend-implementation/Frontend-Test-Plan.md`, `../../BA-Documents/09-frontend-implementation/Screen-Implementation-Spec.md` |
