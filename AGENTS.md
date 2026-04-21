# Project Context

This is a TypeScript project using Next.js App Router with Drizzle.

The API has 11 routes. See .codesight/routes.md for the full route map with methods, paths, and tags.
The database has 6 auth models plus application models. See .codesight/schema.md and db/schema for the full schema with fields, types, and relations.
The UI has 144 components. See .codesight/components.md for the full list with props.
Middleware includes custom hostname routing, storefront cookies, security headers, and auth redirects.

High-impact files (most imported, changes here affect many other files):
- db\schema\tenants.ts (imported by 11 files)
- lib\resend\client.ts (imported by 9 files)
- lib\resend\templates\components.tsx (imported by 8 files)
- app\platform\(dashboard)\vehicles\actions.ts (imported by 7 files)
- app\platform\(auth)\onboarding\actions.ts (imported by 6 files)
- app\platform\(dashboard)\vehicles\[id]\qr\types.ts (imported by 6 files)
- db\schema\enums.ts (imported by 6 files)
- app\platform\(dashboard)\vehicles\actions-ai.ts (imported by 5 files)
- app\platform\(dashboard)\leads\actions.ts (imported by 5 files)
- db\schema\vehicles.ts (imported by 5 files)

Environment variables:
- Use .env.example as the canonical template.
- See docs\env-and-integrations.md for grouped integration notes and source references.
- Keep .env.example, .env.test.example, and any direct process.env usage in sync when adding or renaming env vars.

Read .codesight/wiki/index.md for orientation (WHERE things live). Then read actual source files before implementing. Wiki articles are navigation aids, not implementation guides.
Read .codesight/CODESIGHT.md for the complete AI context map including all routes, schema, components, libraries, config, middleware, and dependency graph.
