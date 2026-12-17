#!/bin/sh
# Run by the nginx image's entrypoint before nginx starts.
set -e
cd /opt/runtime-env
./env.sh
