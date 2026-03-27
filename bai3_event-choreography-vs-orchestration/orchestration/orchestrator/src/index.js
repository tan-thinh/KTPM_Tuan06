const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const paymentUrl = process.env.PAYMENT_URL || "http://payment-worker:4202";
const kitchenUrl = process.env.KITCHEN_URL || "http://kitchen-worker:4203";
const deliveryUrl = process.env.DELIVERY_URL || "http://delivery-worker:4204";
const requestTimeoutMs = Number(process.env.REQUEST_TIMEOUT_MS || 2000);
const maxRetries = Number(process.env.MAX_RETRIES || 2);

const orders = new Map();

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetry(name, fn) {
    let attempt = 0;
    let lastError;

    while (attempt <= maxRetries) {
        try {
            return await fn();
        } catch (err) {
            lastError = err;
            attempt += 1;
            if (attempt > maxRetries) {
                break;
            }
            await sleep(200 * attempt);
            console.log(`${name} retry ${attempt}`);
        }
    }

    throw lastError;
}

app.get("/health", (_req, res) => {
    res.send({ service: "orchestrator", status: "ok" });
});

app.post("/orders", async(req, res, next) => {
    const { items = [], address = "", total = 0 } = req.body;
    const orderId = `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const state = {
        orderId,
        items,
        address,
        total,
        status: "CREATED",
        steps: []
    };

    orders.set(orderId, state);

    try {
        state.status = "PROCESSING_PAYMENT";
        const payment = await callWithRetry("payment", () =>
            axios.post(`${paymentUrl}/pay`, { orderId, total }, { timeout: requestTimeoutMs })
        );
        state.steps.push({ step: "payment", result: payment.data });

        state.status = "PREPARING_FOOD";
        const kitchen = await callWithRetry("kitchen", () =>
            axios.post(`${kitchenUrl}/prepare`, { orderId, items }, { timeout: requestTimeoutMs })
        );
        state.steps.push({ step: "kitchen", result: kitchen.data });

        state.status = "DELIVERING";
        const delivery = await callWithRetry("delivery", () =>
            axios.post(`${deliveryUrl}/deliver`, { orderId, address }, { timeout: requestTimeoutMs })
        );
        state.steps.push({ step: "delivery", result: delivery.data });

        state.status = "COMPLETED";
        return res.status(201).send(state);
    } catch (err) {
        state.status = "FAILED";
        state.error = err.response ? err.response.data : { message: err.message };
        return res.status(502).send(state);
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

const port = Number(process.env.PORT || 4201);
app.listen(port, () => {
    console.log(`orchestrator running on ${port}`);
});