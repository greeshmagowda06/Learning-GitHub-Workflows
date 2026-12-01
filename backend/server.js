const express = require("express");
const mongoose = require("mongoose");
const helmet = require("helmet");

// This service has only read-only routes and no cookie-based authentication.
// nosemgrep: javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
const app = express();
app.use(helmet());

const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGO_URI;

if (!mongoUri) {
  throw new Error("MONGO_URI must be set");
}

app.get("/", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/health", (_request, response) => {
  const connected = mongoose.connection.readyState === 1;
  response.status(connected ? 200 : 503).json({
    status: connected ? "ok" : "unavailable",
    database: connected ? "connected" : "disconnected",
  });
});

async function startServer() {
  await mongoose.connect(mongoUri);
  app.listen(port, "0.0.0.0", () => {
    console.log(`Backend listening on port ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start backend:", error);
  process.exitCode = 1;
});
