# Universal Application Engine — Architecture Overview

**Status:** Proposed architecture, pending review  
**First consumer:** AI Income Lab  
**Architecture style:** Cloud-first modular monolith with independently scalable API and worker processes  
**Not yet implemented:** All runtime components described below.

## 1. Goals and non-goals

### Goals
- Provide reusable, versioned platform capabilities to multiple independent applications.
- Support organizations/tenants, memberships, roles, service identities, and tenant-scoped resources.
- Offer durable asynchronous jobs, module registration, audit events, and integration contracts.
- Keep each consuming application independently deployable and able to retain its own domain database.
- Make tenant isolation testable and observable.

### Non-goals for the first release
- Replacing consumer application databases or authentication.
- A general-purpose arbitrary-code plugin marketplace.
- Kubernetes, microservices-per-module, or a bespoke AI model platform.
- Automatically migrating existing application data.
- Cross-application shared database tables.

## 2. Logical architecture

```text
                  Operators / Tenant Users
                           |
                    Web Control Plane
                       (Next.js)
                           |
                    Versioned API
                    (NestJS / TS)
                           |
       +-------------------+--------------------+
       |                   |                    |
   Identity &          Tenant /             Module
   Access              Policy               Registry
       |                   |                    |
       +-------------------+--------------------+
                           |
                  Application Services
              Jobs / Audit / Integration API
                           |
                PostgreSQL (Prisma 7)
                           |
                 Outbox + Job Dispatcher
                           |
                   Worker Process
                           |
                 External Integrations
                    /            \
             AI Income Lab    Other Apps

Optional infrastructure, introduced only when justified:
- Redis + BullMQ for distributed queue delivery and concurrency.
- S3-compatible private object storage for tenant-owned files.
- OpenTelemetry-compatible traces and centralized logs.
```

The API and worker are separate deployable processes from one modular codebase initially. This preserves clear runtime boundaries without premature microservice complexity.

## 3. Proposed technology choices

| Concern | Proposed choice | Reason / qualification |
|---|---|---|
| Language | TypeScript | Reuse the current project ecosystem |
| Admin/control UI | Next.js | Familiar frontend and deployment model |
| API | NestJS modular application | Explicit modules, guards, validation and dependency boundaries |
| Runtime | Supported Node.js LTS | Pin exact version after compatibility check |
| Primary database | PostgreSQL | Transactions, constraints and row-level security |
| ORM/migrations | Prisma 7 | Proposed; validate current compatibility before pinning |
| Queue | PostgreSQL outbox first; Redis/BullMQ when needed | Avoid adding infrastructure before delivery guarantees require it |
| Contracts | Zod schemas + OpenAPI | Runtime validation and generated client contracts |
| Tests | Vitest/Jest + integration tests | Unit, API, tenancy and worker recovery coverage |
| Hosting | Cloud-managed web/API/worker/database | Provider selection follows runtime, region, budget and operational constraints |
| Observability | Structured logs, metrics and OpenTelemetry | Correlation across API, jobs and integrations |

Versions are deliberately not pinned in this design document. Pin only after checking current supported releases and the selected hosting provider.

## 4. Core modules

1. **Identity:** human identities, external identity provider mapping, service principals and sessions.
2. **Tenancy:** organizations, memberships, tenant status, quotas and context resolution.
3. **Authorization:** role and resource permission checks; deny by default.
4. **Module registry:** metadata, capability declarations, version compatibility and enable/disable lifecycle. No arbitrary code loading in v1.
5. **Jobs:** idempotent submission, lifecycle, retry policy, cancellation and tenant-scoped status.
6. **Integrations:** versioned inbound/outbound contracts, credential references and adapter health.
7. **Audit:** append-oriented security and administrative events.
8. **Operations:** health, readiness, metrics, tracing, backup/restore and incident runbooks.

## 5. Data ownership

The Engine owns its platform records: tenants, memberships, service identities, module configuration, job metadata, integration registrations and platform audit events.

A consuming application owns its domain data and business rules. The Engine must not read or write a consumer's private tables directly. Integration occurs through authenticated, versioned APIs or SDK adapters.

## 6. Request and job context

Every authenticated request resolves a trusted context containing:
- actor identity (human or service principal),
- tenant ID,
- effective permissions,
- correlation/request ID.

Never trust a tenant ID supplied only in a request body or URL. Verify the actor's membership or service grant for the selected tenant on every request.

Every queued job stores an immutable, validated tenant ID, actor/service identity, contract version, correlation ID, idempotency key and minimal payload reference. The worker revalidates authorization and resource ownership before execution.

## 7. Reliability model

- Persist job intent before acknowledging submission.
- Use a transactional outbox or equivalent atomic persistence/dispatch pattern.
- Assume at-least-once delivery; handlers must be idempotent.
- Bound retries, execution time, payload size and per-tenant concurrency.
- Keep secrets out of job payloads and logs; store secret references instead.
- Preserve truthful terminal states; never report success when a provider is unavailable or an execution failed.

## 8. Deployment boundary

Deploy the control UI, API and worker as separately configurable cloud workloads. Use isolated development, preview/staging and production environments. Production secrets, databases, queues and object storage must not be shared with previews.

No production deployment is part of the current architecture phase.
