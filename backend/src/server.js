import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mysql from "mysql2/promise";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || "change-this-secret";

const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 4000),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "wifi_manager",
  waitForConnections: true,
  connectionLimit: 10,
  ssl:
    process.env.DB_SSL === "false"
      ? undefined
      : { minVersion: "TLSv1.2", rejectUnauthorized: true },
});

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: "Unauthorized" });
  try {
    req.admin = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, service: "swdtc-wifi-backend" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ message: "Missing credentials" });
    }

    const [rows] = await pool.query(
      "SELECT id, username, password_hash, full_name FROM admins WHERE username = ? LIMIT 1",
      [username]
    );

    let valid = false;
    let admin = rows[0];

    if (admin) {
      valid = await bcrypt.compare(password, admin.password_hash);
    } else if (
      process.env.ADMIN_USER &&
      process.env.ADMIN_PASS &&
      username === process.env.ADMIN_USER &&
      password === process.env.ADMIN_PASS
    ) {
      valid = true;
      admin = { id: 0, username, full_name: "Administrator" };
    }

    if (!valid) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username, full_name: admin.full_name },
      JWT_SECRET,
      { expiresIn: "12h" }
    );
    return res.json({ token, admin: { username: admin.username, full_name: admin.full_name } });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

app.get("/api/users", authMiddleware, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, username, password, full_name AS name, package_speed AS pkg,
              DATE_FORMAT(expiry_date, '%Y-%m-%d') AS expiry, status, mac_address AS mac
       FROM wifi_users ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/api/users", authMiddleware, async (req, res) => {
  try {
    const { username, password, name, pkg, expiry, status, mac } = req.body || {};
    const [result] = await pool.query(
      `INSERT INTO wifi_users (username, password, full_name, package_speed, expiry_date, status, mac_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [username, password, name, pkg || "100 / 50 Mbps", expiry, status || "active", mac || ""]
    );
    res.status(201).json({ id: result.insertId, username, name, pkg, expiry, status, mac });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.put("/api/users/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { username, password, name, pkg, expiry, status, mac } = req.body || {};
    await pool.query(
      `UPDATE wifi_users
       SET username = ?, password = ?, full_name = ?, package_speed = ?, expiry_date = ?, status = ?, mac_address = ?
       WHERE id = ?`,
      [username, password, name, pkg, expiry, status, mac || "", id]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.delete("/api/users/:id", authMiddleware, async (req, res) => {
  try {
    await pool.query("DELETE FROM wifi_users WHERE id = ?", [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.post("/api/vouchers", authMiddleware, async (req, res) => {
  try {
    const count = Math.min(20, Math.max(1, Number(req.body?.count) || 4));
    const pkg = req.body?.pkg || "50 / 20 Mbps";
    const created = [];
    for (let i = 0; i < count; i++) {
      const code = "WF-" + Math.random().toString(36).substring(2, 8).toUpperCase();
      await pool.query("INSERT INTO vouchers (code, package_speed) VALUES (?, ?)", [code, pkg]);
      created.push({ code, pkg });
    }
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.get("/api/settings", authMiddleware, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT ssid, gateway_ip AS gatewayIp, max_session_hours AS maxSessionHours FROM wifi_settings WHERE id = 1"
    );
    res.json(rows[0] || { ssid: "SWDTC_FreeWiFi", gatewayIp: "192.168.10.1", maxSessionHours: 8 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/api/settings", authMiddleware, async (req, res) => {
  try {
    const { ssid, gatewayIp, maxSessionHours } = req.body || {};
    await pool.query(
      `INSERT INTO wifi_settings (id, ssid, gateway_ip, max_session_hours)
       VALUES (1, ?, ?, ?)
       ON DUPLICATE KEY UPDATE ssid = VALUES(ssid), gateway_ip = VALUES(gateway_ip), max_session_hours = VALUES(max_session_hours)`,
      [ssid, gatewayIp, Number(maxSessionHours) || 8]
    );
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`SWDTC Wi-Fi API running on port ${PORT}`);
});
