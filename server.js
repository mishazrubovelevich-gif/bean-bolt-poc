// Bean & Bolt web service: serves the page and the catalog from Postgres.
// The connection string comes from the DATABASE_URL environment variable.
// Never write it in this file or anywhere in the repository.
const path = require("path");
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;

let pool = null;
if (DATABASE_URL) {
  const isLocal = /@(localhost|127\.0\.0\.1)[:/]/.test(DATABASE_URL);
  pool = new Pool({
    connectionString: DATABASE_URL,
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 3,
  });
} else {
  console.warn("DATABASE_URL is not set. /api/catalog will return an error.");
}

app.get("/api/catalog", async (req, res) => {
  if (!pool) return res.status(503).json({ error: "Database is not configured." });
  try {
    const { rows } = await pool.query(
      "select sku, name, roast, bag, price from catalog order by name, bag"
    );
    res.json({ source: "postgres", items: rows });
  } catch (err) {
    console.error("Catalog query failed:", err.message);
    res.status(500).json({ error: "Could not load the catalog from the database." });
  }
});

// Only these files are public. Everything else in the repo stays private to the server.
const send = (file) => (req, res) => res.sendFile(path.join(__dirname, file));
app.get("/", send("index.html"));
app.get("/index.html", send("index.html"));
app.get("/sample-orders.json", send("sample-orders.json"));
app.get("/catalog.json", send("catalog.json"));

app.listen(PORT, () => console.log("Bean & Bolt running on port " + PORT));
