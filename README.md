# Module07 Submission

## Folder structure

- `bai1_image-opti-save-data`:
  - Image optimization demo (multi-stage reduction)
  - PostgreSQL data commit demo (`container -> image -> container`)

- `bai2_service-based-1db`:
  - Service-based architecture demo from monolith split
  - 3 backend functions/services: Users, Products, Orders
  - 1 frontend + 1 shared PostgreSQL database

- `bai3_event-choreography-vs-orchestration`:
  - Food order workflow using Event Choreography
  - Food order workflow using Event Orchestration (single orchestrator)
  - Comparison and architecture decision for scaling + resilience

## Run Bai 1

```bash
cd "/t/Nam 4 HKII/KTPM/TH/module07/bai1_image-opti-save-data"
docker compose up -d --build
bash demo_postgres_commit.sh
```

## Run Bai 2

```bash
cd "/t/Nam 4 HKII/KTPM/TH/module07/bai2_service-based-1db"
docker compose up -d --build
```

Frontend Bai 2: `http://localhost:8080`

## Run Bai 3

```bash
cd "/t/Nam 4 HKII/KTPM/TH/module07/bai3_event-choreography-vs-orchestration"
docker compose up -d --build
```

Choreography API: `http://localhost:4101`

Orchestrator API: `http://localhost:4201`
