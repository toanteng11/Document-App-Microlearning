# Microlearning Backend

Backend for the Microlearning App. Sprint 0 provides the foundation; Sprint 1 adds Auth,
Session and Profile APIs.

## Stack

| Area       | Choice                         |
| ---------- | ------------------------------ |
| Runtime    | Node.js LTS                    |
| Language   | TypeScript                     |
| HTTP       | Express                        |
| API        | GraphQL via Apollo Server      |
| Database   | MongoDB + Mongoose             |
| Validation | Zod + service-level validation |
| Test       | Vitest + Supertest             |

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

4. Update auth/admin seed values in `.env`:

```text
JWT_ACCESS_SECRET=replace-with-dev-secret
JWT_REFRESH_SECRET=replace-with-dev-secret
RESET_TOKEN_SECRET=replace-with-dev-secret
CSRF_SECRET=replace-with-dev-secret
ADMIN_EMAIL=admin@example.test
ADMIN_PASSWORD=replace-with-local-admin-password
ADMIN_FULL_NAME=System Admin
```

5. Optional: create or confirm the first admin user:

```bash
npm run seed:admin
```

6. Start backend:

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

## Apollo Sandbox Testing

Open:

```text
http://localhost:4000/graphql
```

Start with a public query:

```graphql
query ServerInfo {
  serverInfo {
    name
    environment
    requestId
    time
  }
}
```

Then register or login before testing authenticated queries such as `me`.

```graphql
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    accessToken
    user {
      _id
      full_name
      email
      roles
      is_active
    }
  }
}
```

Variables:

```json
{
  "input": {
    "full_name": "Learner One",
    "email": "learner@example.test",
    "password": "Password123"
  }
}
```

If Apollo Sandbox does not preserve cookies, copy `accessToken` from `register` or `login`
and add it in the Headers tab:

```json
{
  "Authorization": "Bearer <accessToken>"
}
```

Then test:

```graphql
query Me {
  me {
    _id
    full_name
    email
    avatar_url
    bio
    roles
    is_active
  }
}
```

In local development, CORS allows:

- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://localhost:4000`
- `http://127.0.0.1:4000`
- `https://studio.apollographql.com`
- `https://sandbox.embed.apollographql.com`

Restart the backend after changing CORS or `.env` values.

## Port 4000 Troubleshooting

If `npm run dev` fails with `EADDRINUSE`, another backend process is already using port
`4000`. Find and stop it:

```powershell
Get-NetTCPConnection -LocalPort 4000 | Select-Object OwningProcess
Get-Process -Id <PID>
Stop-Process -Id <PID>
```

Then start the backend again:

```bash
npm run dev
```

## Auth/Profile GraphQL Smoke

Register learner:

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"mutation Register($input: RegisterInput!) { register(input: $input) { user { _id email roles } accessToken } }\",\"variables\":{\"input\":{\"full_name\":\"Learner One\",\"email\":\"learner@example.test\",\"password\":\"Password123\"}}}"
```

Login:

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d "{\"query\":\"mutation Login($email: String!, $password: String!) { login(email: $email, password: $password) { user { _id email roles } accessToken } }\",\"variables\":{\"email\":\"learner@example.test\",\"password\":\"Password123\"}}"
```

Browser clients should use HttpOnly cookies. Do not store JWTs in `localStorage` or
`sessionStorage`.

## Scripts

| Command                | Purpose                             |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start backend in watch mode         |
| `npm run build`        | Compile TypeScript to `dist/`       |
| `npm run start`        | Run compiled backend                |
| `npm run test`         | Run tests                           |
| `npm run lint`         | Run ESLint                          |
| `npm run format:check` | Check formatting                    |
| `npm run seed:admin`   | Create/confirm the first admin user |

## Implemented Scope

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
- Sprint 1 Auth/Profile models and operations:
  - `User`, `RefreshToken`, `PasswordResetToken`.
  - `register`, `login`, `logout`, `refreshToken`.
  - `forgotPassword`, `resetPassword`, `changePassword`.
  - `me`, `getMyProfile`, `updateMyProfile`.
  - Admin seed.

Not implemented yet:

- Course/Lesson/Enrollment business models and operations.
- REST upload routes.
- Production deployment.

These are intentionally left for later sprints.
