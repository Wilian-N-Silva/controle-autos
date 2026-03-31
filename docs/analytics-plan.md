PRD — Internal First-Party Analytics Foundation
1. Overview

Build a lightweight internal analytics system for Controle.autos to track key storefront and lead-generation interactions directly in our own database. This analytics layer should become the default data source for all tenants, enabling native reporting inside the platform without depending on external tools such as Google Tag Manager or Meta Pixel.

This foundation is intended to support future dashboards, conversion insights, QR/short-link reporting, and commercial differentiation around “built-in analytics for dealerships”.

2. Goal

Create a first-party analytics layer that captures essential user actions across the public storefront and vehicle pages, so each tenant can see basic performance metrics inside Controle.autos.

3. Problem

Today, the product can generate traffic and leads, but there is no internal measurement layer that shows what is actually happening on the storefront.

Without internal analytics:

tenants cannot see which vehicles attract the most attention
WhatsApp and lead actions cannot be measured reliably
traffic sources are lost
future analytics dashboards depend too heavily on third-party integrations
the product loses a strong front-office selling point
4. Product Decision

Controle.autos will implement first-party analytics first.

Google Tag Manager, Google Analytics, and Meta Pixel may be supported later as optional integrations, but they are not the core analytics source. The internal system must work by default for every tenant, with no setup required from the customer.

5. Scope
In scope

Track and persist the following events:

store_view
vehicle_view
whatsapp_click
lead_submit
phone_click
short_link_visit (when short links / QR are available)

Capture basic context for each event:

tenant_id
vehicle_id when relevant
session_id
path
referrer
utm_source
utm_medium
utm_campaign
utm_content
utm_term
device_type
created_at

Expose the captured data for internal dashboard use.

Out of scope
advanced attribution modeling
ad platform conversion APIs
multi-touch journey reconstruction
heatmaps / session replay
user identity resolution across devices
cookie banner / consent management redesign
replacing future Google/Meta integrations
6. Primary Use Cases
Tenant wants to know how many people visited the storefront this week
Tenant wants to know which vehicles received the most views
Tenant wants to know how many people clicked WhatsApp from a vehicle page
Tenant wants to know whether traffic came from Instagram, Google, direct, or campaigns with UTM tags
Controle.autos wants to offer a simple native analytics dashboard as a product feature
7. Functional Requirements
7.1 Event collection

The system must record analytics events from the public storefront and public vehicle pages.

7.2 Supported events

The system must support at least these event types:

store_view
vehicle_view
whatsapp_click
lead_submit
phone_click
short_link_visit
7.3 Event payload

Each event must include:

event type
tenant reference
vehicle reference when applicable
event timestamp
session identifier
current path
referrer when available
UTM parameters when available
simplified device classification
7.4 Session tracking

The system must generate or reuse a lightweight anonymous session_id for storefront visitors.

7.5 UTM capture

If the visitor lands with UTM parameters, they must be persisted with the event payload.

7.6 Referrer capture

The system must store the HTTP referrer when available.

7.7 Vehicle association

Events fired from a specific vehicle detail page must be linked to that vehicle.

7.8 Lead conversion event

When a lead form is successfully submitted, the system must create a lead_submit event.

7.9 WhatsApp click event

When a user clicks the WhatsApp CTA, the system must create a whatsapp_click event, including whether the click happened from a storefront page or vehicle page.

7.10 Phone click event

When a user taps/clicks a phone CTA, the system must create a phone_click event.

7.11 Short-link event

When short links or QR code redirects are introduced, visits through that flow must create a short_link_visit event.

7.12 Immutable event log

Analytics events must be stored as append-only records. Existing events should not be edited after insertion.

8. Dashboard Output Requirements

The captured data must support the following dashboard metrics:

Initial metrics
total storefront visits
total vehicle detail views
most viewed vehicles
WhatsApp clicks
lead form submissions
phone clicks
top traffic sources
UTM campaign breakdown
basic view-to-action signals per vehicle
Example derived insights
“Most viewed vehicles this week”
“Vehicles with high views but low contact intent”
“Traffic source split: Instagram / Google / Direct / Other”
“WhatsApp clicks by vehicle”
9. Non-Functional Requirements
Performance
event collection must be lightweight
tracking must not noticeably slow down page loads
event writes should be simple and low overhead
Reliability
failure to write an analytics event must never block the user journey
lead submission and WhatsApp navigation must continue even if tracking fails
Privacy
do not store unnecessary personal data in analytics events
analytics events should remain anonymous unless explicitly tied to a lead form submission flow elsewhere in the system
Scalability
the schema should support future event types and higher traffic volume without redesign
10. Suggested Data Model

A single append-only table such as analytics_events should be used.

Suggested fields:

id
tenant_id
vehicle_id nullable
event_type
session_id
path
referrer nullable
utm_source nullable
utm_medium nullable
utm_campaign nullable
utm_content nullable
utm_term nullable
device_type nullable
metadata JSONB nullable
created_at

Optional metadata examples:

CTA location
page type
short link code
campaign label
source page context
11. Rollout Plan
Phase 1

Implement:

store_view
vehicle_view
whatsapp_click
lead_submit
Phase 2

Add:

phone_click
referrer and UTM reporting cards
top vehicle reporting
Phase 3

Add:

short_link_visit
QR-based access measurement
richer dashboard summaries
12. Success Criteria

This initiative is successful when:

storefront and vehicle views are being recorded reliably
WhatsApp clicks and lead submissions are visible in internal reporting
tenants can see basic analytics inside Controle.autos without configuring third-party tools
the platform gains a native analytics feature that supports the front-office sales proposition
13. Future Extensions

This foundation should make it easier to add later:

Google Tag Manager fields in settings
Meta Pixel fields in settings
campaign ROI views
QR code analytics
per-seller attribution
funnel reporting
benchmark reports across tenants
14. Summary for Implementation

Build a simple, reliable, append-only internal analytics layer that tracks storefront visits, vehicle views, and key conversion actions directly in our own database. The purpose is to create a native dashboard foundation for all tenants, while keeping external tracking tools as optional future integrations.