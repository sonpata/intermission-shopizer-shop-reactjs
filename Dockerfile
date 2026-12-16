# ---- build stage -----------------------------------------------------------
# Node is only needed to produce the static bundle; it is not part of the
# runtime image. Override with --build-arg NODE_VERSION=24 if required.
ARG NODE_VERSION=20
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

# install dependencies first so this layer is cached until the lockfile changes
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

# ---- runtime stage ---------------------------------------------------------
# Unprivileged nginx: runs as uid 101, listens on 8080, pid/temp files in /tmp.
FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime

COPY docker/nginx/ /etc/nginx/conf.d/
# defaults for the runtime configuration; every key can be overridden by an
# environment variable of the same name when the container starts
COPY .env /etc/shop/env.defaults
# picked up by the nginx image entrypoint before nginx starts
COPY docker/40-env-config.sh /docker-entrypoint.d/40-env-config.sh
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
