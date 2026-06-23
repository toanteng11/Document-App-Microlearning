# 04 - Sprint Planning Template

> **Mục đích:** Cung cấp mẫu chuẩn để sau này tạo từng file Sprint 0, Sprint 1, Sprint 2... nhất quán và đủ chặt để code.

---

## Sprint X - Tên Sprint

> **Mục tiêu:** Mô tả một câu rõ ràng sprint này tạo ra giá trị gì.  
> **Thời lượng đề xuất:** 1-2 tuần.  
> **Milestone liên quan:** M0/M1/M2/M3/M4/M5.  
> **Trạng thái:** Draft / Ready / In Progress / Done.

---

## 1. Sprint Goal

| Mục tiêu | Mô tả |
|---|---|
| Goal 1 | ... |
| Goal 2 | ... |
| Goal 3 | ... |

Sprint goal phải trả lời được: cuối sprint demo được luồng gì?

---

## 2. BA References

| Nhóm | Tài liệu |
|---|---|
| Requirements | `../BA-Documents/01-requirements/...` |
| API | `../BA-Documents/04-api-system/...` |
| Database | `../BA-Documents/02-data-model/...` |
| Backend | `../BA-Documents/08-backend-implementation/...` |
| Frontend | `../BA-Documents/09-frontend-implementation/...` |
| Testing/UAT | `../BA-Documents/06-testing/...`, `../BA-Documents/07-production-readiness/...` |
| Deployment/Ops | `../BA-Documents/11-deployment-cloud-architecture/...` |

---

## 3. Scope In / Scope Out

### Scope In

- ...
- ...
- ...

### Scope Out

- ...
- ...
- ...

---

## 4. Backend Tasks

| Task ID | Task | BA/API Ref | Acceptance Criteria | Test |
|---|---|---|---|---|
| BE-X-01 | ... | ... | ... | Unit/Integration |
| BE-X-02 | ... | ... | ... | Unit/Integration |

---

## 5. Frontend Tasks

| Task ID | Task | Screen/Route Ref | Acceptance Criteria | Test |
|---|---|---|---|---|
| FE-X-01 | ... | ... | ... | Component/E2E |
| FE-X-02 | ... | ... | ... | Component/E2E |

---

## 6. Database Tasks

| Task ID | Task | Collection/Index Ref | Acceptance Criteria |
|---|---|---|---|
| DB-X-01 | ... | ... | ... |
| DB-X-02 | ... | ... | ... |

---

## 7. API Contract Tasks

| Task ID | Operation/Endpoint | Input/Output | Error Codes | Acceptance Criteria |
|---|---|---|---|---|
| API-X-01 | ... | ... | ... | ... |
| API-X-02 | ... | ... | ... | ... |

---

## 8. QA/Test Tasks

| Task ID | Test Area | Test Cases | Acceptance Criteria |
|---|---|---|---|
| QA-X-01 | Positive flow | ... | Pass |
| QA-X-02 | Negative flow | ... | Pass |
| QA-X-03 | Security/RBAC | ... | Pass |

---

## 9. DevOps/Ops Tasks

| Task ID | Task | Acceptance Criteria |
|---|---|---|
| OPS-X-01 | ... | ... |
| OPS-X-02 | ... | ... |

Chỉ dùng phần này nếu sprint có liên quan env, CI/CD, deploy, monitoring, backup hoặc security gate.

---

## 10. Sprint Dependencies

| Dependency | Ảnh hưởng | Cách xử lý |
|---|---|---|
| ... | ... | ... |

---

## 11. Risks & Mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| ... | ... | ... |

---

## 12. Demo Script

Cuối sprint nên demo theo kịch bản:

1. ...
2. ...
3. ...

Demo script phải là luồng người dùng hoặc luồng vận hành chạy được, không chỉ là liệt kê file đã code.

---

## 13. Sprint Exit Criteria

- [ ] Sprint goal đạt.
- [ ] Backend tasks pass.
- [ ] Frontend tasks pass.
- [ ] Database/API contract không lệch tài liệu.
- [ ] Test chính pass.
- [ ] Negative/security path liên quan được kiểm tra.
- [ ] Không đưa scope P1/P2 vào MVP nếu chưa approve.
- [ ] Docs/Plans được cập nhật nếu có thay đổi contract.

---

## 14. Notes For Next Sprint

| Item | Ghi chú |
|---|---|
| Carry-over | ... |
| Technical debt | ... |
| Decision needed | ... |
| Risk to monitor | ... |

---

## Kết Luận

Mỗi sprint file nên đủ cụ thể để developer có thể code, QA có thể test, PO/BA có thể nghiệm thu và Tech Lead có thể kiểm soát scope. Template này sẽ là chuẩn chung khi tạo các kế hoạch Sprint 0-8.
