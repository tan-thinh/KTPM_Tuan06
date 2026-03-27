const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST || "postgres",
    port: Number(process.env.DB_PORT || 5432),
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "testdb"
});

async function initDb() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS items (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL
        );
    `);
}

initDb()
    .then(() => console.log("Connected PostgreSQL and ensured schema"))
    .catch((err) => {
        console.error("Database initialization failed", err);
        process.exit(1);
    });

// API test
app.get("/", (req, res) => {
    res.send("API is running with PostgreSQL...");
});

// create data
app.post("/add", async(req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).send({ error: "name is required" });
    }

    const result = await pool.query(
        "INSERT INTO items(name) VALUES($1) RETURNING id, name", [name]
    );
    return res.send(result.rows[0]);
});

// get data
app.get("/items", async(req, res) => {
    const result = await pool.query("SELECT id, name FROM items ORDER BY id ASC");
    res.send(result.rows);
});

app.listen(3000, () => console.log("Server running on port 3000"));