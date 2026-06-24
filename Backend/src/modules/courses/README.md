# Courses Module

Owns Course Catalog and instructor Course core behavior.

Sprint 2 implemented scope:

- `Course` model, indexes and service-level validation.
- Public catalog/search/detail queries for `published` courses.
- Instructor `getMyCourses`, `createCourse`, `updateCourse`.
- Owner/RBAC checks for instructor course mutations.
- `publishCourse` guard that blocks courses without section/lesson content.
- `archiveCourse` baseline.

Deferred to later sprints:

- Full Section/Lesson CRUD and reorder.
- Publish success path with real content tree.
- Enrollment/payment/progress flows.
- Course stats and admin moderation UI.
