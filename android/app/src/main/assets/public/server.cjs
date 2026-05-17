var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var ai = new import_genai.GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
});
async function startServer() {
  const app = (0, import_express.default)();
  const PORT = 3e3;
  app.use(import_express.default.json());
  app.post("/api/safety-check", async (req, res) => {
    try {
      const { latitude, longitude, locationName } = req.body;
      if (!latitude || !longitude) {
        return res.status(400).json({ error: "Coordinates are required" });
      }
      const prompt = `Analysiere den Drohnen-Flugort "${locationName || "Unbekannt"}" bei den Koordinaten ${latitude}, ${longitude}. 
      Identifiziere potenzielle Hindernisse f\xFCr Drohnen (UAS), die nicht direkt auf einer Standardkarte oder dem dipul-Tool sichtbar sein k\xF6nnten. 
      Suche nach:
      - Lokalen Besonderheiten wie Mikroklima-Effekten (Fallwinde an Klippen)
      - Nicht kartierten Hindernissen wie Vogelschutzgebieten, die tempor\xE4r aktiv sind
      - Privatsph\xE4re-sensiblen Zonen wie Freib\xE4dern, Schulen oder exklusiven Wohnanlagen
      - Bekannten St\xF6rquellen f\xFCr GPS oder Funk (Industriegebiete, Forschungszentren)
      - Hochspannungsmasten, die oft in Satellitenbildern schwer zu erkennen sind
      
      Antworte auf Deutsch und sei sehr pr\xE4zise.`;
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: import_genai.Type.OBJECT,
            properties: {
              obstacles: {
                type: import_genai.Type.ARRAY,
                items: {
                  type: import_genai.Type.OBJECT,
                  properties: {
                    type: { type: import_genai.Type.STRING, description: "Art des Hindernisses (z.B. Stromleitung, Privatgrundst\xFCck, Vogelschutz)" },
                    severity: { type: import_genai.Type.STRING, enum: ["Low", "Medium", "High"], description: "Einsch\xE4tzung des Risikos" },
                    description: { type: import_genai.Type.STRING, description: "Details zum Risiko an diesem Ort" },
                    action: { type: import_genai.Type.STRING, description: "Empfohlene Vorsichtsma\xDFnahme f\xFCr den Piloten" }
                  },
                  required: ["type", "severity", "description", "action"]
                }
              },
              overall_safety_score: { type: import_genai.Type.INTEGER, description: "Sicherheits-Score von 1-100 basierend auf den Funden" },
              summary: { type: import_genai.Type.STRING, description: "Professionelle Einsch\xE4tzung der Lage" }
            },
            required: ["obstacles", "overall_safety_score", "summary"]
          }
        }
      });
      res.json(JSON.parse(response.text));
    } catch (error) {
      console.error("Safety check error:", error);
      res.status(500).json({ error: "Failed to perform safety check" });
    }
  });
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
