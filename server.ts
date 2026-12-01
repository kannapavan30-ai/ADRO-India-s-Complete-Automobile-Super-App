import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { config as loadDotenv } from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

loadDotenv();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "adro-super-app" });
  });

  app.post("/api/ai/insights", async (req, res) => {
    try {
      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "GEMINI_API_KEY_NOT_CONFIGURED",
          message:
            "Gemini AI insights require a configured GEMINI_API_KEY in Settings > Secrets.",
        });
        return;
      }

      const {
        title,
        variant,
        category,
        year,
        priceLabel,
        kms,
        fuel,
        transmission,
        ownership,
        city,
        marketMinLabel,
        marketMaxLabel,
      } = req.body || {};

      if (!title || !priceLabel) {
        res.status(400).json({
          error: "INVALID_REQUEST",
          message: "Vehicle title and priceLabel are required.",
        });
        return;
      }

      const prompt = [
        `Evaluate this Indian ${category || "vehicle"} listing for a buyer in ${city || "Hyderabad"}:`,
        `Vehicle: ${year || ""} ${title} ${variant || ""}`.trim(),
        `Asking Price: ${priceLabel}`,
        `Market Range in ${city || "region"}: ${marketMinLabel || "N/A"} to ${marketMaxLabel || "N/A"}`,
        `Usage: ${kms || "N/A"} km, ${fuel || "Petrol"}, ${transmission || "Manual"}, ${ownership || "1st Owner"}`,
        `Provide a concise, practical buyer verdict (max 55 words) focusing on value for money, running cost, and what to inspect before closing.`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "You are an experienced Indian automotive inspector and valuation analyst for ADRO. Keep responses crisp, objective, practical, and tailored to Indian roads, RTO transfers, and resale liquidity.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: "Short 4-7 word buyer verdict headline.",
              },
              verdict: {
                type: Type.STRING,
                description: "Concise 2-sentence assessment of price and condition.",
              },
              inspectionTip: {
                type: Type.STRING,
                description: "One specific mechanical or document check before buying.",
              },
              priceRating: {
                type: Type.STRING,
                description: "One of: GREAT PRICE, FAIR PRICE, or SLIGHTLY HIGH",
              },
            },
            required: ["headline", "verdict", "inspectionTip", "priceRating"],
          },
        },
      });

      const raw = (response.text ?? "{}").trim();
      const parsed = JSON.parse(raw);
      res.json({ insight: parsed });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to generate AI insight.";
      res.status(502).json({
        error: "AI_INSIGHTS_FAILED",
        message,
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ADRO server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
