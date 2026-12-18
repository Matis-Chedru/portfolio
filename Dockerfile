# Étape 1 : Build de l'application frontend
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Étape 2 : Serveur Node Express + SQLite (sql.js, zéro compilation native)
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist
COPY server ./server

RUN mkdir -p /app/data/uploads

EXPOSE 3000
CMD ["node", "server/index.js"]
