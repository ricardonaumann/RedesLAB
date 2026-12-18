FROM node:24-bookworm-slim AS deps
WORKDIR /lab
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY prisma prisma
RUN npx prisma generate
FROM deps AS api
COPY server server
RUN npx tsc -p server
USER node
CMD ["sh","-c","./node_modules/.bin/prisma db push --skip-generate && exec node dist-api/main.js"]
FROM deps AS ui
COPY index.html vite.config.mjs ./
COPY src src
COPY server/model.ts server/model.ts
COPY server/ethernet.ts server/ethernet.ts
COPY server/radio.ts server/radio.ts
COPY server/ip.ts server/ip.ts
COPY server/routes.ts server/routes.ts
COPY server/transport.ts server/transport.ts
COPY server/web.ts server/web.ts
COPY server/exercises.ts server/exercises.ts
COPY server/practiceCrypto.ts server/practiceCrypto.ts
RUN npx vite build
FROM nginx:alpine AS web
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=ui /lab/dist /usr/share/nginx/html
