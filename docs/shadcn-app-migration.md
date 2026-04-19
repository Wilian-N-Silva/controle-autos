# shadcn/ui app migration summary

## What changed

- Added a shadcn/ui foundation with `components.json`, a `cn` utility, and reusable primitives under `app/components/ui`.
- Replaced the global theme foundation with Controle.autos semantic tokens from the migration PRD, including light and dark mode mappings.
- Preserved legacy `nocturne` Tailwind color aliases so unmigrated screens and marketing surfaces do not break during the incremental migration.
- Migrated the shared app button compatibility layer to the shadcn button primitive while preserving the existing `app/components/button` API.
- Migrated the shared modal wrapper to the shadcn/Radix dialog primitive.
- Updated the authenticated dashboard and admin shells to use tokenized app surfaces, responsive content containers, and mobile bottom navigation.
- Normalized shared app notices, badges, notification dropdown, vehicle cards, vehicle filters, lead filters, lead table, and settings tabs with semantic tokens.

## Intentionally left untouched

- Marketing pages and storefront theme files were not migrated.
- Business logic, server actions, route structure, database code, and payment/auth integrations were not changed.
- Deep form-by-form rewrites were deferred where existing forms still work; the new primitives are now available for incremental replacement.
- Existing lint warnings unrelated to this migration were not cleaned up.

## Responsive considerations handled

- Dashboard and admin layouts now use mobile-safe padding, scroll containers, and bottom navigation below the large breakpoint.
- Header actions wrap on small screens.
- Vehicle filters stack on mobile and use responsive grid columns for vehicle cards.
- Lead filters stack on mobile, and lead tables use an overflow-safe shadcn table wrapper.
- Settings tabs scroll horizontally instead of squeezing or overflowing.
- Dialog content is constrained to the viewport height and width.

## Follow-up recommendations

- Migrate remaining auth/onboarding/settings forms to `Input`, `Textarea`, `Label`, `Select`, `Checkbox`, and `Switch`.
- Replace remaining hardcoded status classes in admin, billing, finance, AI, and vehicle wizard surfaces with `Badge` variants and semantic tokens.
- Add a persisted light/dark theme toggle if users should be able to choose theme mode manually.
- Address the existing lint warnings and dependency audit findings in separate maintenance work.
