# Registration & Onboarding Flow

## Goal

User signs up, creates their dealership (tenant), and lands on the dashboard ready to add vehicles.
Billing/plan selection is deferred — every new tenant starts on a free trial.

---

## Current state

- Login page exists (`/login`) — Supabase `signInWithPassword`, bare-bones
- No signup page
- No tenant creation UI — dev tenant is created via seed script
- `getTenant()` assumes user already has a tenant

---

## Flow

```
Signup (/signup)
  email + password + name
  → Supabase signUp
  → redirect to /onboarding

Onboarding (/onboarding)
  Step 1 — Dados da loja
    businessName *
    slug * (auto-suggested from businessName, editable, unique check)
    phoneWhatsapp *
    email (pre-filled from auth)

  Step 2 — Personalizar (optional, can skip)
    logoUrl (upload)
    primaryColor (color picker)

  → insert into tenants (planTier: 'elite', subscriptionStatus: 'trialing')
  → redirect to /vehicles (dashboard)

Login (/login)
  email + password
  → if no tenant → redirect to /onboarding
  → if has tenant → redirect to /vehicles
```

---

## Pages to create

| Route | What |
|---|---|
| `/signup` | Email + password + name form |
| `/onboarding` | 1-2 step tenant creation |

Both under `app/platform/(auth)/`.

---

## Key decisions

- **Plan**: all new tenants start as `elite` + `trialing` — no plan picker in signup. Billing comes in Phase 7.
- **Slug validation**: check uniqueness + reserved list (app, www, api, admin, etc. from middleware).
- **Onboarding guard**: dashboard middleware checks if user has a tenant. No tenant → redirect to `/onboarding`.
- **CNPJ, address**: not required at signup — user fills later in `/settings`.

---

## Out of scope (Phase 7)

- Plan selection UI
- Stripe/payment integration
- Subscription lifecycle (trial → active → cancelled)
- Credit allocation per plan
