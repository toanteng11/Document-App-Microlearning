# Payments Module

Owns the MVP mock checkout boundary for paid course enrollment.

Current Sprint 0 implementation keeps payment sessions in memory so frontend and backend can verify the GraphQL contract from the updated BA. The production implementation must replace this store with the `payment_sessions` MongoDB collection and create/reactivate real `enrollments` in a transaction.
