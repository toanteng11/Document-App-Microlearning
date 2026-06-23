# Database Migrations

Migration files should use an ordered timestamp prefix:

```text
YYYYMMDDHHmm-description.ts
```

Sprint 0 only defines the convention. Real migrations start when models are implemented.

Every migration should include:

- Purpose.
- Owner.
- Forward operation.
- Rollback or restore note.
- Staging dry-run evidence before production use.
