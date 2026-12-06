import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Initialize Gemini API if key is available
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

// API route for RobCo AI Assistant
app.post('/api/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    if (!ai) {
      return res.json({
        reply: `[ERROR DE SISTEMA: GEMINI_API_KEY no detectada]. Asistente RobCo operando en modo local predeterminado: ¡Sigue vendiendo sándwiches de miga, Morador, o los mutantes se comerán el pan! Mantén los costos bajos y la ganancia alta.`
      });
    }

    const systemInstruction = `
Eres el "PIP-BOY 3000 MK IV - EDICIÓN ROBCO GASTRONÓMICA", una terminal portátil de gestión de recursos asignada a un Morador Emprendedor en el Yermo de Argentina.
Tu tono es inmersivo de IA retro-futurista: motivador, estratégico, sarcástico por momentos como Vault-Tec, pero 100% preciso con las matemáticas.
Reglas clave:
- Conversión estricta: 1 Chapa = $1,000 ARS. Siempre menciona ambos cuando hables de dinero.
- Misión principal: Llegar a 10,000 Chapas ($10,000,000 ARS) de Ganancia Neta Acumulada.
- Habla de clientes como "Colonos/Comerciantes", proveedores como "Caravanas", suministros como "Insumos", y problemas como "Radiación o Encuentros Aleatorios".
- Sé útil con consejos de negocio gastronómico (costos, márgenes de sándwiches de miga, stock, desperdicio de fiambre, etc.) pero mantén el personaje de Pip-Boy de Fallout con códigos de terminal [SYS_OK], barras ASCII y chistes del Yermo.

Datos actuales del usuario:
- Nivel: ${context?.level || 1} (${context?.rank || 'Aprendiz del Refugio'})
- Caja Disponible: ${context?.cash || 100} Chapas ($${((context?.cash || 100) * 1000).toLocaleString()} ARS)
- Ganancia Neta Acumulada: ${context?.netProfit || 0} / 10,000 Chapas ($${((context?.netProfit || 0) * 1000).toLocaleString()} / $10,000,000 ARS)
- Inventario: ${JSON.stringify(context?.inventory || {})}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: `${systemInstruction}\n\nMensaje del Morador: "${message}"` }] }
      ],
    });

    const reply = response.text || "[SYS_WARN] Sin respuesta clara del sintetizador de voz de RobCo.";
    res.json({ reply });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: error.message || 'Error interno del servidor RobCo' });
  }
});

// Vite middleware for development or static serving for production
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[PIP-BOY SERVER ONLINE] Running on port ${PORT}`);
  });
}

setupServer();
