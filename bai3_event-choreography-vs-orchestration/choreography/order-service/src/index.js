const express = require("express");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const redisUrl = process.env.REDIS_URL || "redis://redis:6379";
const eventChannel = process.env.EVENT_CHANNEL || "food.events";
const pub = new Redis(redisUrl);
const sub = new Redis(redisUrl);

const orders = new Map();

function emit(type, orderId, payload = {}) {
    const event = {
        type,
        orderId,
        payload,
        timestamp: new Date().toISOString()
    };

    return pub.publish(eventChannel, JSON.stringify(event));
}

function updateOrderState(event) {
    const current = orders.get(event.orderId);
    if (!current) {
        return;
    }

    const next = {...current };
    if (event.type === "PaymentSucceeded") next.status = "PAID";
    if (event.type === "PaymentFailed") next.status = "FAILED";
    if (event.type === "KitchenAccepted") next.status = "PREPARING";
    if (event.type === "FoodPrepared") next.status = "READY_FOR_DELIVERY";
    if (event.type === "DeliveryStarted") next.status = "DELIVERING";
    if (event.type === "Delivered") next.status = "COMPLETED";

    next.history = [...next.history, event];
    orders.set(event.orderId, next);
}

sub.subscribe(eventChannel).then(() => {
    console.log("order-service subscribed", eventChannel);
});

sub.on("message", (_channel, message) => {
    const event = JSON.parse(message);
    updateOrderState(event);
});

app.get("/health", (_req, res) => {
    res.send({ service: "order-service", mode: "choreography", status: "ok" });
});

app.post("/orders", async(req, res, next) => {
    try {
        const { items = [], address = "", total = 0 } = req.body;
        const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        const order = {
            orderId,
            items,
            address,
            total,
            status: "CREATED",
            createdAt: new Date().toISOString(),
            history: []
        };

        orders.set(orderId, order);
        await emit("OrderCreated", orderId, { items, address, total });

        res.status(202).send({
            message: "Order accepted and event emitted",
            orderId,
            status: "CREATED"
        });
    } catch (err) {
        next(err);
    }
});

app.get("/orders/:orderId", (req, res) => {
    const order = orders.get(req.params.orderId);
    if (!order) {
        return res.status(404).send({ error: "order not found" });
    }

    return res.send(order);
});

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).send({ error: "internal server error" });
});

const port = Number(process.env.PORT || 4101);
app.listen(port, () => {
    console.log(`order-service choreography running on ${port}`);
});