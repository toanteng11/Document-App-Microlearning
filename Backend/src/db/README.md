# Database Foundation

Sprint 0 defines the database conventions only. Business collections are implemented in later sprints.

## Environment Strategy

| Environment | Database                                              |
| ----------- | ----------------------------------------------------- |
| Local/dev   | `microlearning_dev` on MongoDB Atlas or local MongoDB |
| Test        | `microlearning_test` or isolated test database        |
| Staging     | `microlearning_staging`                               |
| Production  | `microlearning_prod`                                  |

`MONGODB_URI` is the only runtime source for database connection. Never commit real credentials.

## Folder Convention

| Folder               | Purpose                               |
| -------------------- | ------------------------------------- |
| `src/models/`        | Mongoose model definitions            |
| `src/db/migrations/` | Versioned migration scripts           |
| `src/db/seeds/`      | Local/dev seed scripts                |
| `tests/fixtures/`    | Test fixtures and sample input/output |

## Rules

- Use snake_case fields to match the BA data model.
- Keep business rules in services, not model hooks.
- Keep index definitions traceable to `BA-Documents/02-data-model/Database-Indexes-And-Queries.md`.
- Do not reset production with seed scripts.
- Test code must not connect to production databases.
