FROM node:22-bookworm-slim

# Prisma's query engine needs OpenSSL, which the slim image doesn't include.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies first so Docker can cache this layer.
# The schema is copied first because `npm ci` runs `prisma generate` (postinstall).
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev

COPY src ./src
RUN mkdir -p /app/data

ENV NODE_ENV=production \
    PORT=8080 \
    DATABASE_URL=file:/app/data/booking.db

EXPOSE 8080
# Create the tables (or apply new migrations), then start the API.
# `exec` makes node the main process, so it receives SIGTERM and shuts down cleanly.
CMD ["sh", "-c", "npx prisma migrate deploy && exec node src/server.js"]
