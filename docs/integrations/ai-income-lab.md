# AI Income Lab — Integration Boundary

**Status:** Proposed; no integration code has been written.  
**Consumer:** `adilparsh-code/ai-income-lab`  
**Rule:** AI Income Lab remains an independent product and system of record for its existing domain.

## 1. Verified baseline from repository inspection

The inspected AI Income Lab `main` snapshot was commit `7fd28002ed5378d84c6c64761e782b97155657ce` (2026-12-04).

Repository evidence observed:
- Next.js / TypeScript application.
- PostgreSQL with Prisma 7 migration/runtime path.
- Existing `JobRun` and `WorkflowRun` persistence.
- Existing `runJob()` job runner and `executeWorkflow()` workflow orchestration surface.
- Existing Ruflo-related workflow boundary.
- Admin authentication is explicitly documented in `src/lib/agency/admin-auth.ts` as a single-admin model; there is no public signup or general user account model in that inspected implementation.
- The database operations runbook explicitly says multi-tenant `User` / `Session` / `ownerId` / `tenantId` models are absent from that schema.

This is a repository snapshot, not a claim that no later branch or PR has changed these facts. Re-inspect the target commit and relevant open PRs before implementation.

## 2. Ownership boundary

| Capability/data | Owner |
|---|---|
| Engine tenants and memberships | Universal Engine |
| Engine service identities and grants | Universal Engine |
| Engine module registrations | Universal Engine |
| Engine-side integration metadata | Universal Engine |
| AI Income Lab opportunities, products and business workflows | AI Income Lab |
| AI Income Lab JobRun / WorkflowRun records | AI Income Lab, unless a future reviewed migration explicitly changes ownership |
| AI Income Lab existing admin session/auth | AI Income Lab until a separately approved identity integration |

No shared database, direct Prisma client sharing, cross-repository imports, or direct writes to AI Income Lab tables.

## 3. Incremental integration sequence

### Step A — Discovery only
- Confirm exact AI Income Lab commit, API route conventions, current job payload types, workflow status semantics and current open security/SSO PR outcomes.
- Identify a safe read-only health/capability endpoint or adapter seam.
- Do not infer that `describeWorkflowBoundary()` is an externally secured API; it is an application code boundary until exposed and authenticated.

### Step B — Read-only adapter
- Engine stores a named integration registration and a secret reference.
- Adapter authenticates to an explicitly approved AI Income Lab endpoint.
- Read health/capability metadata only.
- Apply timeouts, bounded retries, rate limits and redacted logs.
- Verify tenant-to-AI-Income-Lab ownership mapping before exposing tenant-specific data.

### Step C — One non-destructive workflow
- Select a workflow that has no external side effects or irreversible action.
- Define a versioned request/response schema and idempotency key.
- Preserve AI Income Lab's existing job/workflow execution and audit behavior.
- Compare observed statuses and correlation IDs; do not duplicate execution.

### Step D — Approved write operations
- Only after explicit product/security review.
- Require scoped service credentials, tenant/resource authorization, idempotency, audit events and rollback/compensation behavior.
- Human approval remains required wherever AI Income Lab currently requires it.

## 4. Initial contract proposal

Illustrative contract shape; not an existing API:

```ts
type IntegrationContext = {
  tenantId: string;
  integrationId: string;
  actor: { type: "user" | "service"; id: string };
  correlationId: string;
};

type CapabilityResponse = {
  contractVersion: "1";
  capabilities: string[];
  health: "healthy" | "degraded" | "unavailable";
};

type WorkflowRequest<T> = {
  contractVersion: "1";
  idempotencyKey: string;
  correlationId: string;
  payload: T;
};
```

The adapter must validate every field at runtime. Tenant context is resolved from the authenticated Engine grant, not trusted from the caller's payload.

## 5. Rollback

Disable the Engine integration registration and revoke its service credential. AI Income Lab continues its existing standalone workflow path. No database rollback should be needed because this phase adds no consumer database schema changes.

## 6. Explicit prohibitions

- Do not replace AI Income Lab's admin auth as a side effect of integration.
- Do not migrate its database to Engine-owned PostgreSQL.
- Do not create duplicate job/workflow tables in AI Income Lab.
- Do not invoke live workflows during contract tests.
- Do not merge or alter AI Income Lab PRs as part of this project.
