const express = require("express");

const app = express();
app.use(express.json());

const failRate = Number(process.env.PAYMENT_FAIL_RATE || 0.2);
const delayMs = Number(process.env.PAYMENT_DELAY_MS || 500);

app.get("/health", (_req, res) => {
    res.send({ service: "payment-worker", status: "ok" });
});

app.post("/pay", async(req, res) => {
    const { orderId, total } = req.body;
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    if (!orderId) {
        return res.status(400).send({ error: "orderId is required" });
    }

    if (Math.random() < failRate) {
        return res.status(503).send({ error: "payment gateway busy" });
    }

    return res.send({
        orderId,
        total,
        paid: true,
        transactionId: `tx-${Date.now()}`
    });
});

const port = Number(process.env.PORT || 4202);
app.listen(port, () => {
    console.log(`payment-worker running on ${port}`);
});