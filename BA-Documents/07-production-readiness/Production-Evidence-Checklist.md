# Production Evidence Checklist

> **Mục đích:** Xác định bằng chứng cần thu thập trước khi Go/No-Go production để các yêu cầu security, backup, release, observability và UAT có thể kiểm chứng được.
> **Phạm vi:** Microlearning App MVP trên staging/production.
> **Phiên bản:** 1.0 | Ngày tạo: 23/06/2026

---

## 1. Nguyên Tắc Evidence

| Nguyên tắc | Mô tả |
|---|---|
| Evidence phải kiểm chứng được | Có artifact, link, screenshot, log, report hoặc biên bản |
| Evidence phải gắn release | Ghi version, commit SHA, environment, thời điểm kiểm tra |
| Evidence phải có owner | Mỗi gate có người chịu trách nhiệm rõ |
| Evidence không chứa secret | Không đưa password, token, private key, raw PII vào report |
| Evidence phải lưu sau release | Lưu cùng release note hoặc thư mục release evidence |

---

## 2. Release Metadata

| Field | Giá trị |
|---|---|
| Release version | `<version>` |
| Commit SHA | `<commit_sha>` |
| Environment kiểm thử | `staging` |
| Ngày kiểm thử | `<YYYY-MM-DD>` |
| Người tổng hợp evidence | `<name>` |
| Go/No-Go meeting | `<date/time>` |

---

## 3. Evidence Matrix

| Gate | Evidence bắt buộc | Owner | Pass criteria |
|---|---|---|---|
| Requirement traceability | `Traceability-Matrix.md` cập nhật, không còn `Gap` cho MVP MUST | BA/PO | 100% MVP MUST có BR/FR/API/UI/Test hoặc out-of-scope rõ |
| API contract | GraphQL schema artifact, API examples, error catalog | Tech Lead | Không có breaking change ngoài release note |
| Backend tests | Unit/integration/e2e/security test report | Backend/QA | Critical tests pass, coverage target đạt |
| Frontend tests | Component/route/e2e/a11y smoke report | Frontend/QA | Critical screens pass desktop/mobile |
| UAT | UAT report có pass/fail và bug triage | QA/BA | Critical UAT 100% pass |
| Security scan | SAST/dependency/secrets scan report | Tech Lead/Security | Không còn critical/high chưa accept |
| GraphQL abuse | Depth/complexity/rate limit test evidence | Backend/Security | Query abuse bị chặn |
| Upload security | Type/size/magic bytes/malware or quarantine evidence | Backend/QA | File nguy hiểm bị từ chối |
| Observability | Dashboard/log screenshot, requestId trace | Ops/Backend | Error request trace được end-to-end |
| Alerting | Alert test hoặc rule screenshot | Ops | Alert gửi đến owner đúng kênh |
| Backup | Snapshot evidence, encryption, retention policy | Ops/DevOps | Backup mới trong RPO |
| Restore drill | Restore report vào staging/test | Ops/DevOps | Users/courses/enrollments/files/audit kiểm tra đạt |
| Migration dry-run | Migration log trên staging | Backend/Ops | Pass, có rollback/backout plan |
| Release smoke | Smoke test sau deploy | QA/Ops | Auth/catalog/enroll/learning/upload pass |
| Rollback | Rollback runbook hoặc drill result | Ops/Tech Lead | App rollback trong target time |
| Privacy/compliance | Privacy notice, terms, vendor list nếu public | Legal/BA | Legal/compliance review pass |

---

## 4. Evidence Detail Templates

### 4.1 Test Report

| Field | Nội dung |
|---|---|
| Test suite | `<unit/integration/e2e/security/a11y>` |
| Command/tool | `<tool>` |
| Environment | `<local/staging/ci>` |
| Result | `Pass/Fail` |
| Failed cases | `<list hoặc none>` |
| Artifact link | `<link/path>` |
| Owner | `<name>` |

### 4.2 Backup & Restore Report

| Field | Nội dung |
|---|---|
| Backup timestamp | `<timestamp>` |
| Backup type | `full/incremental/provider snapshot` |
| Encryption | `Yes/No` |
| Storage location | `<provider/region>` |
| Restore target | `<staging/test env>` |
| Restore start/end | `<timestamp>` |
| RTO thực tế | `<duration>` |
| RPO thực tế | `<duration>` |
| Data checked | `users, courses, enrollments, progress, files, audit` |
| Result | `Pass/Fail` |

### 4.3 Incident/Alert Test

| Field | Nội dung |
|---|---|
| Alert name | `<name>` |
| Trigger method | `<synthetic error/job failure/manual>` |
| Detection time | `<timestamp>` |
| Notification channel | `<email/slack/ops tool>` |
| Owner received | `Yes/No` |
| Runbook link | `<link/path>` |
| Result | `Pass/Fail` |

---

## 5. Go/No-Go Board

| Area | Status | Owner | Evidence | Decision note |
|---|---|---|---|---|
| Requirements | `Not started/In progress/Pass/Fail` | BA/PO | `<link>` | `<note>` |
| API/backend | `Not started/In progress/Pass/Fail` | Tech Lead | `<link>` | `<note>` |
| Frontend/UI | `Not started/In progress/Pass/Fail` | Frontend Lead | `<link>` | `<note>` |
| QA/UAT | `Not started/In progress/Pass/Fail` | QA Lead | `<link>` | `<note>` |
| Security | `Not started/In progress/Pass/Fail` | Security/Tech Lead | `<link>` | `<note>` |
| Ops/backup | `Not started/In progress/Pass/Fail` | Ops/DevOps | `<link>` | `<note>` |
| Legal/privacy | `Not started/In progress/Pass/Fail/N/A` | Legal/BA | `<link>` | `<note>` |

---

## 6. Minimum Evidence Cho MVP Production

Không được Go nếu thiếu một trong các bằng chứng sau:

- UAT critical path pass cho Guest/Learner/Instructor/Admin.
- Security scan không có critical/high chưa được chấp nhận.
- Auth/RBAC negative tests pass.
- Upload security tests pass.
- Health/readiness endpoint pass.
- Log có requestId và không chứa secret.
- Backup tự động có snapshot mới trong RPO.
- Restore drill đã chạy ít nhất một lần trên staging/test.
- Rollback runbook đã được Tech Lead và Ops duyệt.
- Sign-off trong `UAT-Acceptance-Criteria.md` hoàn tất.

---

## 7. Evidence Retention

| Evidence | Retention đề xuất |
|---|---|
| Release note, Go/No-Go decision | Tối thiểu 1 năm |
| Test report CI/UAT | Tối thiểu 6 tháng |
| Security scan report | Tối thiểu 1 năm |
| Backup/restore drill report | Tối thiểu 1 năm |
| Incident/postmortem | Tối thiểu 2 năm |
| Legal/privacy approval | Theo policy pháp lý của sản phẩm |

---

*Tài liệu được soạn theo vai trò: **Business Analyst / Production Owner**.*  
*Phiên bản: 1.0 | Ngày tạo: 23/06/2026*
