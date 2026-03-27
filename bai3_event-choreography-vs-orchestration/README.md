# Bai 3 - Event Choreography vs Orchestration

## Scenario

Workflow dat don thuc pham gom cac buoc:
1. Tao don
2. Thanh toan
3. Bep tiep nhan va chuan bi
4. Giao hang
5. Gui thong bao

Project nay cung cap 2 cach:
- Event Choreography
- Event Orchestration (co 1 orchestrator)

## Run

```bash
cd "/t/Nam 4 HKII/KTPM/TH/module07/bai3_event-choreography-vs-orchestration"
docker compose up -d --build
```

## 1) Event Choreography Demo

Service:
- order-service: API tao don, theo doi state tu event
- payment-service: lang nghe OrderCreated, phat PaymentSucceeded or PaymentFailed
- kitchen-service: lang nghe PaymentSucceeded, phat KitchenAccepted va FoodPrepared
- delivery-service: lang nghe FoodPrepared, phat DeliveryStarted va Delivered
- notification-service: log tat ca event
- redis: event bus

### Test choreography

```bash
curl -s -X POST http://localhost:4101/orders -H "Content-Type: application/json" -d '{"items":["pho","tra"],"address":"Q1","total":120000}'
```

Lay `orderId` tu response roi check:

```bash
curl -s http://localhost:4101/orders/<orderId>
```

Xem event log:

```bash
docker compose logs --no-color --tail=120 notification-service
```

## 2) Event Orchestration Demo

Service:
- orchestrator: API tao don, dieu phoi payment -> kitchen -> delivery
- payment-worker
- kitchen-worker
- delivery-worker

### Test orchestration

```bash
curl -s -X POST http://localhost:4201/orders -H "Content-Type: application/json" -d '{"items":["com","nuoc"],"address":"Q3","total":90000}'
```

Kiem tra state:

```bash
curl -s http://localhost:4201/orders/<orderId>
```

## Comparison

### Event Choreography

Uu diem:
- Decouple cao, moi service tu chu xu ly event
- Scale ngang tung service de dang
- Khong co single point of control

Nhuoc diem:
- Kho trace end-to-end va debug
- Contract event de bi drift neu governance kem
- Business flow phan tan, doi hoi observability tot

### Event Orchestration

Uu diem:
- Luong nghiep vu ro rang, de giam sat
- Retry/timeout/compensation tap trung
- De enforce SLA va audit

Nhuoc diem:
- Orchestrator thanh nut trong yeu
- Coupling vao orchestrator cao hon
- Can scale va harden orchestrator ky

## Decision For Scaling + Resilience

De bai dat trong boi canh growth nhanh va can resilience theo tai: **uu tien Event Choreography** cho production path.

Ly do:
- Scale doc lap theo domain pressure (payment, kitchen, delivery)
- Failure isolation tot hon, mot service loi khong lam sap toan bo control plane
- Giam bottleneck o central coordinator

Dieu kien de choreography van an toan:
- Dung idempotency key cho event consumer
- Co DLQ / retry policy / circuit breaker
- Distributed tracing + correlation id
- Schema versioning cho event

Neu can compliance flow rat chat, co the dung hybrid: choreography la mac dinh, orchestration cho cac flow dac biet can deterministic control.
