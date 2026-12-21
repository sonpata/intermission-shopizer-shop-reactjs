#!/bin/sh
# Runs from the official nginx entrypoint before nginx starts (as the non-root nginx user).
# Regenerates the runtime config from the container's environment variables.
set -eu
exec /opt/shopizer/env.sh /opt/shopizer/env.defaults /usr/share/nginx/html/env-config.js
