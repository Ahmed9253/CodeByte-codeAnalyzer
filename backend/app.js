import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ai_router from "./routes/code_review_route.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Load env from project root or backend/.env (local dev convenience)
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({ service: "bytereview-api", status: "ok" });
});

app.get("/api/health", (_req, res) => {
  const hasApiKey = Boolean(
    process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY,
  );
  res.json({ ok: true, apiKeyConfigured: hasApiKey });
});

app.use("/api", ai_router);

export default app;
