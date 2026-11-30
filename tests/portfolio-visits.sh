#!/usr/bin/env bash
# Ejecutar tras construir la imagen Docker del Hub.
set -euo pipefail
dir=$(mktemp -d)
container=''
cleanup() {
  [[ -z "$container" ]] || docker rm -fv "$container" >/dev/null
  rm -rf -- "$dir"
}
trap cleanup EXIT
chmod 755 "$dir"
export HUB_USER=prueba HUB_PASSWORD
HUB_PASSWORD=$(openssl rand -hex 20)
container=$(docker run -d -p 127.0.0.1::8080 --env HUB_USER --env HUB_PASSWORD \
  --mount "type=bind,src=$dir,dst=/run/portfolio-visits,readonly" "${1:-app-hub:latest}")
binding=$(docker port "$container" 8080/tcp)
base="http://127.0.0.1:${binding##*:}"
curl -fsS --retry 10 --retry-all-errors --retry-delay 1 "$base/" -o /dev/null
status() { curl -sS -o /dev/null -w '%{http_code}' "$@"; }
[[ $(status "$base/api/portfolio-visits") == 303 ]]
curl -fsS -c "$dir/cookies" -d "username=$HUB_USER&password=$HUB_PASSWORD" "$base/login" -o /dev/null
[[ $(status -b "$dir/cookies" "$base/api/portfolio-visits") == 503 ]]
echo '{"updatedAt":"2026-01-01T12:00:00Z","days":[],"pages":[],"recent":[]}' > "$dir/informe.json"
chmod 644 "$dir/informe.json"
curl -fsS -D "$dir/headers" -b "$dir/cookies" "$base/api/portfolio-visits" -o "$dir/response"
grep -iq '^Cache-Control: no-store' "$dir/headers"
jq -e --slurpfile expected "$dir/informe.json" '. == $expected[0]' "$dir/response" >/dev/null
echo 'Acceso privado, informe disponible y error de lectura verificados.'
