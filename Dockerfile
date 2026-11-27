FROM node:26-alpine AS base

ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

FROM base AS deps

COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma

RUN npm ci

# One-off container that applies the migrations: docker run --env-file .env <image built with --target migrate>
FROM deps AS migrate

# prisma db seed also needs what prisma/seed.ts imports
COPY tsconfig.json ./
COPY lib/definitions.ts ./lib/

USER node

CMD ["npx", "prisma", "migrate", "deploy"]

FROM base AS builder

# next build loads every route, and lib/env.ts requires these to be set; the real values come at run time
ENV DATABASE_URL=postgresql://localhost/build
ENV SESSION_SECRET=build

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/generated ./generated
COPY . .

RUN npm run build

FROM base AS runner

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public

USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD wget -q -O /dev/null "http://127.0.0.1:$PORT/api/health" || exit 1

CMD ["node", "server.js"]
