# Etape 1 : Build de l'application frontend
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Etape 2 : Serveur Node Express + SQLite + Sharp (binaires precompiles x64 & ARM64)
FROM node:20-slim AS runner
WORKDIR /app

ARG GIT_SHA=local
ENV NODE_ENV=production
ENV PORT=3000
ENV GIT_SHA=${GIT_SHA}

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY server ./server

RUN mkdir -p /app/data/uploads /app/data/backups

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/index.js"]
