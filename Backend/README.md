# Microlearning Backend

Backend foundation for the Microlearning App.

## Stack

| Area       | Choice                              |
| ---------- | ----------------------------------- |
| Runtime    | Node.js LTS                         |
| Language   | TypeScript                          |
| HTTP       | Express                             |
| API        | GraphQL bootstrap via Apollo Server |
| Database   | MongoDB + Mongoose                  |
| Validation | Zod for environment validation      |
| Test       | Vitest + Supertest                  |

## Local Setup

Requirements:

- Node.js `>=20`.
- npm.
- MongoDB Atlas URI or local MongoDB URI.

1. Install dependencies:

```bash
npm install
```

2. Create local env:

```bash
cp .env.example .env
```

3. Update `MONGODB_URI` in `.env`.

MongoDB Atlas example:

```text
MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster-host>/microlearning_dev?retryWrites=true&w=majority&appName=Cluster0
```

Local MongoDB example:

```text
MONGODB_URI=mongodb://localhost:27017/microlearning_dev
```

4. Start backend:

```bash
npm run dev
```

Default backend URL:

```text
http://localhost:4000
```

## Smoke Endpoints

Health:

```bash
curl http://localhost:4000/health
```

Readiness:

```bash
curl http://localhost:4000/ready
```

GraphQL bootstrap:

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"query { serverInfo { name environment requestId time } }\"}"
```

The `/ready` endpoint should return `status: "ready"` when MongoDB is connected.

## Scripts

| Command                | Purpose                             |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start backend in watch mode         |
| `npm run build`        | Compile TypeScript to `dist/`       |
| `npm run start`        | Run compiled backend                |
| `npm run test`         | Run tests                           |
| `npm run lint`         | Run ESLint                          |
| `npm run format:check` | Check formatting                    |
| `npm run seed:admin`   | Placeholder for Sprint 1 admin seed |

## Sprint 0 Scope

Implemented:

- Backend package skeleton.
- Environment validation.
- MongoDB connection helper.
- Request ID middleware.
- Error classes and Express error middleware.
- `GET /health`.
- `GET /ready`.
- `POST /graphql` with `serverInfo` bootstrap query.
- Service/module folder skeleton.
- Smoke tests.

Not implemented yet:

- Auth/register/login.
- User/Course/Lesson/Enrollment models.
- Business GraphQL operations.
- REST upload routes.
- Production deployment.

These are intentionally left for later sprints.
