# 11.4 CI/CD Pipeline

> **Mục đích:** Thiết kế pipeline build, test, scan, deploy và rollback cho Microlearning App, bảo đảm mỗi thay đổi code có thể đi từ pull request đến production theo quy trình kiểm soát được.

---

## 1. Pipeline Principles

| Nguyên tắc | Mô tả |
|---|---|
| One source of truth | Code, config và pipeline nằm trong repository/version control |
| Build once, deploy many | Cùng một artifact được promote qua dev/staging/production nếu platform cho phép |
| Fail fast | Lint/test/build/scan fail thì dừng pipeline |
| Environment isolation | Mỗi environment có secret, database, storage riêng |
| Approval before production | Production deploy cần release owner approval |
| Rollback ready | Mỗi production deploy phải biết rollback về artifact nào |

---

## 2. Branch & Environment Mapping

| Branch/Event | Pipeline | Target |
|---|---|---|
| Pull request | Lint, typecheck, unit test, build, security scan | Không deploy hoặc deploy preview |
| `develop` hoặc `main` tùy chiến lược | Full CI + deploy dev | Dev |
| Release tag/branch | Full CI + deploy staging | Staging |
| Production release approval | Deploy artifact đã pass staging | Production |
| Hotfix branch | CI tối thiểu + staging smoke + production approval | Production hotfix |

Nếu dự án nhỏ, có thể dùng trunk-based development với `main` deploy dev/staging và tag deploy production.

---

## 3. Backend Pipeline

| Stage | Việc cần làm | Fail condition |
|---|---|---|
| Install | Cài dependency bằng lockfile | Lockfile lỗi hoặc dependency conflict |
| Lint/format check | ESLint/Prettier hoặc tool tương đương | Vi phạm rule |
| Typecheck | TypeScript nếu backend dùng TS | Type error |
| Unit test | Service, validation, helper | Test fail |
| Integration test | Resolver/service với test DB | Test fail hoặc DB setup lỗi |
| Build | Build server/container | Build fail |
| Security scan | Dependency audit, secret scan, container scan | Critical/high không được approve |
| Migration dry-run | Kiểm tra migration/index script nếu có | Migration fail |
| Deploy | Deploy backend runtime | Health check fail |
| Smoke test | Auth, GraphQL health, course query, upload route | Smoke fail |

---

## 4. Frontend Pipeline

| Stage | Việc cần làm | Fail condition |
|---|---|---|
| Install | Cài dependency bằng lockfile | Lockfile lỗi |
| Lint/format check | ESLint/Prettier | Vi phạm rule |
| Typecheck | TypeScript | Type error |
| Unit/component test | Component, hook, form validation | Test fail |
| Build | Vite/React production build | Build fail |
| Bundle check | Kiểm tra bundle size baseline | Vượt ngưỡng đã chốt |
| Accessibility smoke | A11y check cho route chính nếu có | Lỗi nghiêm trọng |
| Deploy preview/staging/prod | Upload static artifact lên hosting | Deploy fail |
| Smoke test | Login page, catalog, route guard, API connectivity | Smoke fail |

---

## 5. Database Migration Pipeline

| Stage | Quy định |
|---|---|
| Detect | Pipeline nhận biết PR/release có thay đổi model/schema/index/migration |
| Validate | Migration có version, description, owner, rollback/restore note |
| Dry-run | Chạy trên staging hoặc test DB clone |
| Backup check | Trước production migration phải xác nhận snapshot/PITR sẵn sàng |
| Execute | Chạy migration theo thứ tự version |
| Verify | Kiểm tra document count/sample query/index state |
| Record | Ghi migration version vào collection/changelog |

---

## 6. Production Deployment Flow

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant CI as CI Pipeline
    participant Stg as Staging
    participant Rel as Release Owner
    participant Prod as Production
    participant Obs as Monitoring

    Dev->>CI: Merge/release tag
    CI->>CI: lint + test + build + scan
    CI->>Stg: Deploy artifact
    Stg->>CI: Smoke/regression result
    CI->>Rel: Request approval
    Rel->>CI: Approve production deploy
    CI->>Prod: Deploy backend/frontend
    CI->>Prod: Run migration if approved
    CI->>Prod: Smoke test
    Prod->>Obs: Emit metrics/logs/traces
    Obs->>Rel: Alert if SLO/error threshold breached
```

---

## 7. Required Quality Gates

| Gate | Production requirement |
|---|---|
| Build reproducibility | Build dùng lockfile và version runtime rõ |
| Test pass | Không deploy production khi unit/integration smoke fail |
| Security scan | Critical vulnerability phải fix hoặc có exception được approve |
| Secret scan | Không được merge secret vào repo |
| Migration review | Có owner, rollback/restore plan và staging evidence |
| UAT sign-off | Release lớn cần sign-off từ PO/BA/QA |
| Observability check | Dashboard/alert không bị tắt trong lúc deploy |

---

## 8. Rollback Strategy

| Thành phần | Rollback |
|---|---|
| Frontend | Re-deploy artifact version trước đó |
| Backend | Re-deploy container/app version trước đó |
| Config | Revert environment config qua versioned change hoặc secret version |
| Database | Ưu tiên backward-compatible migration; nếu lỗi dữ liệu nghiêm trọng thì restore theo runbook |
| Feature | Tắt feature flag nếu release có toggle |
| Upload/storage | Không xóa file ngay trong rollback; xử lý orphan bằng cleanup job sau |

Không nên dựa vào database down migration nguy hiểm cho production; ưu tiên forward fix hoặc restore có kiểm soát.

---

## 9. Artifact & Versioning

| Artifact | Version |
|---|---|
| Frontend build | Git SHA + release tag |
| Backend container | Git SHA + semantic release tag |
| Migration | Sequential version/timestamp |
| Infrastructure config | Git commit/PR |
| Release note | Version, commit range, migration, risk, rollback |

Mỗi production deploy phải truy vết được: ai approve, artifact nào, commit nào, migration nào, smoke test kết quả gì.

---

## 10. CI/CD Evidence

| Evidence | Nơi lưu |
|---|---|
| Pipeline run URL | Release note hoặc production evidence checklist |
| Test report | CI artifact |
| Security scan report | CI artifact/security dashboard |
| Migration log | CI artifact + database migration collection |
| Deployment log | CI/CD platform |
| Smoke test result | CI artifact |
| Approval | CI/CD environment approval hoặc ticket release |

---

## 11. Kết Luận

CI/CD của Microlearning App phải giúp đội phát triển tự tin deploy thường xuyên mà vẫn kiểm soát được rủi ro. Pipeline tối thiểu cần có lint, test, build, scan, migration dry-run, staging deploy, production approval, smoke test và rollback artifact. Đây là điều kiện quan trọng để chuyển từ tài liệu BA sang triển khai production thật.
