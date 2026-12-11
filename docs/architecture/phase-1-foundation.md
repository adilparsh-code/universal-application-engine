# Phase 1 — Executable foundation

## Delivered scaffold

- pnpm workspace with separate API, worker and shared-contract packages.
- Strict shared TypeScript compiler defaults.
- Dependency-light Node HTTP API with a minimal /health endpoint.
- Idle worker entry point; no queue consumer is started.
- Versioned shared health contract.
- GitHub Actions workflow for workspace install, typecheck and build.
- Environment template contains no credentials.

## Deliberate non-goals

This foundation does not yet implement authentication, tenant resolution, database access,
tenant row-level security, job persistence, a queue, billing, or a production deployment.
No tenant context is accepted from unauthenticated request input.

NestJS, PostgreSQL/Prisma, Redis/BullMQ and the cloud provider remain adoption decisions.
They will be selected only after runtime compatibility, operating-cost and security
requirements are validated. No database schema or migration is introduced in this phase.

## Local validation

Run:

    corepack enable
    pnpm install
    pnpm typecheck
    pnpm build

CI results must be green before this branch is considered merge-ready.
