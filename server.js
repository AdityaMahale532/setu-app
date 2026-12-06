import "dotenv/config";
import express from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeInput, translateResult, normalizeLanguage } from "./src/geminiService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Allowed image MIME types for prescription, medicine strip, report, or scene photos
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

// Store uploads in memory only (no disk persistence of sensitive medical photos)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max per image
    files: 4, // Up to 4 photos per request
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `Unsupported file type (${file.mimetype}). Please upload a JPG, PNG, WebP, or GIF image.`
        )
      );
    }
  },
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));
// Expose sample test inputs cleanly for one-click testing in the UI
app.use("/samples", express.static(path.join(__dirname, "samples")));

/**
 * Health check endpoint (does not reveal any secrets).
 */
app.get("/api/health", (_req, res) => {
  const key = (process.env.GEMINI_API_KEY || "").trim();
  const hasApiKey = Boolean(key && key !== "your_key_here");
  res.json({
    ok: true,
    configured: hasApiKey,
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  });
});

/**
 * POST /api/analyze
 * Accepts multipart/form-data with optional `text`, `language`, and `images` files.
 * Returns strictly structured JSON matching Setu's responseSchema.
 */
app.post("/api/analyze", upload.array("images", 4), async (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text : "";
    const language = normalizeLanguage(req.body?.language);
    const files = (req.files || []).map((file) => ({
      buffer: file.buffer,
      mimeType: file.mimetype,
      originalname: file.originalname,
    }));

    if (!text.trim() && files.length === 0) {
      return res.status(400).json({
        error: "Please enter text, speak via microphone, or upload at least one photo.",
      });
    }

    const result = await analyzeInput({ text, files, language });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

/**
 * POST /api/translate
 * Translates an existing structured Setu JSON object into English, Hindi, or Marathi.
 */
app.post("/api/translate", async (req, res, next) => {
  try {
    const { data, language } = req.body || {};
    if (!data || typeof data !== "object") {
      return res.status(400).json({ error: "Missing structured analysis data to translate." });
    }
    const targetLanguage = normalizeLanguage(language);
    const translated = await translateResult(data, targetLanguage);
    return res.json(translated);
  } catch (err) {
    return next(err);
  }
});

/**
 * Centralized error handler so Multer, validation, and Gemini API errors return clean JSON.
 */
app.use((err, _req, res, _next) => {
  console.error("[Setu API Error]", err?.message || err);

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each uploaded image must be 5 MB or smaller."
        : err.code === "LIMIT_FILE_COUNT"
          ? "You can upload up to 4 images at a time."
          : err.message;
    return res.status(400).json({ error: message });
  }

  const statusCode = err?.statusCode || err?.status || 500;
  const safeMessage =
    statusCode === 503 || statusCode === 400
      ? err.message
      : "Could not complete analysis right now. Please check your Gemini API key/network and try again. In an emergency call 112.";

  return res.status(statusCode >= 400 && statusCode < 600 ? statusCode : 500).json({
    error: safeMessage,
  });
});

app.listen(PORT, () => {
  console.log(`Setu server running at http://localhost:${PORT}`);
});
