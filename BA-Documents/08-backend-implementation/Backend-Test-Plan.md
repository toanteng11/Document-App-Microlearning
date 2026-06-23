# Backend Test Plan

> **Mục đích:** Chuyển BA test case và production gates thành kế hoạch test backend cụ thể.  
> **Nguồn:** `../06-testing/Test-Cases.md`, `../07-production-readiness/UAT-Acceptance-Criteria.md`, `../07-production-readiness/Production-Evidence-Checklist.md`.

---

## 1. Test Levels

| Level | Scope | Tooling gợi ý |
|---|---|---|
| Unit | Service/helper/validator isolated | Jest/Vitest |
| Integration | GraphQL resolver + service + test DB | Jest + test MongoDB |
| E2E/API | HTTP GraphQL/REST upload flows | Supertest/Playwright API |
| Security | Auth/RBAC/rate/depth/upload abuse | Custom tests + scanners |
| Performance smoke | Key query/mutation latency baseline | k6/Artillery optional |

Test implementation phải trace được về nhóm `TC-*` trong `../06-testing/Test-Cases.md`, đặc biệt các gate: `TC-AUTH-*`, `TC-COURSE-*`, `TC-LESSON-*`, `TC-ENROLL-*`, `TC-PROGRESS-*`, `TC-MSG-*`, `TC-TICKET-*`, `TC-NOTIF-*`, `TC-ADMIN-*`, `TC-UPLOAD-*`, `TC-SEC-*`, `TC-OPS-*`.

---

## 2. Test Data Fixtures

| Fixture | Required records |
|---|---|
| Users | admin, instructorA, instructorB, learnerA, learnerB, lockedUser |
| Courses | draftCourse, publishedFreeCourse, archivedCourse, paidCourse |
| Content | sectionWithLessons, emptySection, videoLesson, flashcardLesson, articleLesson |
| Enrollment | learnerA active, learnerB cancelled, completed enrollment |
| Messages | conversation learnerA/instructorA |
| Tickets | open, in_progress, resolved, closed |
| Notifications | read/unread |
| Uploads | valid avatar, valid thumbnail, valid video, wrong MIME, wrong magic bytes, oversize file, orphan asset |
| Audit | role change/archive course records |

---

## 3. Unit Test Coverage

| Service | Must test |
|---|---|
| AuthService | register duplicate, login locked, refresh revoked, reset token one-time |
| CourseService | publish no section, publish empty section, owner guard, archive |
| LessonService | content validation by type, reorder duplicate/missing IDs |
| EnrollmentService | enroll free, paid course requires payment session, re-enroll cancelled |
| PaymentSessionService | create session, confirm mock payment, expired session, idempotent confirm |
| ProgressService | video <80 reject, recalc progress, course complete |
| MessageService | invalid relationship reject, receiver-only mark read |
| TicketService | assign/resolve/close state rules |
| NotificationService | unread count and mark read |
| AuditService | immutable write shape |
| Validators | field-level errors |

---

## 4. Integration Test Matrix

| API Group | Positive | Negative |
|---|---|---|
| Auth | register/login/refresh/logout | duplicate email, wrong password, locked user |
| Users | profile update, admin role update | learner get all users, admin self-lock |
| Courses | create/update/publish/archive | non-owner update, publish empty, delete enrolled |
| Sections/Lessons | create/reorder/delete | invalid content, duplicate order, non-owner |
| Enrollment | enroll/cancel/re-enroll | paid course, archived course, duplicate active |
| Progress | update position, complete lesson | wrong enrollment owner, video <80 |
| Messages | send/read conversation | cross-course message, sender mark read |
| Tickets | create/assign/resolve/close | learner change status, close open ticket |
| Notifications | list/read/count | read another user's notification |
| Audit | admin query logs | non-admin query logs |
| Upload | avatar/thumbnail/video | bad type, oversize, wrong role |

---

## 5. Security Tests

| Test | Expected |
|---|---|
| Missing auth on protected mutation | `UNAUTHENTICATED` |
| Learner calls admin operation | `FORBIDDEN` |
| Instructor edits another instructor course | `FORBIDDEN` |
| Deep GraphQL query | `QUERY_TOO_COMPLEX` or configured error |
| Query list without pagination default | Uses default limit 20 |
| Login brute force | Rate limited |
| CSRF missing for cookie mutation | Rejected if CSRF enabled |
| Upload wrong MIME/magic bytes | Rejected |
| Production error | No stack trace in response |
| Audit write fail on admin action | Mutation fails |

---

## 6. Critical Path E2E

### Learner learning path

1. Register learner.
2. Search course.
3. Enroll free course.
4. Get lesson.
5. Update video position.
6. Mark lesson complete.
7. Verify progress.
8. Verify notification.

### Instructor authoring path

1. Admin grants instructor role.
2. Instructor creates course.
3. Upload thumbnail/video.
4. Create section/lesson.
5. Publish course.
6. Verify public catalog.

### Admin operations path

1. Admin lists users.
2. Lock user.
3. Verify locked user cannot login.
4. Archive course.
5. Verify audit logs.
6. Process support ticket.

---

## 7. Coverage Targets

| Area | Target |
|---|---:|
| Services unit tests | >= 80% line coverage |
| Critical services | >= 90% branch coverage |
| GraphQL operations | At least 1 positive + 1 negative test each |
| Authorization | 100% protected operation has forbidden test |
| Upload | All type/size/role cases covered |
| Security gates | 100% P0 gate covered |
| Production evidence | CI/security/performance reports attached to release evidence when relevant |

---

## 8. CI Test Gates

| Gate | Required for merge |
|---|---|
| Lint/typecheck | Pass |
| Unit tests | Pass |
| Integration tests | Pass for changed module |
| Security/dependency scan | No critical/high unapproved |
| Migration dry-run | Pass if model/index migration changed |
| API schema check | No unintended breaking change |
| Production evidence pack | Required for release branch / production deploy |

---

## 9. Test Naming Convention

```text
<module>.<operation>.<scenario>.test.js
```

Examples:

```text
auth.login.locked-user.test.js
courses.publish.empty-section.test.js
progress.mark-complete.video-under-80.test.js
```

---

## 10. Backend Definition of Test Done

- [ ] Test proves expected success behavior.
- [ ] Test proves at least one relevant failure behavior.
- [ ] Test checks error code, not only message.
- [ ] Test validates authorization for protected operation.
- [ ] Test uses fixture data, not production-like secrets.
- [ ] Test can run repeatedly without order dependency.
