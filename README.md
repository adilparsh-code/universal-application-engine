# Universal Application Engine

A cloud-first, multi-tenant SaaS foundation intended to provide reusable platform capabilities to independent applications.

## Project status

**Stage:** Phase 1 workspace foundation implemented; Phase 2 tenant-isolation design in review  
**Runtime implementation:** API/worker skeleton and shared health contract are implemented on `feat/phase-1-typescript-foundation`; clean CI passed at commit `8bbef60`. No production runtime or tenant authentication is deployed.  
**First integration target:** AI Income Lab  
**Repository policy:** This project is independent. Existing applications remain independently deployable and retain ownership of their current data and business logic.

## Design principles

1. Establish explicit service and data ownership before implementation.
2. Prefer versioned contracts and adapters over shared databases.
3. Enforce tenant context at every API, persistence, job, file, and audit boundary.
4. Reuse existing application capabilities through integration contracts; do not duplicate them prematurely.
5. Keep production changes, migrations, and deployment behind explicit review and approval.
6. Prove reliability and isolation with automated tests before expanding scope.

## Initial documentation

- [Architecture](docs/architecture/overview.md)
- [AI Income Lab integration boundary](docs/integrations/ai-income-lab.md)
- [Security and tenancy model](docs/security/tenant-isolation.md)
- [Phased implementation plan](docs/roadmap/implementation-plan.md)
- [Architecture decisions](docs/adr/0001-platform-boundaries.md)

These documents describe the proposed design, not completed implementation or verified production behavior.
