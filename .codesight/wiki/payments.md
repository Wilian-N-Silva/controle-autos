# Payments

> **Navigation aid.** Route list and file locations extracted via AST. Read the source files listed below before implementing or modifying this subsystem.

The Payments subsystem handles **1 routes** and touches: auth, payment.

## Routes

- `POST` `/api/webhooks/asaas` → out: { error } [auth, payment]
  `app/api/webhooks/asaas/route.ts`

## Source Files

Read these before implementing or modifying this subsystem:
- `app/api/webhooks/asaas/route.ts`

---
_Back to [overview.md](./overview.md)_