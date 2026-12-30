# ============================================================
# CreatorHub Backend — Production Dockerfile
# ============================================================
# Multi-stage build: install deps + generate Prisma client + compile
# TypeScript in a build stage, then copy only the compiled output and
# production dependencies into a slim runtime image.

# ---- Stage 1: Dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Stage 2: Build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Prisma 7 reads prisma.config.ts; `generate` needs no database but does need
# network access to fetch tooling, so it must run in a networked build.
RUN npx prisma generate
RUN npm run build

# ---- Stage 3: Production runtime ----
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs && adduser -S creatorhub -u 1001

COPY package.json package-lock.json* ./
# `prisma` (the CLI) is a regular dependency so that
# `docker compose exec backend npx prisma migrate deploy` works in this image.
RUN npm ci --omit=dev

COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/prisma.config.ts ./prisma.config.ts
COPY --from=build /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build /app/node_modules/@prisma ./node_modules/@prisma

USER creatorhub

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://localhost:4000/health', (r) => process.exit(r.statusCode === 200 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "dist/server.js"]
