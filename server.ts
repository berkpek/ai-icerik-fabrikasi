import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// AI Content Generation API
app.post("/api/generate", async (req, res) => {
  const { productName, description } = req.body;

  if (!productName || !description) {
    return res.status(400).json({ error: "Product name and description are required" });
  }

  try {
    const prompt = `
      Sen profesyonel bir dijital pazarlama asistanısın. 
      Aşağıdaki ürünü analiz et ve içerik üret:
      Ürün Adı: ${productName}
      Açıklama: ${description}

      Lütfen şu 3 bölümü oluştur:
      1. Teknik Analiz (Kategori ve teknik özellikler listesi - JSON formatında)
      2. Görsel Prompt (DALL-E/Midjourney için yüksek kaliteli İngilizce prompt. Işık, stil ve kompozisyon detayları içermeli.)
      3. Sosyal Medya Senaryosu (Reels/TikTok için 15 saniyelik, heyecan verici bir Türkçe senaryo.)

      Yanıtını şu JSON yapısında ver:
      {
        "analysis": {
          "category": "string",
          "specs": ["string"]
        },
        "imagePrompt": "string",
        "videoScript": "string"
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                specs: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["category", "specs"]
            },
            imagePrompt: { type: Type.STRING },
            videoScript: { type: Type.STRING }
          },
          required: ["analysis", "imagePrompt", "videoScript"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json(result);
  } catch (error: any) {
    console.error("AI Generation Error:", error);
    res.status(500).json({ error: error.message || "An error occurred during generation" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
