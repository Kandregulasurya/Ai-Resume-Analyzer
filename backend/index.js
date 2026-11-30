const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config({ quiet: true });

const app = express();
const PORT = Number(process.env.PORT) || 5959;

const connectDB = require("./database/db");
const resumeRoutes = require("./routes/resumeRoute");
const { notFound, errorHandler } = require("./middleware/errorHandler");

if (!process.env.GEMINI_API_KEY) {
  console.warn("⚠️  GEMINI_API_KEY is not set. Analysis requests will fail.");
}

app.disable("x-powered-by");

const allowedOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length
      ? (origin, callback) =>
          !origin || allowedOrigins.includes(origin)
            ? callback(null, true)
            : callback(new Error("Origin not allowed by CORS"))
      : true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: Math.round(process.uptime()),
  });
});

app.use("/api/resume", resumeRoutes);

app.use(notFound);
app.use(errorHandler);

const start = () => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });

  // Resume analysis is fully in-memory, so a database outage must not take
  // the whole API down. Connection status is reported by /api/health.
  connectDB().catch((error) => {
    console.warn(`⚠️  Database unavailable: ${error.message}`);
    console.warn("   The analyzer will still work; DB-backed features are disabled.");
  });
};

start();
