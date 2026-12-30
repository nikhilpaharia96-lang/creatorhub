# SETUP.md — CreatorHub local setup

Run backend steps from `backend/`, frontend steps from `frontend/`.

## Prerequisites

- **Node.js 22.9 or newer** (the scripts use Node's built-in `--env-file-if-exists`)
- PostgreSQL 16+ (local, or via Docker below)
- A Razorpay account (test mode is fine) and a Cloudflare R2 bucket for real checkout/downloads

```bash
docker run -d --name creatorhub-postgres \
  -e POSTGRES_USER=creatorhub -e POSTGRES_PASSWORD=changeme -e POSTGRES_DB=creatorhub \
  -p 5432:5432 postgres:16-alpine
```

## 1. Install dependencies

```bash
cd backend  && npm install
cd ../frontend && npm install
```

## 2. Configure .env

```bash
cd backend  && cp .env.example .env
cd ../frontend && cp .env.example .env
```

Edit `backend/.env`: `DATABASE_URL` (e.g. `postgresql://creatorhub:changeme@localhost:5432/creatorhub`),
two different JWT secrets (`openssl rand -base64 48`), Razorpay keys, R2 credentials,
`CLIENT_ORIGIN=http://localhost:5173`. The backend loads `.env` itself — no extra tooling.

## 3. Run prisma generate

```bash
cd backend
npx prisma generate
```

Prisma 7 reads the connection string from `prisma.config.ts` (not from `schema.prisma`),
which loads `.env` automatically.

## 4. Run database migrations

```bash
npx prisma migrate dev --name init
```

## 5. (Optional) Seed demo data and create your admin

```bash
# add to backend/.env first if you want an admin account:
#   SEED_ADMIN_EMAIL=you@example.com
#   SEED_ADMIN_PASSWORD=choose-a-strong-password
npm run seed
```

Adds 14 demo products (one per category) and, if both `SEED_ADMIN_*` values are set,
creates/promotes that user to ADMIN. Safe to re-run. No default credentials exist.

## 6. Start the backend

```bash
npm run dev            # http://localhost:4000
curl http://localhost:4000/health
```

## 7. Start the frontend

```bash
cd ../frontend
npm run dev            # http://localhost:5173
```

## 8. Build for production

```bash
cd backend  && npm run build && npm start
cd ../frontend && npm run build && npm run preview
```

Container deployment: see README.md ("Quick start → Docker").

## Run the tests

```bash
cd backend  && npm test
cd ../frontend && npm test
```

## Try it on your phone (same Wi-Fi)

1. Find your computer's LAN IP (e.g. `192.168.1.25`).
2. `backend/.env` → `CLIENT_ORIGIN=http://192.168.1.25:5173`
3. `frontend/.env` → `VITE_API_BASE_URL=http://192.168.1.25:4000`
4. Start the backend, then `npm run dev -- --host` in `frontend/`.
5. Open `http://192.168.1.25:5173` on the phone.

## Troubleshooting

- **`PrismaClient` type errors in the editor** → run step 3, then restart the TS server.
- **CORS errors** → `CLIENT_ORIGIN` must exactly match the frontend origin (no trailing slash).
- **Login doesn't stick** → open frontend and backend via the same hostname (`localhost` vs `127.0.0.1` differ for cookies).
- **"Environment variable … missing" on start** → `backend/.env` is missing a required value (see `backend/.env.example`).
- **Library shows "coming soon" for reviews / price alerts do nothing** → expected; see Known limitations in README.md.
