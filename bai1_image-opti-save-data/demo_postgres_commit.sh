#!/usr/bin/env bash
set -euo pipefail

BASE_IMAGE="postgres:16-alpine"
SEEDED_CONTAINER="pg-seed"
SEEDED_IMAGE="postgres-with-data:demo"
VERIFY_CONTAINER="pg-from-image"
PGDATA_PATH="/var/lib/postgresql/custom-data"

cleanup() {
  docker rm -f "$SEEDED_CONTAINER" "$VERIFY_CONTAINER" >/dev/null 2>&1 || true
}

echo "[1/5] Cleanup old containers"
cleanup

echo "[2/5] Run PostgreSQL container from base image"
docker run -d --name "$SEEDED_CONTAINER" \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=testdb \
  -e PGDATA="$PGDATA_PATH" \
  "$BASE_IMAGE" >/dev/null

until docker exec "$SEEDED_CONTAINER" pg_isready -U postgres -d testdb >/dev/null 2>&1; do
  sleep 1
done

echo "[3/5] Insert sample data inside running container"
docker exec -i "$SEEDED_CONTAINER" psql -U postgres -d testdb <<'SQL'
CREATE TABLE IF NOT EXISTS items (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL
);
INSERT INTO items(name) VALUES ('seed-1'), ('seed-2');
SQL

echo "[4/5] Commit container to new image: $SEEDED_IMAGE"
docker commit "$SEEDED_CONTAINER" "$SEEDED_IMAGE" >/dev/null

echo "[5/5] Run a new container from committed image and verify data"
docker run -d --name "$VERIFY_CONTAINER" \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=testdb \
  -e PGDATA="$PGDATA_PATH" \
  "$SEEDED_IMAGE" >/dev/null

until docker exec "$VERIFY_CONTAINER" pg_isready -U postgres -d testdb >/dev/null 2>&1; do
  sleep 1
done

docker exec -i "$VERIFY_CONTAINER" psql -U postgres -d testdb -c "SELECT id, name FROM items ORDER BY id;"

echo "Demo complete: data exists in container created from committed image."
