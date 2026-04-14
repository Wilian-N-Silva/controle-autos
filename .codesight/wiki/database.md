# Database

> **Navigation aid.** Schema shapes and field types extracted via AST. Read the actual schema source files before writing migrations or query logic.

**drizzle** — 6 models

### user

pk: `id` (uuid)

- `id`: uuid _(pk)_
- `name`: text _(required)_
- `email`: text _(unique, required)_
- `emailVerified`: boolean _(required, default)_
- `twoFactorEnabled`: boolean _(default)_
- `image`: text
- `role`: text _(default, required)_

### session

pk: `id` (text) · fk: userId

- `id`: text _(pk)_
- `expiresAt`: timestamp _(required)_
- `token`: text _(unique, required)_
- `ipAddress`: text
- `userAgent`: text
- `userId`: uuid _(fk, required)_
- _relations_: userId -> user.id

### account

pk: `id` (uuid) · fk: accountId, providerId, userId

- `id`: uuid _(pk)_
- `accountId`: text _(required, fk)_
- `providerId`: text _(required, fk)_
- `userId`: uuid _(fk, required)_
- `accessToken`: text
- `refreshToken`: text
- `idToken`: text
- `accessTokenExpiresAt`: timestamp
- `refreshTokenExpiresAt`: timestamp
- `scope`: text
- `password`: text
- _relations_: userId -> user.id

### verification

pk: `id` (uuid)

- `id`: uuid _(pk)_
- `identifier`: text _(required)_
- `value`: text _(required)_
- `expiresAt`: timestamp _(required)_

### rate_limit

pk: `id` (text)

- `id`: text _(pk)_
- `key`: text _(unique)_
- `count`: integer
- `lastRequest`: bigint

### two_factor

pk: `id` (text) · fk: userId

- `id`: text _(pk)_
- `secret`: text _(required)_
- `backupCodes`: text _(required)_
- `userId`: uuid _(fk, required)_
- _relations_: userId -> user.id

## Schema Source Files

Search for ORM schema declarations:
- Drizzle: `pgTable` / `mysqlTable` / `sqliteTable`
- Prisma: `prisma/schema.prisma`
- TypeORM: `@Entity()` decorator
- SQLAlchemy: class inheriting `Base`

---
_Back to [overview.md](./overview.md)_