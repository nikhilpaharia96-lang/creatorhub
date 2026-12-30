# Database guide

PostgreSQL via **Prisma 7**. Schema: `backend/prisma/schema.prisma`. The connection
string and seed command live in `backend/prisma.config.ts` (Prisma 7 no longer accepts
`url` in the schema); the app connects through the `@prisma/adapter-pg` driver adapter
(`backend/src/lib/prisma.ts`).

## Commands

```bash
npx prisma generate                       # typed client
npx prisma migrate dev --name <change>    # create + apply a migration (local)
npx prisma migrate deploy                 # apply pending migrations (production)
npx prisma studio                         # GUI
npm run seed                              # demo products (+ optional admin)
```

In Docker: `docker compose exec backend npx prisma migrate deploy`.
Seeding runs from your machine (`DATABASE_URL` pointing at the exposed Postgres port),
because the runtime image doesn't ship dev tooling.

## Models

| Model | Purpose |
|---|---|
| `User` | Customers and admins (`role`) |
| `Product` | Price, `compareAtAmount` (struck-through original price), `badge`, `tagline`, `version`, admin-managed `ratingAverage`/`ratingCount`, download policy (`downloadLimit`, `unlimitedDownloads`, `downloadExpiryDays`), private `fileStorageKey` |
| `Order` / `OrderItem` | Purchases with subtotal, discount, total, coupon link, Razorpay ids |
| `Coupon` | Percentage or fixed discount, expiry, redemption cap |
| `Entitlement` | Per user+product download rights; `downloadLimit = null` means unlimited |
| `WishlistItem` | Saved products |

Amounts are integers in the smallest currency unit (paise).

## Rollback

Prisma Migrate has no automatic down-migrations. Write a forward migration that reverses
the change, or restore a backup taken before migrating. No automated backups are configured
in this repository — set them up at the hosting layer before storing real customer data.
