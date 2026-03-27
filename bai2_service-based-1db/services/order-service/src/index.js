const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST || "postgres",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "shopdb"
});

app.get("/health", (_req, res) => {
    res.send({ service: "order-service", status: "ok" });
});

app.get("/orders", async(_req, res) => {
    const result = await pool.query(
        `SELECT o.id, o.user_id, u.name AS user_name, o.product_id, p.name AS product_name, o.qty, o.created_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     JOIN products p ON p.id = o.product_id
     ORDER BY o.id ASC`
    );
    res.send(result.rows);
});

app.post("/orders", async(req, res) => {
    const { user_id, product_id, qty } = req.body;
    const parsedQty = Number(qty);

    if (!user_id || !product_id || Number.isNaN(parsedQty) || parsedQty <= 0) {
        return res.status(400).send({ error: "user_id, product_id and qty > 0 are required" });
    }

    try {
        const result = await pool.query(
            "INSERT INTO orders(user_id, product_id, qty) VALUES($1, $2, $3) RETURNING id, user_id, product_id, qty, created_at", [user_id, product_id, parsedQty]
        );
        return res.status(201).send(result.rows[0]);
    } catch (err) {
        if (err.code === "23503") {
            return res.status(400).send({ error: "user_id or product_id does not exist" });
        }
        throw err;
    }
});

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).send({ error: "internal server error" });
});

const port = Number(process.env.PORT || 3003);
app.listen(port, () => {
    console.log(`order-service running on ${port}`);
});