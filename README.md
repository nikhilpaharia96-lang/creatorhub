# CreatorHub

A premium, mobile-first digital marketplace for buying and instantly downloading
digital products (templates, workflows, LUTs, prompt packs, courses, e-books…).
Single-seller MVP, structured so multi-vendor, multi-currency and extra payment
providers can be added later without a rewrite.

## What's in the app

| Screen | Route |
|---|---|
| Home (search, hero, categories, featured, trust bar) | `/` |
| Categories (14 categories, live product counts) | `/categories` |
| Browse / search / filter / sort / paginate | `/browse` |
| Product detail, cart, checkout (Razorpay) | `/products/:slug`, `/cart`, `/checkout` |
| My Library (stats, search, status filter, signed downloads) | `/library` |
| Wishlist (stats, search, filter, sort, add to cart) | `/wishlist` |
| Account + order history | `/account` |
| Admin: dashboard, products, orders, customers, coupons | `/admin/*` |

On phones a bottom tab bar (Home · Categories · My Library · Wishlist · Account)
is the primary navigation; from `md` up the header carries the links.

## Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (CSS-first design tokens), React Query, React Hook Form + Zod, Lucide icons, Inter (self-hosted)
- **Backend:** Node 22, Express 5, TypeScript, PostgreSQL, **Prisma 7** (driver adapter `@prisma/adapter-pg`), JWT in httpOnly cookies
- **Payments:** Razorpay behind a `PaymentProvider` interface
- **Storage:** Cloudflare R2 (S3-compatible), short-lived signed download URLs
- **Ops:** Docker + Compose, Nginx for the SPA, GitHub Actions CI

## Quick start

See **[SETUP.md](SETUP.md)** for the full, ordered steps. In short:

```bash
# backend
cd backend && cp .env.example .env      # fill in values
npm install && npx prisma generate
npx prisma migrate dev --name init
npm run seed                             # optional demo products (+ admin via SEED_ADMIN_*)
npm run dev                              # http://localhost:4000

# frontend (another terminal)
cd frontend && cp .env.example .env
npm install && npm run dev               # http://localhost:5173
```

Docker: `cp .env.example .env`, fill it in, then `docker compose build && docker compose up -d`
and `docker compose exec backend npx prisma migrate deploy`.

## Tests

```bash
cd backend && npm test      # 85 tests — auth, Razorpay signatures, coupons, download gate, schemas, wishlist stats
cd frontend && npm test     # 21 tests — formatting, pagination ranges, wishlist filtering/sorting
```

## Environment variables

See `.env.example` (Docker Compose), `backend/.env.example` and `frontend/.env.example`.

| Variable | Where | Notes |
|---|---|---|
| `DATABASE_URL` | backend | PostgreSQL connection string |
| `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` | backend | ≥32 chars each, different values |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | backend | webhook secret is separate from the API secret |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME` | backend | download storage |
| `CLIENT_ORIGIN` | backend | must exactly match the frontend origin (CORS + cookies) |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | backend, optional | used only by `npm run seed` |
| `VITE_API_BASE_URL` | frontend | baked in at build time |
| `VITE_SUPPORT_EMAIL` | frontend, optional | powers the "Contact Support" / "Request a Product" buttons; hidden if empty |

## More docs

[SETUP.md](SETUP.md) · [API.md](API.md) · [DATABASE.md](DATABASE.md) · [AUDIT.md](AUDIT.md) (what was and wasn't verified)

## Known limitations

1. **Never run against a live database, real Razorpay or real R2.** The backend is type-checked against the generated Prisma types, unit-tested, and was booted for smoke tests (health, auth guards, error handling), but `prisma migrate`, the DB-backed route handlers, checkout with Razorpay and signed downloads have not been exercised end to end. Do a full purchase → download test in Razorpay test mode first.
2. **Docker images were never built** (no Docker daemon was available). The Dockerfiles and compose file are reviewed but unproven; CI builds them on the first push.
3. **Reviews, price alerts and notifications are not built.** Ratings are managed by the admin on each product. The Library "Reviews" tab shows a "coming soon" message, "Enable Price Alerts" and the bell show an informational toast.
4. **Demo seed data.** `npm run seed` adds 14 sample products pointing at placeholder file keys (`demo/<slug>.zip`); downloads only work once real files exist in your bucket under those keys.
5. **Static marketing copy** (hero slide text, trust bar incl. "24/7 Support") is placeholder wording — edit it to match your business.
6. **Cart is client-side only** (not persisted across devices/reloads).
7. **No route-level integration tests** (they need a test database) and no browser end-to-end tests.
8. **No refund UI, no email notifications, no backups/CI deploy step.**
9. On phones, Featured Products is a horizontal scroller (~2.5 cards visible) rather than four tiny cards across, for legibility.
10. Active bottom-nav icons are filled (a deliberate exception to the outline-only icon rule).
