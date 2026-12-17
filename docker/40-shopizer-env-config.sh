#!/bin/sh
# Writes the runtime configuration of the SPA (window._env_) to env-config.js.
#
# The keys and their defaults come from the .env file baked into the image
# (/etc/shopizer/app.env); a non-empty environment variable of the same name
# overrides the default. Runs from the nginx image's entrypoint before nginx
# starts. POSIX sh port of env.sh (the image has no bash).
set -eu

DEFAULTS_FILE="${SHOPIZER_ENV_DEFAULTS:-/etc/shopizer/app.env}"
TARGET="${SHOPIZER_ENV_CONFIG:-/usr/share/nginx/html/env-config.js}"

# Escape a value for a double-quoted JS string.
js_escape() {
  printf '%s' "$1" | tr '\n\r' '  ' | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/</\\u003c/g'
}

tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

echo "window._env_ = {" > "$tmp"
# tr: tolerate CRLF line endings in the defaults file
tr -d '\r' < "$DEFAULTS_FILE" | while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    ''|'#'*) ;;
    *=*)
      name="${line%%=*}"
      default="${line#*=}"
      case "$name" in
        ''|[0-9]*|*[!A-Za-z0-9_]*) echo "$0: skipping invalid key '$name'" >&2; continue ;;
      esac
      value="$(printenv "$name" || true)"
      [ -n "$value" ] || value="$default"
      printf '  %s: "%s",\n' "$name" "$(js_escape "$value")" >> "$tmp"
      ;;
  esac
done
echo "}" >> "$tmp"

# Overwrite in place: the html directory itself is not writable by nginx.
cat "$tmp" > "$TARGET"
echo "$0: wrote $TARGET"
