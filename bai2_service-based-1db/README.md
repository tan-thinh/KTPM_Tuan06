# Bai 2 - Monolith to Service-Based Architecture (3 Functions, 1 DB)

## Architecture

- `user-service` (port `3001`): create/list users
- `product-service` (port `3002`): create/list products
- `order-service` (port `3003`): create/list orders
- `frontend` (port `8080`): demo UI calling 3 services
- `postgres` (port `5433` on host): one shared database `shopdb`

This is a service-based split of 3 business functions from a monolith, sharing one DB.

## Run

```bash
cd "/t/Nam 4 HKII/KTPM/TH/module07/bai2_service-based-1db"
docker compose up -d --build
```

Open frontend:
- `http://localhost:8080`

## Quick API test

```bash
curl -X POST http://localhost:3001/users -H "Content-Type: application/json" -d '{"name":"Alice","email":"alice@example.com"}'
curl -X POST http://localhost:3002/products -H "Content-Type: application/json" -d '{"name":"Book","price":10.5}'
curl -X POST http://localhost:3003/orders -H "Content-Type: application/json" -d '{"user_id":1,"product_id":1,"qty":2}'

curl http://localhost:3001/users
curl http://localhost:3002/products
curl http://localhost:3003/orders
```

## Stop

```bash
docker compose down
```
