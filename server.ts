import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

import { MapController } from "./src/controllers/mapController";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const mapController = new MapController();

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setTimeout(10000, () => {
    if (!res.headersSent) {
      res.status(503).json({ error: "Request Timeout" });
    }
  });
  next();
});

const clients: Record<string, { count: number; resetAt: number }> = {};
app.use((req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || "unknown";
  const now = Date.now();
  if (!clients[ip] || now > clients[ip].resetAt) {
    clients[ip] = { count: 1, resetAt: now + 60000 };
  } else {
    clients[ip].count++;
  }
  if (clients[ip].count > 100) {
    res.status(429).json({ error: "Too Many Requests" });
    return;
  }
  next();
});

const safeLog = (level: string, message: string, meta?: any) => {
  try {
    const payload = JSON.stringify({ level, message, meta, timestamp: new Date().toISOString() });
    console.log(payload);
  } catch (err) {
    console.log(`[${level}] ${message}`);
  }
};

const apiKey = process.env.GEMINI_API_KEY || "";
let ai: GoogleGenAI | null = null;
if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  } catch (err: any) {
    safeLog("ERROR", "Failed to initialize GoogleGenAI", err.message);
  }
}

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};

app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    geminiInitialized: !!ai,
    environment: process.env.NODE_ENV || "development"
  });
});

app.post("/api/map/snap-to-roads-detailed", asyncHandler(async (req: Request, res: Response) => {
  await mapController.snapToRoads(req, res);
}));

app.post("/api/map/snap-to-roads", asyncHandler(async (req: Request, res: Response) => {
  const { coords } = req.body;
  if (!coords || !Array.isArray(coords)) {
    res.status(400).json({ error: "Invalid coords array payload" });
    return;
  }

  const googleMapsKey = process.env.GOOGLE_MAPS_API_KEY || "";
  if (!googleMapsKey) {
    const smoothed = coords.map((c: any, index: number) => ({
      location: { 
        latitude: Number(c.lat || c.latitude || 34.5553), 
        longitude: Number(c.lng || c.longitude || 69.2075) 
      },
      originalIndex: index,
      placeId: "ChIJb_zC7dZ8vDkR8yH-vT_A1xY"
    }));
    res.json({ snappedPoints: smoothed });
    return;
  }

  try {
    const pathQuery = coords.map((c: any) => `${c.lat || c.latitude},${c.lng || c.longitude}`).join('|');
    const url = `https://roads.googleapis.com/v1/snapToRoads?path=${encodeURIComponent(pathQuery)}&interpolate=true&key=${googleMapsKey}`;
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    safeLog("ERROR", "SnapToRoads API request failed", error.message);
    res.status(500).json({ error: error.message || "Failed to contact Roads API" });
  }
}));

app.post("/api/chat", asyncHandler(async (req: Request, res: Response) => {
  const { messages, model, latLng } = req.body;
  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid messages payload" });
    return;
  }

  const selectedModel = model === 'lite' ? 'gemini-3.1-flash-lite' : 'gemini-3.5-flash';
  const systemInstruction = 
    "You are SafarKo Assistant (سفرکو دستیار), the premier smart AI travel guide and ride-hailing advisor for SafarKo in Kabul, Afghanistan. " +
    "SafarKo is Afghanistan's modern ride-hailing platform specializing in motorcycle transport (and expanding to cars and deliveries) inside Kabul City. " +
    "Speak politely and professionally. You natively understand and respond in Dari/Persian (RTL), Pashto (RTL), and English (LTR). " +
    "Help users with landmark routing, road conditions, safety tips (like wearing a helmet on motorbikes), fare estimates, and booking instructions. " +
    "When responding to geographic queries or landmarks inside Kabul, refer to verified locations or Google Maps data if available. " +
    "Always suggest that the user can book a convenient, safe, and cheap motorcycle ride right in the SafarKo app simulator. Keep responses concise.";

  if (!ai) {
    safeLog("WARN", "Gemini API key is not configured or client failed; using local fallback");
    res.json({
      text: "سلام! من آفلاین هستم اما به عنوان دستیار هوشمند سفرکو آماده‌ام. سفرکو ترانسپورت ارزان و سریع موترسایکل را در کابل و سراسر افغانستان برای شما مهیا می‌سازد. لطفاً مقصد خود را تعریف کنید تا سفر را آغاز کنیم.\n\nHello! I am currently running in offline fallback mode. SafarKo offers fast, safe, and cost-effective motorcycle rides in Kabul. Please select your pickup and destination in the app simulator to book!",
      groundingChunks: []
    });
    return;
  }

  try {
    const hasValidCoords = latLng && typeof latLng.latitude === "number" && typeof latLng.longitude === "number";
    const tools = (selectedModel === 'gemini-3.5-flash' && hasValidCoords) ? [{ googleMaps: {} }] : [];
    
    const config: any = { systemInstruction };
    if (tools.length > 0) {
      config.tools = tools;
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: latLng.latitude || 34.5553,
            longitude: latLng.longitude || 69.2075
          }
        }
      };
    }

    const contents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || "" }]
    }));

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config
    });

    const text = response.text || "تشکر از تماس شما با سفرکو. لطفاً بفرمایید چطور می‌توانم کمک کنم؟";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    res.json({ text, groundingChunks });
  } catch (error: any) {
    safeLog("ERROR", "Gemini API failed runtime operation", error.message);
    res.json({
      text: "سلام! من آفلاین هستم اما به عنوان دستیار هوشمند سفرکو آماده‌ام. سفرکو ترانسپورت ارزان و سریع موترسایکل را در کابل و سراسر افغانستان برای شما مهیا می‌سازد. لطفاً مقصد خود را تعریف کنید تا سفر را آغاز کنیم.\n\nHello! I am currently running in offline fallback mode. SafarKo offers fast, safe, and cost-effective motorcycle rides in Kabul. Please select your pickup and destination in the app simulator to book!",
      groundingChunks: []
    });
  }
}));

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  safeLog("ERROR", "Unhandled global error", err.message || err);
  if (!res.headersSent) {
    res.status(500).json({ error: "Internal Server Error" });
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

  const server = app.listen(PORT, "0.0.0.0", () => {
    safeLog("INFO", `Server running on port ${PORT}`);
  });

  const shutdown = () => {
    safeLog("INFO", "Shutting down Express server gracefully");
    server.close(() => {
      safeLog("INFO", "Server stopped");
      process.exit(0);
    });
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

startServer();
