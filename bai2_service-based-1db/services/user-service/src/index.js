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
    res.send({ service: "user-service", status: "ok" });
});

app.get("/users", async(_req, res) => {
    const result = await pool.query("SELECT id, name, email FROM users ORDER BY id ASC");
    res.send(result.rows);
});

app.post("/users", async(req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).send({ error: "name and email are required" });
    }

    try {
        const result = await pool.query(
            "INSERT INTO users(name, email) VALUES($1, $2) RETURNING id, name, email", [name, email]
        );
        return res.status(201).send(result.rows[0]);
    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).send({ error: "email already exists" });
        }
        throw err;
    }
});

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).send({ error: "internal server error" });
});

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
    console.log(`user-service running on ${port}`);
});