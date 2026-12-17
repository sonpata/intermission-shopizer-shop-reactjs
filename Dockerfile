# ---- build ----
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
# --legacy-peer-deps: the lock file predates npm 7 peer dependency resolution
RUN npm ci --legacy-peer-deps --no-audit --no-fund

COPY public ./public
COPY src ./src

# react-scripts 4 (webpack 4) needs the legacy OpenSSL provider on Node 17+.
# It also starts one minifier worker per host core, which can exhaust memory on
# many-core builders, so the visible core count is capped at BUILD_CPUS.
ARG BUILD_CPUS=3
RUN echo "const os=require('os'),c=os.cpus.bind(os);os.cpus=()=>c().slice(0,${BUILD_CPUS});" > /tmp/limit-cpus.js \
 && NODE_OPTIONS="--openssl-legacy-provider --require /tmp/limit-cpus.js" GENERATE_SOURCEMAP=false npm run build

# ---- runtime ----
FROM nginxinc/nginx-unprivileged:stable-alpine

USER root
# env.sh is a bash script
RUN apk add --no-cache bash && rm -rf /etc/nginx/conf.d
COPY conf /etc/nginx
COPY --from=builder /app/build /usr/share/nginx/html

# Runtime configuration lives outside the web root: env.sh reads .env (defaults)
# plus the container environment and writes env-config.js at startup.
COPY --chown=101:101 env.sh .env /opt/runtime-env/
COPY docker/40-runtime-env.sh /docker-entrypoint.d/
RUN chown 101:101 /opt/runtime-env && chmod 755 /opt/runtime-env/env.sh /docker-entrypoint.d/40-runtime-env.sh

USER 101
EXPOSE 8080
