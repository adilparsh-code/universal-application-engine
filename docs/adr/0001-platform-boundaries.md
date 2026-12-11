# ADR 0001 — Independent Platform and Consumer Boundaries

- **Status:** Proposed
- **Date:** 2026-12-11
- **Decision owners:** Project maintainers
- **Scope:** Universal Application Engine and first consumer AI Income Lab

## Context

AI Income Lab already contains application-specific business workflows, durable job/workflow persistence, Ruflo-related orchestration and single-admin authentication. It is not currently a multi-tenant platform in the inspected main snapshot. Converting that application in place would couple platform foundations to a live product and increase migration/security risk.

## Decision

1. Build Universal Application Engine in its own repository.
2. Start with a modular monolith; deploy API and worker as separate processes when operationally required.
3. Engine owns tenant, membership, platform identity/grants, module registration and integration metadata.
4. AI Income Lab retains ownership of its business domain, existing database, job/workflow records and current authentication until separately reviewed.
5. Integrate through versioned, authenticated adapters; never through a shared database.
6. Introduce tenant-aware write operations only after a read-only adapter and a non-destructive workflow are verified.
7. Require explicit review for production migrations, deployments, identity changes and side-effecting workflows.

## Consequences

Positive:
- Existing applications remain independently deployable.
- Engine contracts can be tested without changing consumer internals.
- Rollback can disable an adapter without reversing consumer data migrations.

Trade-offs:
- Identity mapping and service-to-service authentication need deliberate design.
- Some metadata may be duplicated across systems until integration contracts are stable.
- A separate platform introduces operational and hosting cost.

## Rejected alternatives

- **Turn AI Income Lab into the Engine:** rejected because its current single-admin/product-specific architecture and data ownership do not establish a reusable multi-tenant foundation.
- **Share one database across all apps:** rejected because it weakens ownership boundaries and increases cross-tenant blast radius.
- **Microservices from day one:** rejected as unnecessary operational complexity before module boundaries and scale are proven.
