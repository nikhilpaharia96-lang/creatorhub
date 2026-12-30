# Verification status

What was actually run, and what was not. "Verified" means a command or test produced the
result in the build environment; nothing below is inferred.

## Verified

| Check | Result |
|---|---|
| Backend typecheck (`tsc --noEmit`, real generated Prisma 7 types, includes seed + prisma.config) | 0 errors |
| Backend tests (Vitest) | 85 passed |
| Backend production build (`npm run build`) | exit 0, 34 JS files emitted |
| Backend boot smoke test (no database): `/health` 200; `/api/auth/me`, `/api/admin/customers`, `/api/downloads/stats`, `/api/wishlist` → 401; unknown route 404; DB unreachable → clean 500 with no internals leaked | as stated |
| `prisma generate` against the schema | succeeds (schema is syntactically valid) |
| Frontend typecheck | 0 errors |
| Frontend tests (Vitest) | 21 passed |
| Frontend production build | exit 0; admin pages split into separate lazy chunks |
| Real headless-Chrome render at 390×844 of Home, Categories, Library, Wishlist, Browse, Account (against a throwaway mock API) | no JavaScript errors, no horizontal overflow |
| `docker-compose.yml` and CI workflow | valid YAML |

## Not verified

- `prisma migrate` and every DB-backed route against a real PostgreSQL.
- Razorpay checkout, webhook delivery and Cloudflare R2 signed downloads with real credentials.
- `docker build` / `docker compose up` (no Docker daemon in the build environment).
- Browser end-to-end flows (login → purchase → download); no integration/E2E tests exist.
- Pixel-level comparison with the design mockups. Layout, sections and components follow the mockups; sizes are tuned for real 390–430px phones, not the mockups' scale.

## Security notes

- Passwords: bcrypt cost 12; identical error for wrong email/password; JWTs in httpOnly cookies; admin routes enforced server-side.
- Payment and webhook signatures verified with constant-time comparison against the raw body.
- Download links require server-side ownership/expiry/limit checks, are rate-limited, expire after 5 minutes, and the counter is incremented atomically.
- `npm audit` reports moderate advisories in Prisma's own dev tooling (transitive); they don't ship in the runtime build.
