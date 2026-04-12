# Next Steps Plan

## Goal
Stabilize the current security fixes, clean up structure, and ship a safer, maintainable multi-tenant platform with clear rollout checkpoints.

## Current Context
- Branch: `feature/auth-and-cleanup`
- Security hardening already implemented for:
  - storefront tenant-bound writes (lead and tracking actions)
  - domain resolve internal protection
  - middleware security headers
  - newsletter token expiration/signature hardening
  - safer remote logo caching
- Repo currently has additional local changes not reverted in this plan.

## Phase 1: Merge and Stabilize (Immediate)
1. Merge `development` into this branch.
2. Resolve conflicts with priority on:
   - tenant isolation logic
   - auth/session flows
   - middleware behavior
3. Run baseline checks:
   - targeted lint on changed security files
   - smoke test auth, storefront lead submit, and domain resolution
4. Record final merged behavior in `docs/security-merge-notes.md`.

## Phase 2: Security Completion (Short Term)
1. Add rate limiting for public storefront actions:
   - lead submission
   - click tracking endpoints/actions
2. Add anti-automation control on lead form:
   - honeypot field or challenge strategy
3. Improve CSP policy from minimal baseline to route-aware policy.
4. Add audit logging for:
   - rejected cross-tenant attempts
   - invalid internal token usage in domain resolver.

## Phase 3: Architecture Reorganization (Incremental Refactor)
1. Create domain modules in `lib`:
   - `lib/security/*`
   - `lib/storage/*`
   - `lib/tenancy/*`
   - `lib/billing/*`
2. Split large action files into:
   - `queries.ts`
   - `mutations.ts`
   - `validators.ts`
   - `service.ts`
3. Keep route files thin:
   - input parsing only
   - delegate business rules to services.
4. Add import-boundary rules (lint/path aliases) to prevent cross-layer coupling.

## Phase 4: Data and Policy Hardening
1. Add DB constraints/indexes that reinforce tenant consistency where possible.
2. Review and document access model:
   - app-layer guards
   - optional RLS strategy (if adopted)
3. Validate all public/private route boundaries and cache policies.

## Phase 5: Test Coverage and Release Gate
1. Add integration tests for:
   - cross-tenant lead/analytics abuse attempts
   - domain resolve internal token protection
   - unsubscribe token expiration validation
2. Add regression checklist in CI:
   - lint/typecheck (tracked baseline)
   - security-sensitive test suite.
3. Define release gate:
   - no high-severity security findings open
   - security tests green.

## Deliverables
- `docs/NEXT_STEPS_PLAN.md` (this file)
- `docs/security-merge-notes.md` (post-merge)
- Security regression tests for storefront and token/domain flows
- Refactored service/module boundaries for core domains

## Owners and Order
1. Merge/Stabilize
2. Security completion
3. Architecture refactor
4. Data/policy hardening
5. Test coverage + release gate
