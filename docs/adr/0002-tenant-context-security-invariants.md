# ADR 0002 — Tenant Context and Isolation Invariants

- **Status:** Proposed; implementation not authorized by this ADR.
- **Date:** 2026-12-12
- **Scope:** Universal Application Engine only.

## Context

The Engine is intended to host multiple tenants and integrate with independent consumer applications. Tenant isolation failures can expose data across customers. Request-supplied tenant identifiers are untrusted and cannot establish authorization.

## Decision

1. Authenticate the actor independently of tenant selection.
2. Resolve tenant access using an active membership or scoped, revocable service grant.
3. Create trusted tenant context only inside the server after authorization.
4. Require explicit permissions for action and resource; deny by default.
5. Re-check authorization for queued jobs at execution time.
6. Treat PostgreSQL RLS as defense in depth, with a restricted runtime DB role and transaction-local context.
7. Require adversarial tests for API, ORM, raw SQL, connection pools and workers before any production tenant data is stored.

## Consequences

- Tenant context needs a clear lifecycle, expiry and revocation strategy.
- Worker execution cannot rely on possession of a queue message as authorization.
- Pooling and transaction semantics must be proven before selecting a concrete RLS implementation.
- Membership and service-grant persistence models must be reviewed before schema migrations.

## Rejected shortcuts

- Trusting tenantId from request bodies or headers.
- Global admin credentials reused as tenant credentials.
- Treating TypeScript types or ORM filters alone as isolation.
- Enabling RLS in production before isolated integration tests prove the exact database role and transaction behavior.

## Rollout gate

This ADR permits design and contract work only. Runtime auth, database schema, migrations, external identity-provider setup, deployment and consumer integration require separate implementation review and explicit approval.
