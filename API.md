# CreatorHub API reference

Base URL: `http://localhost:4000` (dev). Responses are one of:

```json
{ "data": {}, "meta": {} }
{ "error": { "code": "STRING_CODE", "message": "Human-readable message" } }
```

Auth is via httpOnly cookies (`accessToken`, `refreshToken`) set on login/register.
Send requests with `credentials: "include"`.

## Auth
- `POST /api/auth/register` `{ email, password, name }` → 201 `User`
- `POST /api/auth/login` `{ email, password }` → 200 `User` (401 on bad credentials, same message either way)
- `POST /api/auth/refresh` · `POST /api/auth/logout` · `GET /api/auth/me`

## Products
- `GET /api/products` — public. Query: `category`, `search`, `minPrice`, `maxPrice` (paise), `sort` (`newest|price_asc|price_desc`), `page`, `pageSize` (≤50). → `{ data: Product[], meta }`
- `GET /api/products/categories` — public → `[{ name, count }]` (published products only)
- `GET /api/products/:slug` — public, published only
- `GET /api/products/admin/all` — admin; full fields incl. `fileStorageKey`, unpublished
- `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id` — admin

`Product` (public) includes: `id, slug, title, description, priceAmount, currency, category, thumbnailUrl, fileSizeBytes, createdAt, tagline, badge (BESTSELLER|POPULAR|NEW|TRENDING|null), version, compareAtAmount, ratingAverage, ratingCount, unlimitedDownloads`.

Create/update validation: `thumbnailUrl` is an absolute URL or a `/path`; `compareAtAmount` must exceed `priceAmount`
(422 otherwise). On `PATCH`, `badge`, `tagline` and `compareAtAmount` accept `null` to clear them.

## Orders / checkout
- `POST /api/orders/checkout` `{ productIds[], couponCode? }` → `{ orderId, providerOrderId, amount, currency, razorpayKeyId, subtotalAmount, discountAmount }`
- `POST /api/orders/verify` `{ orderId, providerPaymentId, signature }` → grants entitlements (402 on bad signature)
- `POST /api/orders/webhook` — Razorpay only; raw body, `x-razorpay-signature`
- `GET /api/orders` — current user's orders · `GET /api/orders/admin/all` — admin

## Downloads / library (auth required)
- `GET /api/downloads` — query: `q`, `status` (`all|available|exhausted|expired`), `page`, `pageSize` (≤50, default 10).
  → `{ data: LibraryEntry[], meta }` where an entry has `productId, product{title,slug,thumbnailUrl,fileSizeBytes,tagline,version}, purchasedAt, downloadsUsed, downloadLimit (null = unlimited), downloadsRemaining (null = unlimited), expiresAt, status`
- `GET /api/downloads/stats` → `{ totalOrders, ordersThisMonth, totalSpent, availableDownloads, wishlistCount }`
- `POST /api/downloads/:productId` — rate-limited (30 / 15 min). Checks ownership, expiry and remaining count server-side, counts the download atomically, returns `{ downloadUrl, expiresInSeconds: 300, downloadsRemaining }` (403 if not allowed, 409 if two requests race).

## Wishlist (auth required)
- `GET /api/wishlist` → `{ items: (Product & { addedAt, salesCount, downloadLimit })[], stats: { totalItems, totalValue, onSale, recentlyAdded } }`
- `POST /api/wishlist` `{ productId }` (idempotent) · `DELETE /api/wishlist/:productId`

## Admin (role ADMIN)
- `GET /api/admin/customers` · `GET /api/admin/analytics/summary`
- `GET|POST /api/admin/coupons` · `PATCH|DELETE /api/admin/coupons/:id`

## Errors

| Code | Status |
|---|---|
| UNAUTHORIZED | 401 |
| FORBIDDEN | 403 |
| NOT_FOUND | 404 |
| CONFLICT | 409 |
| VALIDATION_ERROR | 422 |
| PAYMENT_FAILED | 402 |
| RATE_LIMITED | 429 |
| INTERNAL_ERROR | 500 |

Rate limits: global 300 / 15 min per IP; `/api/auth/*` 20 / 15 min; download links 30 / 15 min.
