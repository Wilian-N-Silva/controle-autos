# Schema

### user
- id: uuid (pk)
- name: text (required)
- email: text (unique, required)
- emailVerified: boolean (required, default)
- twoFactorEnabled: boolean (default)
- image: text
- role: text (default, required)

### session
- id: text (pk)
- expiresAt: timestamp (required)
- token: text (unique, required)
- ipAddress: text
- userAgent: text
- userId: uuid (fk, required)
- _relations_: userId -> user.id

### account
- id: uuid (pk)
- accountId: text (required, fk)
- providerId: text (required, fk)
- userId: uuid (fk, required)
- accessToken: text
- refreshToken: text
- idToken: text
- accessTokenExpiresAt: timestamp
- refreshTokenExpiresAt: timestamp
- scope: text
- password: text
- _relations_: userId -> user.id

### verification
- id: uuid (pk)
- identifier: text (required)
- value: text (required)
- expiresAt: timestamp (required)

### rate_limit
- id: text (pk)
- key: text (unique)
- count: integer
- lastRequest: bigint

### two_factor
- id: text (pk)
- secret: text (required)
- backupCodes: text (required)
- userId: uuid (fk, required)
- _relations_: userId -> user.id
