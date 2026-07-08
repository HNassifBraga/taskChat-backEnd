FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .
RUN DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy" npx prisma generate
RUN npm run build

FROM node:20-alpine
WORKDIR /app

# Garante cookies de produção (sameSite=none + secure) para funcionar cross-site
ENV NODE_ENV=production

COPY package*.json ./
RUN npm install --omit=dev

# 1. Copia a pasta dist do build
COPY --from=builder /app/dist ./dist

# 2. AJUSTE CRÍTICO: Copia o client gerado do Prisma para dentro de dist,
# pois dist/src/database.js importa ../generated/prisma/index.js (=> dist/generated/...)
COPY --from=builder /app/generated ./dist/generated

# 3. Garante que os binários internos do prisma/engines fiquem disponíveis
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 3000
CMD ["node", "dist/lib/server/http.js"]