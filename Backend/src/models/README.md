# Model Convention

Model files must follow this naming style:

```text
User.model.ts
Course.model.ts
RefreshToken.model.ts
PasswordResetToken.model.ts
```

## Field Rules

| Rule    | Description                                              |
| ------- | -------------------------------------------------------- |
| Naming  | Persisted fields follow snake_case to match BA documents |
| IDs     | MongoDB `_id` is the primary identifier                  |
| Dates   | Store UTC dates                                          |
| Enums   | Keep enum values aligned with GraphQL and BA docs        |
| Indexes | Declare only indexes that are documented or reviewed     |

## Scope

Sprint 0 intentionally does not implement the 13 production models. Sprint 1 starts with:

- `User.model.ts`
- `RefreshToken.model.ts`
- `PasswordResetToken.model.ts`
