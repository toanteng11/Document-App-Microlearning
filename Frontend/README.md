# Microlearning Frontend

Frontend foundation for the Microlearning App.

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

## Routes In Sprint 0

| Route         | Purpose                             |
| ------------- | ----------------------------------- |
| `/`           | Public app shell                    |
| `/dev/health` | GraphQL connectivity smoke page     |
| `/app`        | Authenticated workspace placeholder |
| `*`           | Not found state                     |

## Scripts

| Command                | Purpose                               |
| ---------------------- | ------------------------------------- |
| `npm run dev`          | Start Vite dev server                 |
| `npm run build`        | Typecheck and build production bundle |
| `npm run preview`      | Preview production bundle             |
| `npm run test`         | Run tests                             |
| `npm run lint`         | Run ESLint                            |
| `npm run format:check` | Check formatting                      |

## Sprint 0 Scope

Implemented:

- React/Vite/TypeScript package skeleton.
- Router base.
- App providers skeleton.
- Apollo Client config with `credentials: "include"`.
- Design token/global style baseline.
- Shared Button, LoadingState and ErrorState components.
- Dev GraphQL health page.
- Smoke tests.

Not implemented yet:

- Auth/session/profile.
- Course catalog screens.
- Learning view.
- Admin dashboards.
- Upload UI.
- Production deployment.
