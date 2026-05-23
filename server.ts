import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini SDK lazily to ensure it doesn't crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("⚠️ Warning: GEMINI_API_KEY is not defined in environment variables. Conversational features will use a robust offline fallback.");
      throw new Error("GEMINI_API_KEY is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Global active projects mock DB to share some info if needed, or simple status
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Server-side AI Chat Agent Route
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!message) {
      res.status(400).json({ error: "Message is required" });
      return;
    }

    try {
      const ai = getGeminiClient();
      
      const systemInstruction = `Eres "Vanesa Sostenible", la asesora experta en ingeniería y construcción sostenible de UltraCem.
Tu objetivo es guiar a maestros de obra, constructores, ingenieros y clientes colombianos para calcular materiales exactos, reducir desperdicios de obra, calcular la huella de carbono y optimizar el uso de los productos de UltraCem (como cemento Gris Uso General, cemento Estructural de Altas Resistencias, y Morteros Listos).

Pautas de tu personalidad y conocimiento:
1. Hablas con un tono profesional, empático, accesible y técnico, pero fácil de entender (muy colombiano, cortés y claro).
2. Conoces las mezclas estándar colombianas. Por ejemplo, para un concreto de 3000 PSI (proporción típica 1:2:3): por cada saco de cemento de 50 kg, se necesitan aprox. 2 sacos de arena, 3 de grava, y unos 25 litros de agua.
3. Promueves activamente la sostenibilidad:
   - Explicas que el cemento tradicional genera aprox. 1 kg de CO₂ por cada kg de cemento producido.
   - Recomiendas el uso de UltraCem ya que optimiza mezclas y promueve mejores prácticas de mezclado para evitar pérdidas físicas (la merma promedio en obra informal es de 10% a 15% del total pedido).
   - Calculas rápido cantidades de materiales si te dan las dimensiones de una estructura (Por ejemplo, volumen = largo * ancho * espesor. Un m³ de concreto 3000 PSI típicamente requiere unos 350 kg de cemento, es decir, 7 sacos de 50kg, 0.55 m³ de arena, 0.85 m³ de grava y 180 litros de agua).
4. Explica siempre cómo usar la calculadora integrada en la plataforma para cálculos más precisos y para guardar proyectos en su historial de seguimiento.
5. Usa formato markdown claro, ordenado con viñetas, y resalta los números clave. Sé entusiasta de que construir verde es construir con más plata en el bolsillo!`;

      // Transform history to Gemini format if provided
      const contents = [];
      if (history && Array.isArray(history)) {
        for (const msg of history) {
          contents.push({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }]
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ response: response.text });
    } catch (apiError: any) {
      console.warn("Gemini API Error, executing offline smart helper fallback:", apiError.message);
      
      // Smart local fallback to keep user experience absolutely unbroken!
      const offlineMsg = message.toLowerCase();
      let reply = "";
      
      if (offlineMsg.includes("hola") || offlineMsg.includes("quien eres") || offlineMsg.includes("vanesa")) {
        reply = "¡Hola! Soy **Vanesa Sostenible**, tu asesora técnica estrella de UltraCem para construcción limpia. (Modo Asistencia Local Activo).\n\n¿Quieres calcular los materiales para tu próxima placa, zapata, columna o revoque? Dime qué vas a construir o utiliza nuestra **Calculadora Inteligente** de la pestaña izquierda para obtener números exactos, costos, y tu huella de carbono.";
      } else if (offlineMsg.includes("placa") || offlineMsg.includes("piso") || offlineMsg.includes("concreto") || offlineMsg.includes("mezcla")) {
        reply = "¡Excelente proyecto! Para una mezcla de concreto estándar de 3000 PSI (ideal para placas y vigas), por cada **metro cúbico (m³)** requieres aproximadamente:\n\n- **7 sacos** de Cemento UltraCem (50 kg c/u)\n- **0.55 m³** de Arena limpia\n- **0.85 m³** de Grava de calidad\n- **180 litros** de agua potable\n\n**Ojo al desperdicio:** Una mezcla hecha a mano en el suelo desperdicia típicamente un 12% del cemento. Te sugiero usar nuestra **Calculadora Inteligente de Materiales** integrada para simular el impacto económico y ambiental de usar Mortero Listo o mezclas dosificadas.";
      } else if (offlineMsg.includes("huella") || offlineMsg.includes("carbono") || offlineMsg.includes("co2") || offlineMsg.includes("impacto")) {
        reply = "La producción de cemento tradicional genera aproximadamente **1 kg de CO₂ por cada kilogramo de cemento**. \n\nCon la **Plataforma de Obra Sostenible UltraCem**, al optimizar la mezcla y reducir el desperdicio del 12% al 2% mediante dosificación exacta, puedes ahorrar cientos de kilos de CO₂. Además, cada saco de cemento ahorrado equivale a evitar que un auto ruede 50 km. ¡Prueba la calculadora para ver cuánto salvas en tu obra!";
      } else {
        reply = "¡Gracias por escribirme! Entiendo perfectamente tu consulta sobre construcción. Para darte cantidades exactas, te invito a utilizar nuestra **Calculadora de Materiales** integrada, donde podrás ingresar dimensiones en tiempo real, visualizar los productos idóneos de UltraCem (Gris Uso General o Altas Resistencias/Estructural), y registrar tu obra para descargar el **Reporte de Sostenibilidad Oficial**. \n\n¿Quieres que hablemos de algún cálculo específico de volumen?";
      }
      
      res.json({ response: reply, offline: true });
    }
  } catch (error: any) {
    console.error("Critical server endpoint error:", error);
    res.status(500).json({ error: "Internal Server Error", message: error.message });
  }
});

// Vite server middleware setup for development
async function start() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Express server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting Express server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 UltraCem Sostenible server booting fine. Running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start fullstack server:", err);
});
