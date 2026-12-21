# syntax=docker/dockerfile:1

# ---- build stage -------------------------------------------------------------
FROM node:20-alpine AS builder
WORKDIR /app

# Dependencies first so this layer is cached until the manifests change.
COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---- runtime stage -----------------------------------------------------------
# Official nginx image + own non-root config (rather than nginx-unprivileged) so the nginx
# version/config stay under our control; non-root is done explicitly below.
FROM nginx:stable-alpine

LABEL org.opencontainers.image.title="shopizer-shop" \
      org.opencontainers.image.description="Shopizer storefront (React SPA served by nginx, non-root)" \
      org.opencontainers.image.source="https://github.com/shopizer-ecommerce/shopizer-shop-reactjs"

# nginx config (nginx.conf, conf.d/, snippets/): listens on 8080, pid/temp files in /tmp.
RUN rm -rf /etc/nginx/conf.d
COPY conf/ /etc/nginx/

# Runtime config generator + the list of variables and their non-secret defaults (no .env baked in).
COPY env.sh env.defaults /opt/shopizer/
COPY docker-entrypoint.d/40-env-config.sh /docker-entrypoint.d/40-env-config.sh
RUN chmod 0555 /opt/shopizer/env.sh /docker-entrypoint.d/40-env-config.sh

COPY --from=builder /app/build /usr/share/nginx/html
# The startup script (uid 101) rewrites env-config.js in the html dir on every start.
RUN chown -R nginx:nginx /usr/share/nginx/html

# uid/gid 101 = the "nginx" user of the official image (numeric so Kubernetes runAsNonRoot can verify it)
USER 101:101
EXPOSE 8080

# Shell form is needed for `|| exit 1` (docker health exit codes are only 0/1; wget can exit 4/8).
# hadolint ignore=DL3025
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1

# ENTRYPOINT (official) runs /docker-entrypoint.d/*.sh, then execs the CMD.
CMD ["nginx", "-g", "daemon off;"]
