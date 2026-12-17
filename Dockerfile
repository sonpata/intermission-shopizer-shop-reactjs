# Shopizer shop (React SPA) container image.
#
#   docker build -t shopizer-shop-reactjs .
#   docker run --rm -p 8080:8080 -e APP_BASE_URL=http://localhost:8080 shopizer-shop-reactjs
#
# Stage 1 builds the static bundle on Node 20 (alpine); stage 2 serves it
# with an unprivileged nginx on port 8080. The APP_* settings are read
# from the container environment at start-up and written to
# /env-config.js (window._env_), so one image runs in every environment.

ARG NODE_VERSION=20
ARG NGINX_VERSION=stable

# ---------------------------------------------------------------- build ----
FROM node:${NODE_VERSION}-alpine AS build
WORKDIR /app

# react-scripts 4 (webpack 4) hashes with MD4, which OpenSSL 3 (Node 17+)
# only offers through the legacy provider.
# No source maps in the image; lint runs in CI, not in the image build
# (it also doubles the build's memory use).
ENV NODE_OPTIONS=--openssl-legacy-provider \
    GENERATE_SOURCEMAP=false \
    DISABLE_ESLINT_PLUGIN=true \
    NPM_CONFIG_UPDATE_NOTIFIER=false

# Dependencies first, so this layer stays cached until the lock file changes.
# --legacy-peer-deps: the lock file does not satisfy npm 7+'s strict
# peer-dependency check (see README).
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund

COPY public ./public
COPY src ./src
RUN npm run build

# -------------------------------------------------------------- runtime ----
FROM nginxinc/nginx-unprivileged:${NGINX_VERSION}-alpine AS runtime

ARG VERSION=dev
ARG REVISION=unknown
LABEL org.opencontainers.image.title="shopizer-shop-reactjs" \
      org.opencontainers.image.description="Shopizer shop storefront (React SPA served by nginx)" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.version="${VERSION}" \
      org.opencontainers.image.revision="${REVISION}"

# nginx server config (listens on 8080) and the start-up script that writes
# env-config.js; the nginx entrypoint runs /docker-entrypoint.d/*.sh.
COPY conf/ /etc/nginx/
COPY .env /etc/shopizer/app.env
COPY docker/40-shopizer-env-config.sh /docker-entrypoint.d/

COPY --from=build /app/build /usr/share/nginx/html
# The only file written at runtime: owned by the nginx user (uid 101).
COPY --from=build --chown=101:101 /app/build/env-config.js /usr/share/nginx/html/env-config.js

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
