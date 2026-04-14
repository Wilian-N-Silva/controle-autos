# Routes

- `GET` `/api/cron/renew-credits` → out: { error } [auth, db]
- `GET` `/api/cron/trial-expiring` → out: { error } [auth, db, email]
- `GET` `/api/domains/canonical` → out: { domain } [auth, db, cache]
- `GET` `/api/domains/resolve` → out: { slug } [auth, db, cache]
- `GET` `/api/feed/[slug]` params(slug) [db, cache]
- `GET` `/api/newsletter/unsubscribe` [auth, db]
- `POST` `/api/profile/upload` → out: { error } [auth, upload]
- `POST` `/api/vehicles/description` → out: { error }
- `POST` `/api/vehicles/upload` → out: { error } [auth, db, upload]
- `POST` `/api/webhooks/asaas` → out: { error } [auth, payment]
- `GET` `/v/[code]` params(code) [db]
