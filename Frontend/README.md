# Microlearning Frontend

Frontend for the Microlearning App. Sprint 0 provides the foundation, Sprint 1 adds
Auth/Profile, and Sprint 2 adds Course Catalog plus instructor Course core screens.

## Stack

| Area           | Choice                              |
| -------------- | ----------------------------------- |
| Runtime        | Node.js LTS                         |
| Framework      | React + Vite                        |
| Language       | TypeScript                          |
| Router         | React Router                        |
| GraphQL Client | Apollo Client                       |
| Styling        | CSS variables/design token baseline |
| Test           | Vitest + Testing Library            |

## Local Setup

Requirements:

- Node.js `>=20`.
- npm.
- Backend running at `VITE_API_BASE_URL` if you want to test `/dev/health`.

1. Install dependencies:

```bash
npm install
```

2. Create local env:

```bash
cp .env.example .env
```

3. Start the backend from `../Backend` if you want to use `/dev/health`.

4. Start frontend:

```bash
npm run dev
```

Default frontend URL:

```text
http://localhost:5173
```

## Environment Variables

Frontend variables are public because Vite bundles `VITE_*` values into client code.

```text
VITE_APP_ENV=local
VITE_APP_BASE_URL=http://localhost:5173
VITE_API_BASE_URL=http://localhost:4000
VITE_GRAPHQL_URL=http://localhost:4000/graphql
VITE_UPLOAD_URL=http://localhost:4000/api/upload
VITE_ENABLE_MOCKS=false
VITE_SENTRY_DSN=
```

## Implemented Routes

| Route                                   | Purpose                                  |
| --------------------------------------- | ---------------------------------------- |
| `/`                                     | Public entry page                        |
| `/courses`                              | Public course catalog                    |
| `/courses/:courseId`                    | Public/owner course detail               |
| `/login`, `/register`                   | Auth screens                             |
| `/forgot-password`, `/reset-password`   | Password reset flow                      |
| `/profile`                              | Authenticated profile                    |
| `/instructor`                           | Instructor dashboard baseline            |
| `/instructor/courses`                   | Instructor course list                   |
| `/instructor/courses/new`               | Instructor create course draft           |
| `/instructor/courses/:courseId/edit`    | Instructor edit course metadata          |
| `/instructor/courses/:courseId/content` | Sprint 2 publish checklist/content shell |
| `/payments/:sessionId`                  | Mock payment checkout demo               |
| `/dev/health`                           | GraphQL connectivity smoke page          |
| `/dev/payment-demo`                     | Mock payment session demo                |
| `/app`                                  | Authenticated workspace placeholder      |
| `*`                                     | Not found state                          |

## Scripts

| Command                | Purpose                               |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Start Vite dev server                 |
| `npm run build`        | Typecheck and build production bundle |
| `npm run preview`      | Preview production bundle             |
| `npm run test`         | Run tests                             |
| `npm run lint`         | Run ESLint                            |
| `npm run format:check` | Check formatting                      |

## Implemented Scope

Implemented:

- React/Vite/TypeScript package skeleton.
- Router base.
- App providers skeleton.
- Apollo Client config with `credentials: "include"`.
- Design token/global style baseline.
- Shared Button, LoadingState and ErrorState components.
- Dev GraphQL health page.
- Smoke tests.
- Sprint 1 Auth/Profile:
  - Login, register, forgot/reset password and profile pages.
  - AuthProvider bootstraps `me`.
  - Public/auth/role route guard baseline.
- Sprint 2 Course Catalog/Course core:
  - Course GraphQL fragments, queries and mutations.
  - Public catalog and course detail pages.
  - Instructor dashboard, my courses, create/edit course pages.
  - Publish checklist shell that maps backend section/lesson errors.
  - Component tests for catalog/detail/create/checklist flows.

Not implemented yet:

- Full Section/Lesson authoring.
- Course-specific enrollment/payment/progress flow.
- Learning view.
- Admin dashboards.
- Upload UI.
- Production deployment.
