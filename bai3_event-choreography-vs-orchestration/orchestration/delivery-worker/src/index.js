const express = require("express");

const app = express();
app.use(express.json());

const failRate = Number(process.env.DELIVERY_FAIL_RATE || 0.1);
const delayMs = Number(process.env.DELIVERY_DELAY_MS || 900);

app.get("/health", (_req, res) => {
    res.send({ service: "delivery-worker", status: "ok" });
});

app.post("/deliver", async(req, res) => {
    const { orderId, address } = req.body;
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    if (!orderId || !address) {
        return res.status(400).send({ error: "orderId and address are required" });
    }

    if (Math.random() < failRate) {
        return res.status(503).send({ error: "no rider available" });
    }

    return res.send({
        orderId,
        delivered: true,
        riderId: `rider-${Math.floor(Math.random() * 200)}`
    });
});

const port = Number(process.env.PORT || 4204);
app.listen(port, () => {
    console.log(`delivery-worker running on ${port}`);
});