#!/bin/sh
# Generates env-config.js (window._env_ = {...}), the runtime config read by index.html.
#
#   env.sh [DEFAULTS_FILE] [OUTPUT_FILE]
#
# DEFAULTS_FILE  KEY=value lines: the list of variables to expose and their defaults.
#                Default: $ENV_FILE, else ./.env      (container image: /opt/shopizer/env.defaults)
# OUTPUT_FILE    Default: $ENV_OUT, else ./env-config.js
#
# For each KEY an environment variable of the same name overrides the default when it is
# set and non-empty. Values are escaped so they cannot break out of the JS string.
# POSIX sh only (runs on busybox/alpine without bash).
set -eu

defaults="${1:-${ENV_FILE:-.env}}"
out="${2:-${ENV_OUT:-./env-config.js}}"

[ -r "$defaults" ] || { echo "env.sh: cannot read defaults file: $defaults" >&2; exit 1; }

# Escape for a double-quoted JS string: backslash, double quote, "<" (so "</script>" can never
# appear), LF. Other control characters (incl. CR) are dropped.
js_escape() {
  printf '%s' "$1" \
    | tr -d '\000-\010\013-\037\177' \
    | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g' \
    | sed -e ':a' -e 'N' -e '$!ba' -e 's/\n/\\n/g'
}

tmp="$out.tmp.$$"
trap 'rm -f "$tmp"' EXIT

{
  echo "window._env_ = {"
  while IFS= read -r line || [ -n "$line" ]; do
    line=$(printf '%s' "$line" | tr -d '\r')
    case "$line" in
      ''|'#'*) continue ;;
      *=*) ;;
      *) continue ;;
    esac
    key=${line%%=*}
    default=${line#*=}
    # Only plain identifiers are accepted as keys (they are written unquoted).
    case "$key" in
      ''|[0-9]*|*[!A-Za-z0-9_]*) echo "env.sh: skipping invalid key: $key" >&2; continue ;;
    esac
    value=$(printenv "$key" || true)
    [ -n "$value" ] || value=$default
    # Everything here is served to every visitor: never publish secret-looking values.
    case "$key" in
      *SECRET*) echo "env.sh: refusing to publish secret-looking key $key (writing empty value)" >&2; value="" ;;
    esac
    if [ "$key" = "APP_STRIPE_KEY" ]; then
      case "$value" in
        sk_*|rk_*) echo "env.sh: refusing to publish a Stripe secret/restricted key in $key (writing empty value)" >&2; value="" ;;
      esac
    fi
    printf '  %s: "%s",\n' "$key" "$(js_escape "$value")"
  done < "$defaults"
  echo "}"
} > "$tmp"

mv -f "$tmp" "$out"
trap - EXIT
