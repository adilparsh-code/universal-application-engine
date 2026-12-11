# Tenant Isolation and Security Model

**Status:** Required design baseline; implementation pending.  
**Security posture:** deny by default, least privilege, explicit tenant context.

## 1. Threat model

Assume a malicious or compromised tenant user may:
- replace tenant, organization, resource or job IDs in requests;
- replay requests or idempotency keys;
- submit malformed or oversized payloads;
- attempt cross-tenant access through API, worker, file, export or audit paths;
- exploit stale memberships or revoked credentials;
- trigger high-cost jobs to exhaust shared resources.

The design must also account for operator mistakes, leaked service credentials and queue redelivery.

## 2. Tenant context

Resolve tenant context only after authenticating the actor. Validate active membership or service grant for the requested tenant and the specific action. A request-provided tenant identifier is a selector, not proof of authorization.

Propagate a signed/validated internal context to services and workers. Never accept a serialized tenant context from an untrusted client as authoritative.

## 3. Database isolation

Initial proposal: shared PostgreSQL database with tenant-scoped rows and PostgreSQL Row-Level Security (RLS) for tenant-owned tables.

Required safeguards:
- Every tenant-owned row has a non-null tenant key and appropriate composite uniqueness/foreign-key constraints.
- Set tenant context transaction-locally; avoid connection-pool session leakage.
- Use a restricted application database role that cannot bypass RLS.
- Define explicit policies for read, insert, update and delete.
- Keep cross-tenant platform administration on a separately authenticated, audited path.
- Test raw SQL, background jobs, exports and administrative endpoints, not only ORM query filters.

RLS is defense in depth, not a substitute for application authorization. Validate Prisma connection pooling and transaction behavior before enabling policies in production.

## 4. Authorization

Use explicit permissions scoped to tenant and resource. Roles are bundles of permissions, not implicit global authority. Service principals receive narrow, revocable grants. Privileged support/operator access requires explicit elevation, reason capture and audit logging.

## 5. Jobs and workers

Persist tenant ID, actor/service principal, resource references, contract version, correlation ID and idempotency key with each job. On execution:
1. Validate the job envelope.
2. Re-establish tenant-scoped database context.
3. Re-check grant and resource ownership.
4. Apply per-tenant concurrency and rate limits.
5. Execute idempotently.
6. Record a redacted outcome and audit event.

Never treat queue possession as authorization.

## 6. Files and secrets

Private object paths must be tenant-scoped and authorization checked on every signed URL issuance. Use short-lived URLs and prevent path traversal. Store provider credentials in a secret manager; database records contain references and metadata only. Never return secret values to the browser or write them into logs/jobs.

## 7. Required release-blocking tests

- Tenant A cannot read, update, delete or infer Tenant B resources.
- Tenant A cannot retrieve Tenant B job status, logs, exports or files.
- Forged tenant IDs in body, path, headers and queue envelopes are rejected.
- Revoked memberships/service grants stop future requests and queued execution.
- Cross-tenant references fail even when the resource ID is valid.
- Concurrent pooled connections do not leak tenant context.
- Raw SQL and background workers remain subject to isolation.
- Platform operator access is separate, least-privilege and audited.
- Rate limits and quotas cannot be bypassed by changing tenant identifiers.

No production tenant data should be introduced until these tests pass against a representative isolated environment.
