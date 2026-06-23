# Backend Test Convention

Tests run with `NODE_ENV=test` and must use isolated test configuration.

## Folders

| Folder         | Purpose                                             |
| -------------- | --------------------------------------------------- |
| `unit/`        | Pure functions, env validation, services without DB |
| `integration/` | Express/GraphQL app integration tests               |
| `fixtures/`    | Reusable test data                                  |

## Rules

- Do not use production credentials in tests.
- Do not depend on a developer's MongoDB Atlas data unless the test is explicitly marked as a manual smoke check.
- Keep integration tests deterministic.
- Prefer testing API contract shape instead of internal implementation details.
