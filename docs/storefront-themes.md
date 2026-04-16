# Storefront themes

Spec for the future storefront theming system. No engine is implemented yet — this document defines the shape a theme will have once the engine ships, and the `themes/default/` folder holds a **reference snapshot** of the current React-based storefront so theme authors have concrete markup to learn from.

Until the engine is in place, every tenant renders through the baked-in storefront at `app/s/[slug]/`. Changes there are the source of truth; `themes/default/` is updated by re-snapshotting after significant storefront changes.

## Folder layout (target, once the engine exists)

```
themes/
  default/
    theme.json            # metadata (name, version, author, engine, capabilities)
    layout/
      base.html           # master layout that wraps every template
    templates/
      index.html          # vitrine home (storefront index)
      vehicle.html        # single vehicle detail page
      lead.html           # lead capture form (embedded or standalone)
    sections/
      header.html
      footer.html
      vehicle-card.html
    assets/
      style.css
      script.js           # optional, theme-scoped
```

`theme.json` is required. Everything else is addressable by path from the engine — themes may omit sections or templates they don't need, in which case the engine falls back to the `default` theme for that file.

## Current state of `themes/default/`

The folder currently contains a 1:1 copy of the live storefront React components. It is a **reference**, not a runnable theme — Next.js does not route through `themes/`. Expect these files to diverge from a future Liquid-style template: they import server actions (`@/db`, `@/lib/...`) that a sandboxed theme engine would not expose directly.

When the engine ships, the reference theme will be rewritten in whatever templating language is chosen (current bias: Liquid, because of the Shopify-like mental model). The tags below are the contract the engine must honor.

## Context tags

All tags use `{{ ... }}` for output and `{% ... %}` for control flow. Identifiers are lowercase snake_case.

### Tenant

| Tag | Type | Notes |
| --- | --- | --- |
| `{{ tenant.id }}` | uuid | Stable identifier. |
| `{{ tenant.slug }}` | string | Subdomain (e.g. `autos-silva`). |
| `{{ tenant.name }}` | string | Business name shown to buyers. |
| `{{ tenant.logo_url }}` | string \| null | R2 URL. Always check for null. |
| `{{ tenant.whatsapp }}` | string \| null | E.164 without `+` (e.g. `5511999998888`). |
| `{{ tenant.whatsapp_link }}` | string \| null | Pre-built `https://wa.me/...` helper. |
| `{{ tenant.phone }}` | string \| null | Display format, PT-BR. |
| `{{ tenant.address }}` | string \| null | Street, number, city, UF. |
| `{{ tenant.instagram_url }}` | string \| null | |
| `{{ tenant.custom_domain }}` | string \| null | Vercel-managed custom domain when configured. |

### Vehicle

| Tag | Type | Notes |
| --- | --- | --- |
| `{{ vehicle.id }}` | uuid | |
| `{{ vehicle.slug }}` | string | Used in `/veiculo/{slug}`. |
| `{{ vehicle.short_code }}` | string | 6-char code for QR/short-links. |
| `{{ vehicle.brand }}` | string | |
| `{{ vehicle.model }}` | string | |
| `{{ vehicle.version }}` | string \| null | Trim level. |
| `{{ vehicle.year }}` | int | Model year. |
| `{{ vehicle.year_fab }}` | int \| null | Factory year if different. |
| `{{ vehicle.km }}` | int | Odometer. |
| `{{ vehicle.price }}` | decimal | BRL, 2dp. Engine is expected to format per locale. |
| `{{ vehicle.color }}` | string \| null | |
| `{{ vehicle.fuel }}` | string \| null | Enum: `gasolina`, `etanol`, `flex`, `diesel`, `eletrico`, `hibrido`. |
| `{{ vehicle.transmission }}` | string \| null | Enum: `manual`, `automatico`, `cvt`. |
| `{{ vehicle.description }}` | string \| null | Long-form copy (user-written or AI-generated). |
| `{{ vehicle.ai_description }}` | string \| null | AI-generated copy, present only when distinct from `description`. |
| `{{ vehicle.photos }}` | array<Photo> | See Photo below. |
| `{{ vehicle.sold }}` | bool | `true` if the vehicle was marked sold. |
| `{{ vehicle.plate_hidden }}` | string | Masked plate (e.g. `ABC-•••9`). Raw plate never exposed. |

#### Photo

| Tag | Type | Notes |
| --- | --- | --- |
| `{{ photo.url }}` | string | R2 URL. |
| `{{ photo.order }}` | int | 0-based. |
| `{{ photo.alt }}` | string | Derived from vehicle title. |

### Leads

The lead form is a section, not pure template output — the engine will expose it as `{% lead_form vehicle %}` or equivalent. Until that's defined, themes embed `templates/lead.html` verbatim.

### Theme helpers

| Tag | Purpose |
| --- | --- |
| `{{ theme.asset 'style.css' }}` | Rewrites to the CDN-hosted, cache-busted URL. |
| `{{ theme.url 'templates/vehicle' vehicle=vehicle }}` | Build an internal URL for a given template. |
| `{{ content }}` | Reserved in `layout/base.html` — where the resolved template is injected. |

## Control flow

```liquid
{% if vehicle.sold %}
  <span class="badge">Vendido</span>
{% endif %}

{% for vehicle in vehicles %}
  {% section 'vehicle-card' with vehicle %}
{% endfor %}

{% section 'header' %}
{% include 'lead' %}
```

- `{% if %}` / `{% elsif %}` / `{% else %}` / `{% endif %}` — truthy semantics match JavaScript (null, undefined, 0, empty string are falsy).
- `{% for x in xs %}` — exposes `{{ forloop.index0 }}`, `{{ forloop.index }}`, `{{ forloop.first }}`, `{{ forloop.last }}`.
- `{% section 'name' %}` — renders `sections/name.html`. Optional `with <value>` binds it to the section scope.
- `{% include 'name' %}` — inlines `templates/name.html` with the current scope.

## Sandboxing constraints

Whatever engine we pick, themes MUST be sandboxed:

- **No raw HTML injection from data**: all tag output is auto-escaped. An `| raw` filter may exist but only whitelists admin-curated strings.
- **No arbitrary HTTP**: themes cannot fetch external URLs from the template layer. The engine resolves data before render.
- **No Node/DB access**: themes see the context object only — never server actions, `db`, or env.
- **No unbounded loops**: the engine caps `{% for %}` at a reasonable max (suggested: 500 items).

## Versioning

Every theme declares a `version` in `theme.json`. Breaking changes to the tag contract bump the engine's expected major version. The engine refuses to render themes whose declared engine-major is newer than itself.

## Not in scope right now

- Live preview in the admin dashboard.
- Theme marketplace / third-party install.
- Per-page custom JavaScript (themes may ship `assets/script.js` but it will run in a restricted CSP).
- Multi-language translations (PT-BR only for MVP).

## References

- Shopify Liquid — closest mental model.
- Jekyll / Hugo — static site generators, similar tag shape.
- Internal: `app/s/[slug]/` — the live storefront. Re-snapshot into `themes/default/` after substantive changes until the engine exists.
