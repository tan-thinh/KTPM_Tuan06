const express = require("express");

const app = express();
app.use(express.json());

const delayMs = Number(process.env.KITCHEN_PREP_DELAY_MS || 700);

app.get("/health", (_req, res) => {
    res.send({ service: "kitchen-worker", status: "ok" });
});

app.post("/prepare", async(req, res) => {
    const { orderId, items } = req.body;
    await new Promise((resolve) => setTimeout(resolve, delayMs));

    if (!orderId) {
        return res.status(400).send({ error: "orderId is required" });
    }

    return res.send({
        orderId,
        prepared: true,
        itemsCount: Array.isArray(items) ? items.length : 0
    });
});

const port = Number(process.env.PORT || 4203);
app.listen(port, () => {
    console.log(`kitchen-worker running on ${port}`);
});