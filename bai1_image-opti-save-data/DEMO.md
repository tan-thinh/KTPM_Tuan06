# Bai 1 - Demo: Image Optimization + Save PostgreSQL Data Into Image

## 1) Optimize app image (4 stages -> 2 stages -> 1 runtime container)

The app image was optimized from a 4-stage Dockerfile to a 2-stage Dockerfile:
- `deps`: install production dependencies only (`npm ci --omit=dev`)
- `runtime`: copy only `src`, `package.json`, and `node_modules`

Result:
- Smaller final image
- Build cache still effective
- One runtime container for app service

Run:

```bash
docker compose build app
docker compose up -d
```

Quick test API:

```bash
curl -X POST http://localhost:3000/add \
  -H "Content-Type: application/json" \
  -d '{"name":"item-a"}'

curl http://localhost:3000/items
```

## 2) PostgreSQL: image -> insert data in container -> commit to new image -> run container and verify data

This reproduces exactly the flow:

`postgres image -> run container -> insert data -> commit container to image -> run new container from committed image -> verify data`

Run script:

```bash
bash demo_postgres_commit.sh
```

Expected output includes table rows:

```text
 id |  name
----+--------
  1 | seed-1
  2 | seed-2
```

## Notes

- This is a demo for understanding image/data behavior.
- In real production systems, database data should usually be stored in volumes, not baked into images.
