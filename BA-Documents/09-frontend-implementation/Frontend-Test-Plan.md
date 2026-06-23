# Frontend Test Plan

> **Mục đích:** Định nghĩa test plan cho frontend: component, route, GraphQL states, accessibility và E2E critical paths.  
> **Nguồn:** `../06-testing/Test-Cases.md`, `../07-production-readiness/UAT-Acceptance-Criteria.md`, `../07-production-readiness/Production-Evidence-Checklist.md`, `Screen-Implementation-Spec.md`.

---

## 1. Test Levels

| Level | Scope | Examples |
|---|---|---|
| Unit | Utils, validators, error map | form validation, error mapping |
| Component | Shared components and feature widgets | Button, FormField, CourseCard, DataTable |
| Route/page | Screen with mocked GraphQL | Course Detail, Learning View, Admin Users |
| E2E | Critical user journeys | register/login/enroll/learn/publish/admin ticket |
| Accessibility | Keyboard, focus, labels, contrast smoke | modal, form, table, sidebar |
| Visual regression optional | Key states/screens | dashboard, learning, admin table |

Frontend tests phải trace được về nhóm `TC-UI-*` cho UI/a11y, đồng thời cover các luồng `TC-AUTH-*`, `TC-PROFILE-*`, `TC-COURSE-*`, `TC-ENROLL-*`, `TC-PROGRESS-*`, `TC-MSG-*`, `TC-TICKET-*`, `TC-NOTIF-*`, `TC-ADMIN-*`, `TC-UPLOAD-*` ở mức component/route/e2e phù hợp.

---

## 2. Mocking Strategy

| Data source | Strategy |
|---|---|
| GraphQL | Mocked provider / MSW GraphQL handlers |
| REST upload | MSW REST handlers with progress abstraction |
| Auth | Mock `me` query responses |
| Route params | Memory router |
| Time | Fake timers for video position debounce/polling |

Do not hit production backend in automated tests.

---

## 3. Component Tests

| Component | Must test |
|---|---|
| Button | variants, loading, disabled, icon-only aria label |
| FormField | label, error, helper text, aria-invalid |
| Modal/ConfirmDialog | focus trap, confirm/cancel, destructive loading |
| DataTable | loading, empty, pagination, row actions |
| Sidebar | role-based visibility, active item, badge |
| CourseCard | catalog/learner/instructor variants |
| LessonList | locked/completed/current states |
| Toast | success/error/warning messages |
| Upload | type/size validation, progress, retry |

---

## 4. Page/Route Tests

| Screen | Tests |
|---|---|
| Login | success redirect, invalid credential, locked account |
| Register | validation, duplicate email |
| Course Search | filters, empty result, pagination |
| Course Detail | public preview, paid checkout CTA, free enroll success |
| Mock Payment Checkout | amount/countdown, expired state, confirm success grants enrollment |
| Learner Dashboard | empty state, active/completed courses |
| Video Learning | saved position, complete disabled under 80%, complete success |
| Course Studio | publish blocked checklist, publish success |
| Lesson Editors | video upload, flashcard min cards, article min length |
| Admin Users | filters, role update confirm, lock self blocked |
| Ticket Detail | assign/resolve/close states |
| Audit Log | read-only table, filters |

---

## 5. E2E Critical Paths

### Learner

1. Register or login learner.
2. Search course.
3. Open course detail.
4. Enroll free course.
5. Open video lesson.
6. Save position.
7. Mark complete after eligible.
8. Verify progress and notification.

### Instructor

1. Login instructor.
2. Create course draft.
3. Upload thumbnail.
4. Add section and lesson.
5. Publish course.
6. Verify course appears in catalog.

### Admin

1. Login admin.
2. Open users table.
3. Lock/unlock user with confirm.
4. Open tickets.
5. Assign/resolve/close ticket.
6. Open audit log and verify entry.

---

## 6. Accessibility Tests

| Area | Required checks |
|---|---|
| Auth forms | Labels, error announcements, keyboard submit |
| Sidebar | Keyboard navigation, active state |
| Modal | Focus trap, escape close, labelled dialog |
| DataTable | Header labels, row action labels |
| Upload | File input accessible without drag/drop |
| Learning view | Video controls accessible, complete button state clear |
| Color | Status badge has text label, not color only |

Accessibility smoke report cho release cần được lưu vào `Production-Evidence-Checklist.md` nếu public production.

---

## 7. GraphQL State Tests

Every data screen should test:

- Loading.
- Empty.
- Success.
- GraphQL `BAD_USER_INPUT`/field error if form.
- `UNAUTHENTICATED` redirect if protected.
- `FORBIDDEN` state/action hidden.
- Network error retry.

---

## 8. Coverage Targets

| Area | Target |
|---|---:|
| Shared components | >= 80% |
| Form validators/error map | >= 90% |
| Critical pages | At least route/page test |
| E2E critical paths | Learner, Instructor, Admin |
| Accessibility smoke | All critical pages |

---

## 9. CI Gates

| Gate | Required |
|---|---|
| Lint/typecheck | Yes |
| Unit/component tests | Yes |
| E2E smoke | Required before release |
| Accessibility smoke | Required before release |
| Bundle size check | Recommended |
| Dead link/route config check | Recommended |

---

## 10. Frontend Test Done

- [ ] Happy path covered.
- [ ] Loading/error/empty covered.
- [ ] Permission behavior covered.
- [ ] Form validation and server error mapping covered.
- [ ] Keyboard path works.
- [ ] Test uses mocks/fixtures, not live production API.
