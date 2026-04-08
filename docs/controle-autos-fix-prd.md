# Controle.autos — Fix PRD

## Context
This document consolidates a set of bugs, UX fixes, billing issues, data consistency problems, and small product improvements identified in the current Controle.autos project.

The goal is to give the implementation agent a clear and compact guide to ship a fix-focused iteration without changing the broader product architecture.

## Objective
Stabilize the current experience by fixing broken flows, closing billing loopholes, improving lead handling, refining admin/store behavior, and adding a few missing management capabilities.

## Scope
This PRD covers:
- Newsletter rendering and unsubscribe flow
- Lead visibility, filtering, detail UX, and contact actions
- Subscription and billing consistency for admin-created plans
- Financial history view
- Broken Help Center link
- CDN/storage adjustment using S3 API method
- Missing favicon field
- Media workflow improvements
- XML feed endpoint on tenant subdomain
- Image optimization review
- User profile editing
- Real-time credit updates
- Sidebar/plan visibility adjustments
- Settings information architecture
- Home-only onboarding banners
- Database relationship improvements
- AI usage logging consistency
- Demo store behavior for admin-owned stores

---

## 1. Newsletter fixes

### 1.1 Markdown preview is not rendering
**Problem**  
The newsletter preview does not render Markdown properly.

**Requirement**
- Render newsletter preview using the same Markdown parsing rules intended for final output.
- Ensure support for common Markdown elements such as headings, paragraphs, bold, italic, links, lists, and line breaks.
- Prevent unsafe HTML injection.

**Acceptance criteria**
- Writing Markdown in the newsletter editor displays a correctly formatted preview.
- Preview output matches the final sent content as closely as possible.
- Unsafe content is sanitized.

### 1.2 Define newsletter unsubscribe link
**Problem**  
There is no defined unsubscribe/removal flow for newsletter recipients.

**Requirement**
- Add an unsubscribe link to newsletter emails.
- Define a removal flow that marks the contact as unsubscribed instead of deleting historical records.
- Prevent unsubscribed contacts from receiving future newsletter sends.

**Acceptance criteria**
- Every newsletter email includes a working unsubscribe link.
- Clicking the link updates the recipient status to unsubscribed.
- Unsubscribed contacts are excluded from future newsletter sends.

---

## 2. Leads: visibility, details, filtering, and actions

### 2.1 Lead visibility and admin access
**Product decision**  
Default recommendation: **admins should not freely browse tenant leads unless there is a clear operational reason**.

**Suggested rule**
- Tenant users can view their own leads.
- Platform admins may access lead data only when necessary for support, fraud prevention, abuse review, or explicit troubleshooting.
- If admin access exists, it should be auditable.

**Requirement**
- Review current permissions for lead visibility.
- Restrict lead access by role.
- Log privileged access if admin users can open tenant lead details.

**Acceptance criteria**
- Tenant users only see leads belonging to their own tenant.
- Admin access, if allowed, is role-based and traceable.

### 2.2 Create lead details popup
**Problem**  
There is no quick way to inspect full lead information.

**Requirement**
- Add a lead details modal/popup.
- Include core lead data such as name, contact info, source, message, vehicle of interest, timestamps, and status.
- Keep it fast to open from the lead list without leaving context.

**Acceptance criteria**
- Clicking a lead opens a details popup.
- The popup shows complete and structured lead information.
- The list page remains intact after closing the popup.

### 2.3 Add lead contact actions inside the details popup
**Problem**  
Opening lead information does not provide an immediate way to contact the lead or view the related vehicle.

**Requirement**
- Add action buttons inside the lead details popup.
- Minimum actions:
  - contact via WhatsApp when available
  - contact via email when available
  - contact via phone/call shortcut when available
  - open/view the related vehicle
- Respect demo-store rules where messaging/contact actions must be mocked or disabled.

**Acceptance criteria**
- Users can contact the lead directly from the lead details popup.
- Users can open the related vehicle from the same popup.
- Buttons only appear when relevant contact data exists.

### 2.4 Lead filtering
**Problem**  
Lead list usability is limited without filtering.

**Requirement**
- Add filters to the leads list.
- Suggested first version filters:
  - by date range
  - by vehicle
  - by source
  - by status
  - by contact channel availability
- Filters should work together and reset cleanly.

**Acceptance criteria**
- Users can narrow the lead list using filters.
- Filtered results are accurate and fast enough for daily use.
- Clearing filters restores the full list.

---

## 3. Subscription and billing fixes

### 3.1 Turbo customer shows payment client error
**Problem**  
Turbo customers created through the admin panel can receive the error:  
`Payment customer not found. Activate a subscription first.`

**Likely cause**  
Plans created manually through admin are not creating or linking the expected billing customer/subscription records.

**Requirement**
- Review the admin-created subscription flow.
- Ensure that when a plan is assigned manually, the required billing entities are also created or the system explicitly supports admin-managed subscriptions without external billing records.
- Prevent Turbo customers from being blocked by missing billing linkage when access was intentionally granted.

**Acceptance criteria**
- Admin-created Turbo customers do not see billing-client-not-found errors in valid scenarios.
- The system clearly distinguishes between externally billed subscriptions and admin-managed access.

### 3.2 Admin-assigned subscriptions do not register next payment info
**Problem**  
When a subscription is added via admin panel, next payment information is not recorded, which creates a loophole for unlimited access without billing control.

**Requirement**
- When assigning a plan through admin, require billing state metadata.
- Support:
  - standard paid subscription
  - discounted subscription
  - promotional free period
  - lifetime access
- Add fields for:
  - plan type
  - discount amount or percentage
  - discount reason/notes
  - discount duration or end date
  - next billing date
  - billing origin (admin/manual/external)
  - optional lifetime flag

**Acceptance criteria**
- Admin-created subscriptions store enough billing metadata to define the current and future payment state.
- The system can identify whether the customer should be charged again and when.
- Lifetime access and promotional access are explicit, not accidental side effects of missing data.

### 3.3 Remove irrelevant Turbo upsell from sidebar
**Problem**  
Turbo customers still see the “become Turbo” or equivalent upsell message in the sidebar.

**Requirement**
- Hide the Turbo upsell for users already on the Turbo plan.
- Keep plan-based sidebar messaging conditional and accurate.

**Acceptance criteria**
- Turbo users do not see the Turbo upsell.
- Non-Turbo users still see the correct upgrade prompt when applicable.

---

## 4. Finance screen

### Problem
There is no dedicated financial screen to inspect payment history and manually granted billing conditions.

### Requirement
Create a dedicated finance page showing historical billing records, whether they were generated by external payment flow or manually assigned by admin.

### Minimum fields
- plan name
- amount charged
- discount applied
- final charged amount
- billing source
- payment status
- payment date
- next payment date
- receipt reference or external payment reference, when available
- notes/internal reason for manual changes

### Acceptance criteria
- Finance screen exists and is accessible to authorized roles only.
- Historical payment entries can include both automated and admin-created records.
- Discounts and manual overrides are clearly visible.

---

## 5. Help Center route fix

### Problem
Clicking **Help Center** in the sidebar leads to a 404 at:  
`http://app.localhost:3000/ajuda`

### Requirement
- Fix the Help Center route.
- Validate whether the intended destination is:
  - an internal app route,
  - an external docs/help center URL,
  - or a tenant-aware route.
- Update sidebar navigation accordingly.

### Acceptance criteria
- Clicking Help Center no longer returns 404.
- The route works in local and production environments.

---

## 6. Storage/CDN

### Problem
The project should use the S3 API method to support `cdn.controle.autos`.

### Requirement
- Adjust storage integration to use an S3-compatible API flow.
- Make uploaded assets resolvable through `cdn.controle.autos`.
- Keep URL generation consistent across the app.

### Acceptance criteria
- New uploads can be served from `cdn.controle.autos`.
- Stored file URLs are predictable and environment-safe.
- Existing upload flows remain functional after the change.

---

## 7. Favicon field

### Problem
There is no favicon field available in the relevant settings flow.

### Requirement
- Add a favicon field in the appropriate settings/admin interface.
- Support upload, preview, replacement, and persistence.

### Acceptance criteria
- User/admin can define a favicon.
- The favicon is reflected in the site output where applicable.

---

## 8. Media and content workflow improvements

### 8.1 Add photos without requiring all fields to be edited
**Problem**  
The current workflow appears to force editing all fields when adding photos.

**Requirement**
- Allow photo uploads independently from full vehicle/content editing.
- Preserve current data if the user only wants to add or update photos.

**Acceptance criteria**
- Users can add photos without being forced to modify unrelated fields.
- Existing record data remains unchanged unless explicitly edited.

### 8.2 Save generated social media texts
**Problem**  
Generated social media texts are not being stored for later reuse.

**Requirement**
- Save generated social media text outputs.
- Make them retrievable in the relevant entity context.

**Acceptance criteria**
- Generated texts persist after creation.
- Users can revisit previously generated texts without regenerating them.

---

## 9. Tenant subdomain XML feed

### Problem
There is a need to expose an XML feed per tenant using a subdomain-based route, for example:  
`http://[tenant].localhost:3000/api/feed`

### Requirement
- Support XML feed generation on tenant subdomains.
- Confirm tenant resolution works correctly from subdomain.
- Review security implications.

### Security checks
- Ensure tenant isolation.
- Prevent one tenant from accessing another tenant’s feed.
- Decide whether the feed is public, token-protected, IP-restricted, or otherwise controlled.
- Validate safe output formatting and rate limiting if necessary.

### Acceptance criteria
- Feed endpoint works correctly per tenant subdomain.
- Feed only returns the current tenant’s data.
- Security posture is documented and enforced.

---

## 10. Image optimization review

### Problem
The app should review WebP usage and image compression to keep files lightweight without excessive quality loss.

### Requirement
- Audit current image upload/output pipeline.
- Check whether WebP is already being generated or should be added.
- Apply lightweight compression with a visually acceptable quality setting.
- Prefer an approach that reduces bandwidth while preserving acceptable listing quality.

### Acceptance criteria
- Image pipeline has a defined optimization strategy.
- Output images are lighter than the current baseline where possible.
- Quality loss is controlled and acceptable for marketplace/storefront usage.

---

## 11. User profile

### Problem
There is already a place in the header for user profile access, but the profile view/edit flow is missing or incomplete.

### Requirement
- Implement a user profile screen or modal accessed from the header.
- Allow users to view and edit their own profile information.
- Suggested first version fields:
  - name
  - email (view only or editable only with validation)
  - phone/WhatsApp
  - avatar, if supported
  - password change entry point if applicable

### Acceptance criteria
- Clicking the header profile entry opens the profile area.
- Users can view and edit their own data.
- Changes persist correctly and safely.

---

## 12. Credits and usage visibility

### 12.1 Real-time credit updates in the sidebar
**Problem**  
Credits shown in the sidebar are not updating precisely and in real time.

**Requirement**
- Update sidebar credit display immediately after credit consumption or credit refresh events.
- Ensure the number reflects the real persisted value, not a stale cache.
- Avoid requiring a full page reload.

**Acceptance criteria**
- After a credit-consuming action, the sidebar reflects the updated total accurately.
- Credit values stay consistent across navigation.

### 12.2 AI usage history missing Instagram post generation consumption
**Problem**  
AI usage history is not recording Instagram post generation consumption.

**Requirement**
- Include Instagram post generation in AI usage logging.
- Ensure credit consumption and usage history remain aligned.
- Store enough metadata to identify the generation type and cost.

**Acceptance criteria**
- Instagram post generation creates a usage history entry.
- Consumed credits match the recorded action.
- Usage history is auditable by action type.

---

## 13. Settings information architecture

### Problem
Settings content is not well organized.

### Requirement
- Separate settings into tabs.
- Group related configuration areas into clear sections.
- Suggested grouping:
  - profile
  - store
  - domain
  - branding
  - integrations
  - billing/finance
  - notifications

### Acceptance criteria
- Settings are organized into tabs.
- Navigation between settings sections is clear and stable.
- Existing settings remain reachable after reorganization.

---

## 14. Home-only banners and alert area

### Problem
Completion banners such as “complete your registration” and “add your first vehicle” should not appear globally across the app.

### Requirement
- Show onboarding/completion banners only on the home/dashboard page.
- Reserve a dedicated area in the home layout for future alerts of the same type.
- Keep this area flexible enough for multiple alert states.

### Acceptance criteria
- Completion banners appear only on home.
- Other pages do not show these banners.
- Home has a reserved alert area for current and future notices.

---

## 15. Database relationships

### Problem
Relationships between database tables are incomplete or missing, which can reduce data consistency and make queries less reliable.

### Requirement
- Add or finalize relationships between relevant database tables.
- Prioritize relationships affecting:
  - leads and vehicles
  - stores and users
  - subscriptions and payment records
  - AI usage and consuming entities
  - newsletter contacts and subscription status
- Review constraints, foreign keys, and query usage after the change.

### Acceptance criteria
- Core relational links are explicitly represented in the data model.
- Common read flows become simpler and safer.
- No existing flow breaks due to invalid relationship assumptions.

---

## 16. Demo store behavior for admin-owned stores

### Problem
If a store belongs to an admin user, it should behave as a demo environment rather than as a real tenant storefront.

### Requirement
- Mark admin-owned stores as demo stores or apply equivalent logic.
- Demo store behavior must include:
  - no email notifications sent when forms are submitted
  - WhatsApp button should be fictional/mock
  - any related lead/contact behavior should avoid real customer delivery
- The UI should still allow internal testing without triggering real communications.

### Acceptance criteria
- Form submissions on admin demo stores do not send real email notifications.
- Demo store WhatsApp action does not contact a real number.
- Demo behavior is isolated and does not affect real tenant stores.

---

## Non-goals
This iteration should **not** include:
- Large-scale redesigns unrelated to these fixes
- Major pricing model changes
- Rebuilding the billing stack from scratch
- Expanding newsletter into a full campaign platform
- Full CRM automation beyond the lead handling improvements listed here

## Suggested implementation order
1. Fix broken routes and rendering bugs
2. Fix subscription/admin billing consistency
3. Add lead details popup, contact actions, filtering, and access rules
4. Build finance screen
5. Implement user profile and settings reorganization
6. Fix real-time credits and AI usage logging consistency
7. Implement CDN/storage adjustment
8. Add favicon and media workflow improvements
9. Add tenant XML feed with security review
10. Review WebP/compression pipeline
11. Finalize demo-store behavior and database relationships

## Open questions
1. Should newsletter unsubscribe be global or list-specific?
2. Should admin users have read-only lead access, or should access require an elevated support mode?
3. For manual/admin subscriptions, should finance records be mandatory at creation time?
4. Should lifetime plans remain an allowed admin option, or only be represented as 100% discount with no renewal?
5. Should the Help Center link point to an in-app page or an external docs/help domain?
6. Should the XML feed be public by default for marketplace integrations, or protected with per-tenant credentials/token?
7. Should user email be editable directly in profile, or only through a dedicated verification flow?
8. Should demo-store form submissions still create internal lead records for testing, even if notifications are suppressed?

## Expected result
After this fix iteration:
- broken UX flows are resolved,
- subscription state becomes auditable,
- finance history becomes visible,
- tenant data handling becomes safer,
- credits and AI usage become more reliable,
- demo stores stop triggering real communications,
- and daily admin/store operations become more practical.
