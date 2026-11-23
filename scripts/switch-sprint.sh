#!/usr/bin/env bash
# Usage: ./scripts/switch-sprint.sh [sprint5|sprint5-with-bugs]
#
# Recreates the Toolshop containers for the given sprint, seeds the database,
# fixes storage permissions and waits until the API and the UI respond.
# Volumes are removed on purpose: the API code lives in a named volume that is
# only filled from the image on first creation, so keeping it would keep the
# previous sprint's code.
set -euo pipefail

SPRINT="${1:-sprint5}"
case "$SPRINT" in
  sprint5 | sprint5-with-bugs) ;;
  *)
    echo "STOP: unknown sprint '$SPRINT' (use sprint5 or sprint5-with-bugs)"
    exit 1
    ;;
esac
export SPRINT

TOOLSHOP_DIR="${TOOLSHOP_DIR:-$HOME/work/toolshop}"
API_URL="${API_URL:-http://localhost:8091}"
UI_URL="${UI_URL:-http://localhost:4200}"
MAX_TRIES=60
WAIT_SECONDS=5

cd "$TOOLSHOP_DIR"
dc() { docker compose -f docker-compose.prod.yml "$@"; }

# wait_for <name> <url> <curl flags>
wait_for() {
  local name="$1" url="$2" flags="$3" i
  for i in $(seq 1 "$MAX_TRIES"); do
    if curl $flags -o /dev/null "$url"; then
      echo "$name is up (try $i)"
      return 0
    fi
    sleep "$WAIT_SECONDS"
  done
  echo "STOP: $name did not respond after $((MAX_TRIES * WAIT_SECONDS)) s"
  return 1
}

echo "Switching to $SPRINT"
dc down -v
dc up -d --pull missing

echo "Waiting for the API..."
wait_for "API" "$API_URL" "-s"

echo "Seeding the database..."
seeded=""
for i in 1 2 3 4 5; do
  if dc exec -T -u www-data laravel-api php artisan migrate:fresh --seed --force; then
    seeded=1
    break
  fi
  echo "Seeding attempt $i failed, retrying in 10 s"
  sleep 10
done
if [ -z "$seeded" ]; then
  echo "STOP: seeding failed after 5 attempts"
  exit 1
fi

echo "Fixing storage permissions..."
dc exec -T -u root laravel-api sh -c \
  "chown -R www-data:www-data storage bootstrap/cache && chmod -R 775 storage bootstrap/cache"

echo "Checking GET /brands..."
if ! curl -sf -o /dev/null "$API_URL/brands"; then
  echo "STOP: GET /brands did not return 2xx"
  exit 1
fi

echo "Waiting for the UI..."
wait_for "UI" "$UI_URL" "-sf"

echo "$SPRINT is ready"
