# Technical Specification: Controle Autos

## 1. Overview
**Controle Autos** is a multi-tenant B2B SaaS platform designed for Brazilian vehicle dealerships (revendas). It focuses on inventory management, digital presence (storefronts), lead capture (CRM), and AI-assisted content generation.

The platform utilizes a modern, performance-oriented stack on Next.js 16, ensuring secure tenant isolation through subdomain-based routing.

---

## 2. Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16 (React 19) |
| **Authentication** | Better Auth v1.5+ (Drizzle Adapter) |
| **Database** | PostgreSQL (Neon) with Drizzle ORM |
| **Styling** | Vanilla CSS + Component-based design |
| **Storage** | Cloudflare R2 (S3-compatible) |
| **Infrastructure** | Vercel (Edge Runtime & Serverless) |
| **Integrations** | Resend (Email), Asaas (Payments), OpenAI (AI Texts), APIPlacas (Plate Lookup) |

---

## 3. Architecture & Multi-Tenancy

### Subdomain Routing
The platform employs a centralized `middleware.ts` to handle multi-tenant isolation:
- **Dashboard Hub**: `app.localhost:3000` (or `app.controle.autos`) rewrites to `/platform` routes.
- **Tenant Showcase**: `<tenant-slug>.localhost:3000` rewrites to `/s/<tenant-slug>`.
- **Marketing Site**: The root domain serves the landing page and general marketing content.

### Tenant Isolation
Data isolation is strictly enforced at the application level. Every database query involving business logic filters by `tenantId`.

---

## 4. Authentication & Security

### Better Auth Integration
The project was recently migrated and stabilized using **Better Auth**, replacing legacy providers.
- **Provider**: Email and Password.
- **Security Features**:
  - **Email Verification**: Required before full access.
  - **Two-Factor Authentication (2FA)**: TOTP support with separate table persistence (`two_factor`).
  - **Password Reset**: Automated flows via Resend.
- **Persistence**: Auth data (Users, Sessions, Accounts, 2FA) is managed through the Drizzle Adapter in `db/schema/auth-schema.ts`.

### Cross-Context Utility
To solve browser/server dependency conflicts (e.g., `postgres` modules being loaded on the client), pure logic like URL construction was isolated in specialized utilities (`lib/tenant/url-builder.ts`).

---

## 5. Domain Model (Core Tables)

### Tenants (`tenants.ts`)
The root of the platform. Stores dealership metadata, plan tiers (Lite, Elite, Pro), credit balances, and branding configurations.

### Vehicles (`vehicles.ts`)
Stores inventory data. Includes a multi-step registration wizard (Wizard) that only persists a record once all mandatory fields are verified.

### Leads (`leads.ts`)
CRM module capturing customer interest from tenant storefronts (WhatsApp clicks, contact forms). Statuses: `new`, `in_progress`, `converted`, `lost`.

### Credit Ledger (`credit-ledger.ts`)
Tracks AI and API usage. Operations (like AI text generation) debit credits from the tenant's balance.

---

## 6. Infrastructure & Integrations

### Data Storage (R2)
Vehicle photos and dealership assets are stored on **Cloudflare R2**, allowing for high performance and cost-effective object storage via the S3 SDK.

### External APIs
- **API Placas**: Real-time lookup of Brazilian vehicle data via license plate.
- **Asaas**: Management of dealership subscriptions and credit top-ups.
- **OpenAI**: Generation of commercial descriptions based on vehicle specs.

---

## 7. Deployment Configuration
The platform is optimized for **Vercel**.
- **Required Env Vars**: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `R2_ACCESS_KEY_ID`, `RESEND_API_KEY`, etc.
- **Edge Compatibility**: Middleware is designed to run on Vercel Edge for low-latency routing decisions.

---
_Document Version: 1.1 — Updated April 2026_
