# Implementation Plan and Release Gates

**Status:** Proposed plan. Progress is not implementation completion.  
**Current phase:** Phase 1 — executable TypeScript workspace foundation (PR #2; CI green on commit `8bbef60`).

## Phase 0 — Foundation and discovery

Deliverables:
- Separate repository and documented ownership boundary.
- Architecture overview, AI Income Lab adapter boundary, tenant threat model and ADR.
- Confirm AI Income Lab current baseline and inspect relevant open PRs before integration.
- Select exact runtime/hosting/database versions after compatibility and cost review.

Exit gate:
- Architecture reviewed.
- Data ownership matrix approved.
- No unresolved contradiction with AI Income Lab's current auth, workflow or migration design.

## Phase 1 — Engineering foundation

Deliverables:
- TypeScript workspace and lint/typecheck/test/build CI.
- API and worker application skeleton.
- Shared runtime-validated contracts and OpenAPI.
- Environment validation, health/readiness and structured redacted logging.
- Dependency pinning and automated security/dependency checks.

Exit gate:
- Clean CI from a clean checkout.
- No secrets in repository or client bundle.
- Reproducible local and preview setup.

## Phase 2 — Identity and tenancy

Deliverables:
- Tenant, membership, service principal and grant model.
- Authentication integration using a maintained OIDC implementation where appropriate.
- Permission model and tenant context resolution.
- PostgreSQL RLS design, migration review and adversarial isolation tests.

Exit gate:
- All tenant isolation tests pass, including pooled DB connections, raw SQL and worker paths.
- Revocation and audit behavior verified.
- No production migration without explicit approval.

## Phase 3 — Durable job platform

Deliverables:
- Job submission/status/cancel contracts.
- Transactional outbox and worker dispatch.
- Idempotency, bounded retries, timeouts, cancellation and per-tenant quotas.
- Honest terminal states and failure/recovery observability.

Exit gate:
- Duplicate delivery and worker restart tests pass.
- No cross-tenant job access.
- Failure modes and operational runbooks reviewed.

## Phase 4 — AI Income Lab adapter

Deliverables:
- Read-only integration health/capability adapter.
- Versioned contract and contract tests.
- One non-destructive workflow integration after review.
- Rollback and credential revocation procedure.

Exit gate:
- Existing AI Income Lab behavior unchanged when adapter is disabled.
- No shared database access.
- Regression tests pass on both sides.
- Security and product owner approve any write capability.

## Phase 5 — Controlled cloud pilot

Deliverables:
- Isolated staging and production infrastructure.
- Monitoring, alerting, backup/restore test, rate/cost limits and incident runbooks.
- Limited pilot tenant onboarding and release checklist.

Exit gate:
- Security sign-off, restore evidence, SLO/alert thresholds and rollback drill.
- Explicit production approval.

## Phase 6 — Additional consumers and modules

Only after pilot evidence:
- Add a second independent demo consumer to prove reusability.
- Publish a versioned SDK.
- Add module lifecycle and compatibility policy.
- Consider billing, usage metering and self-service onboarding after authorization and isolation are mature.

## Progress reporting rule

A phase is complete only when its artifacts exist, CI/test evidence is linked, acceptance criteria pass and the gate is reviewed. A design document or open PR alone is not a completed phase.
