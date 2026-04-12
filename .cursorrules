# Project Context

This is a typescript project using next-app with drizzle.

The API has 10 routes. See .codesight/routes.md for the full route map with methods, paths, and tags.
The database has 5 models. See .codesight/schema.md for the full schema with fields, types, and relations.
The UI has 114 components. See .codesight/components.md for the full list with props.
Middleware includes: custom, auth.

High-impact files (most imported, changes here affect many other files):
- db\schema\tenants.ts (imported by 11 files)
- lib\resend\client.ts (imported by 8 files)
- app\platform\(dashboard)\vehicles\actions.ts (imported by 7 files)
- app\platform\(auth)\onboarding\actions.ts (imported by 6 files)
- app\platform\(dashboard)\vehicles\[id]\qr\types.ts (imported by 6 files)
- app\platform\(dashboard)\vehicles\actions-ai.ts (imported by 5 files)
- db\schema\vehicles.ts (imported by 5 files)
- db\schema\enums.ts (imported by 5 files)

Required environment variables (no defaults):
- API_PLACAS_ENDPOINT (.env.example)
- API_PLACAS_KEY (.env.example)
- API_PLACAS_LOGO_HOSTS (.env.example)
- API_PLACAS_USE_MOCK (.env.example)
- ASAAS_API_KEY (.env.example)
- ASAAS_SANDBOX (.env.example)
- ASAAS_WEBHOOK_TOKEN (.env.example)
- BETTER_AUTH_SECRET (.env.example)
- BETTER_AUTH_URL (.env.example)
- CRON_SECRET (.env.example)
- DATABASE_URL (.env.example)
- INTERNAL_DOMAIN_RESOLVE_TOKEN (.env.example)
- NEWSLETTER_UNSUBSCRIBE_SECRET (.env.example)
- NEXT_PUBLIC_APP_DOMAIN (.env.example)
- NEXT_PUBLIC_APP_URL (lib\auth-client.ts)

Read .codesight/wiki/index.md for orientation (WHERE things live). Then read actual source files before implementing. Wiki articles are navigation aids, not implementation guides.
Read .codesight/CODESIGHT.md for the complete AI context map including all routes, schema, components, libraries, config, middleware, and dependency graph.
