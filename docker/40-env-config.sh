#!/bin/sh
# Generates the runtime configuration (window._env_) served as /env-config.js.
#
# Keys and default values come from the defaults file (the repository's .env);
# an environment variable with the same name overrides the default. This lets
# one image be promoted through environments without a rebuild.
set -eu

DEFAULTS="${ENV_DEFAULTS_FILE:-/etc/shop/env.defaults}"
OUT="${ENV_CONFIG_OUT:-/tmp/env-config.js}"

# escape a value for use inside a double-quoted JS string in a <script> file
js_escape() {
  printf '%s' "$1" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g'
}

{
  echo "window._env_ = {"
  while IFS= read -r line || [ -n "$line" ]; do
    line=$(printf '%s' "$line" | tr -d '\r')
    case "$line" in
      ''|\#*) continue ;;
      *=*) ;;
      *) continue ;;
    esac
    name=${line%%=*}
    value=${line#*=}
    # only plain identifiers; anything else is ignored
    case "$name" in
      ''|[!A-Za-z_]*|*[!A-Za-z0-9_]*) continue ;;
    esac
    # environment variable wins when it is set (even if empty)
    if eval "[ \"\${$name+set}\" = set ]"; then
      eval "value=\${$name}"
    fi
    printf '  %s: "%s",\n' "$name" "$(js_escape "$value")"
  done < "$DEFAULTS"
  echo "}"
} > "$OUT"

echo "40-env-config.sh: wrote $OUT"
