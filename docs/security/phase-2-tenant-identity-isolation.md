# Phase 2 — Tenant Identity and Isolation Foundation

**Status:** Design and contract foundation only; no runtime tenant authentication or database policy is enabled.
**Parent:** Phase 1 foundation PR #2 (CI green at commit `8bbef60`).
**Safety boundary:** No consumer application changes, database migrations, production secrets, or deployment.

## Objectives

Establish the security invariants and validated contracts that must exist before tenant-aware persistence or workflows are implemented.

## Non-negotiable invariants

1. Authentication identifies an actor; it does not by itself authorize access to a tenant.
2. Tenant IDs supplied by a request, job payload, header, or URL are selectors only. They are never authorization evidence.
3. Every operation requires an active tenant membership or narrowly scoped service grant for the requested action.
4. Missing, malformed, expired, revoked, or ambiguous context fails closed.
5. Workers verify job provenance and independently revalidate actor/service grant, tenant status, resource ownership, contract version, and idempotency before work.
6. PostgreSQL RLS is defense in depth. The application authorization layer remains mandatory.
7. No production schema, RLS policy, identity provider, or consumer integration is enabled by this phase.

## Trust-boundary model

```text
Untrusted request
      |
      v
Authentication adapter ---> verified actor identity
      |
      v
Tenant selector (untrusted)
      |
      v
Membership / service-grant lookup
      |
      v
Action + resource authorization
      |
      v
Trusted request context
      |
      +----> API application services
      |
      +----> Transaction-scoped persistence
      |
      +----> Signed/validated job envelope
                    |
                    v
      Authenticate producer / verify integrity
                    |
                    v
             Worker revalidation
```

## Proposed contracts

These are dependency-free TypeScript shapes for later runtime validation. They are not authentication tokens and must never be accepted directly from an untrusted client as trusted context.

```ts
export type ActorRef =
  | { type: "user"; id: string }
  | { type: "service"; id: string };

export interface TenantSelector {
  tenantId: string;
}

export interface TrustedTenantContext {
  readonly tenantId: string;
  readonly actor: Readonly<ActorRef>;
  readonly membershipId?: string;
  readonly permissions: readonly string[];
  readonly correlationId: string;
  readonly issuedAt: string;
  readonly expiresAt: string;
}

export interface TenantJobEnvelope<TPayload = unknown> {
  readonly contractVersion: 1;
  readonly jobId: string;
  readonly tenantId: string;
  readonly actor: Readonly<ActorRef>;
  readonly correlationId: string;
  readonly idempotencyKey: string;
  readonly issuer: { readonly serviceId: string; readonly audience: string; readonly keyId: string };
  readonly issuedAt: string;
  readonly expiresAt: string;
  readonly payload: TPayload;
}
```

Implementations must validate these fields at runtime, reject unknown/unsafe payloads where appropriate, and derive `TrustedTenantContext` only after authorization. A TypeScript type is not a security boundary. The `issuer` metadata is descriptive, not proof: the envelope must be protected by an authenticated producer-to-queue channel and an integrity mechanism (for example, a signature or authenticated message transport) that binds every security-relevant field, including tenant, actor, audience, expiry, contract version, idempotency key and payload. Workers must verify the expected issuer/audience, key identity, integrity and expiry before using `actor`; then re-check current membership/grant and resource authorization. Queue write permission alone must never let a publisher impersonate another authorized actor. Reject missing, invalid, expired, replayed or unknown-key provenance; support key rotation and revocation.

## Membership and grant lifecycle

- Membership states: pending, active, suspended, revoked.
- Only active memberships authorize tenant-user operations.
- Service grants are scoped by tenant, resource/action, audience and expiry.
- Revocation must take effect on subsequent API requests and queued job execution.
- Cache entries must have explicit bounded lifetimes and revocation behavior; stale positive authorization must not silently survive revocation.

These are design states, not persisted enums yet.

## Persistence isolation requirements

Before any tenant table is introduced:

- Define tenant-owned versus platform-owned entities.
- Include non-null tenant keys on tenant-owned records.
- Add tenant-aware unique constraints and foreign keys.
- Use transaction-local tenant context with a dedicated restricted database role.
- Verify pool reuse does not leak tenant context.
- Prove RLS behavior for ORM, raw SQL, background jobs and admin paths.
- Never give the runtime role RLS bypass privileges.

No schema or migration is included in this PR.

## Release-blocking test matrix

| Scenario | Expected result |
|---|---|
| Missing tenant selector | Reject |
| Forged tenant ID without membership | Reject |
| Suspended/revoked membership | Reject |
| Permission absent for action | Reject |
| Cross-tenant resource reference | Reject |
| Expired service grant | Reject |
| Revoked grant on queued job | Reject at execution |
| Replayed idempotency key | Return prior safe outcome; no duplicate side effect |
| Pooled connection reused across tenants | No context leakage |
| Raw SQL bypass attempt | RLS blocks unauthorized rows |
| Invalid/unknown job contract version | Reject before execution |
| Missing, forged, expired or wrong-audience job provenance | Reject before actor lookup/use |
| Queue publisher tries to claim another actor | Reject; producer identity must be authenticated |
| Tenant context embedded by untrusted client | Ignore/reject; reconstruct from trusted auth |

## Delivery sequence

1. Review and version contract shapes.
2. Select an OIDC integration strategy only after current provider requirements and maintained library support are verified.
3. Add identity-to-tenant membership service with deny-by-default tests.
4. Add adversarial authorization tests before persistence integration.
5. Evaluate PostgreSQL RLS + Prisma transaction/pool behavior in an isolated test environment.
6. Only then propose tenant schema/migration in a separately reviewed change.

## Explicit non-goals

- No AI Income Lab code/schema/auth changes.
- No production migration or RLS activation.
- No automatic tenant provisioning.
- No external workflow dispatch.
- No deployment or live credentials.
