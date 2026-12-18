# syntax=docker/dockerfile:1

# ---- Build stage: compile the React app with Node 20 ----
FROM node:20-alpine AS builder
WORKDIR /app

# Install dependencies from the lockfile first so this layer stays cached.
# --legacy-peer-deps: google-maps-react declares React 16 as a peer (same as the README).
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund --legacy-peer-deps

COPY . .
RUN npm run build

# ---- Runtime stage: serve the static build with nginx ----
FROM nginx:stable-alpine

RUN apk add --no-cache bash

# Nginx site config (SPA fallback, gzip, /healthz for probes)
COPY conf/conf.d /etc/nginx/conf.d

COPY --from=builder /app/build /usr/share/nginx/html

# env.sh writes window._env_ from environment variables at container start.
# .env.example supplies the defaults; the real .env is never copied into the image.
COPY env.sh /usr/share/nginx/html/env.sh
COPY .env.example /usr/share/nginx/html/.env
RUN chmod +x /usr/share/nginx/html/env.sh

EXPOSE 80

CMD ["/bin/bash", "-c", "cd /usr/share/nginx/html && ./env.sh && exec nginx -g 'daemon off;'"]
