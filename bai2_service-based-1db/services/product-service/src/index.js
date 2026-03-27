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
    res.send({ service: "product-service", status: "ok" });
});

app.get("/products", async(_req, res) => {
    const result = await pool.query("SELECT id, name, price FROM products ORDER BY id ASC");
    res.send(result.rows);
});

app.post("/products", async(req, res) => {
    const { name, price } = req.body;
    const numericPrice = Number(price);

    if (!name || Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).send({ error: "valid name and price are required" });
    }

    const result = await pool.query(
        "INSERT INTO products(name, price) VALUES($1, $2) RETURNING id, name, price", [name, numericPrice]
    );
    return res.status(201).send(result.rows[0]);
});

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).send({ error: "internal server error" });
});

const port = Number(process.env.PORT || 3002);
app.listen(port, () => {
    console.log(`product-service running on ${port}`);
});