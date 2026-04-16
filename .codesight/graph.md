# Dependency Graph

## Most Imported Files (change these carefully)

- `db\schema\tenants.ts` — imported by **11** files
- `lib\resend\client.ts` — imported by **9** files
- `app\platform\(dashboard)\vehicles\actions.ts` — imported by **7** files
- `app\platform\(auth)\onboarding\actions.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` — imported by **6** files
- `db\schema\enums.ts` — imported by **6** files
- `app\platform\(dashboard)\vehicles\actions-ai.ts` — imported by **5** files
- `db\schema\vehicles.ts` — imported by **5** files
- `app\platform\(dashboard)\leads\actions.ts` — imported by **4** files
- `app\platform\(dashboard)\vehicles\[id]\qr\format-helpers.ts` — imported by **4** files
- `db\schema\auth-schema.ts` — imported by **4** files
- `app\platform\(dashboard)\analytics\actions.ts` — imported by **3** files
- `app\platform\(dashboard)\credits\actions.ts` — imported by **3** files
- `app\platform\(dashboard)\settings\domains-actions.ts` — imported by **3** files
- `app\platform\(dashboard)\vehicles\[id]\qr\qr-svg.tsx` — imported by **3** files
- `app\platform\admin\tenants\actions.ts` — imported by **3** files
- `app\s\[slug]\actions.ts` — imported by **3** files
- `app\s\[slug]\store-unavailable.tsx` — imported by **3** files
- `db\schema\auth-schema.ts` — imported by **3** files
- `themes\default\actions.ts` — imported by **3** files
- `themes\default\store-unavailable.tsx` — imported by **3** files

## Import Map (who imports what)

- `db\schema\tenants.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\billing-events.ts`, `db\schema\credit-ledger.ts`, `db\schema\index.ts` +6 more
- `lib\resend\client.ts` ← `lib\resend\send-lead-notification.ts`, `lib\resend\send-newsletter.ts`, `lib\resend\send-payment-confirmed.ts`, `lib\resend\send-plan-changed.ts`, `lib\resend\send-reset-password.ts` +4 more
- `app\platform\(dashboard)\vehicles\actions.ts` ← `app\platform\(dashboard)\vehicles\new\steps\StepReview.tsx`, `app\platform\(dashboard)\vehicles\page.tsx`, `app\platform\(dashboard)\vehicles\[id]\detail-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\edit\page.tsx`, `app\platform\(dashboard)\vehicles\[id]\page.tsx` +2 more
- `app\platform\(auth)\onboarding\actions.ts` ← `app\platform\(auth)\onboarding\steps\step-branding.tsx`, `app\platform\(auth)\onboarding\steps\step-communication.tsx`, `app\platform\(auth)\onboarding\steps\step-communication.tsx`, `app\platform\(auth)\onboarding\steps\step-context.tsx`, `app\platform\(auth)\onboarding\steps\step-profile.tsx` +1 more
- `app\platform\(dashboard)\vehicles\[id]\qr\types.ts` ← `app\platform\(dashboard)\vehicles\[id]\qr\pdf-viewer.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\qr-print-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\classico.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\etiqueta.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\index.ts` +1 more
- `db\schema\enums.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\credit-ledger.ts`, `db\schema\index.ts`, `db\schema\leads.ts` +1 more
- `app\platform\(dashboard)\vehicles\actions-ai.ts` ← `app\components\credit-badge.tsx`, `app\platform\(dashboard)\credits\page.tsx`, `app\platform\(dashboard)\vehicles\new\steps\StepOptions.tsx`, `app\platform\(dashboard)\vehicles\[id]\ai-actions-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\page.tsx`
- `db\schema\vehicles.ts` ← `db\schema\ai-generated-texts.ts`, `db\schema\analytics-events.ts`, `db\schema\index.ts`, `db\schema\leads.ts`, `types\vehicles.ts`
- `app\platform\(dashboard)\leads\actions.ts` ← `app\components\lead-badge.tsx`, `app\platform\(dashboard)\leads\lead-detail-modal.tsx`, `app\platform\(dashboard)\leads\lead-row.tsx`, `app\platform\(dashboard)\leads\page.tsx`
- `app\platform\(dashboard)\vehicles\[id]\qr\format-helpers.ts` ← `app\platform\(dashboard)\vehicles\[id]\qr\qr-print-client.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\classico.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\etiqueta.tsx`, `app\platform\(dashboard)\vehicles\[id]\qr\templates\vitrine.tsx`
