import 'dotenv/config';
import http from 'http';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/gemini/ask', async (req, res) => {
    try {
      const { prompt, visionContext } = req.body as {
        prompt?: string;
        visionContext?: {
          sceneSummary?: string;
          objects?: Array<{ label: string; confidence: number }>;
          ocrText?: string[];
        };
      };

      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({ error: 'Prompt text is required.' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Hybrid Cloud is not configured on this server. Add GEMINI_API_KEY in Settings > Secrets, or continue using offline tools.',
        });
        return;
      }

      const contextBlock = visionContext
        ? `\n\nMirage On-Device Vision JSON Context:\n${JSON.stringify(visionContext, null, 2)}`
        : '';

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `${prompt.trim()}${contextBlock}`,
        config: {
          systemInstruction:
            'You are the optional Hybrid Cloud fallback for Cactus Field, a concise mobile-first assistant. Keep responses clear, practical, and under 120 words unless asked for detail. SAFETY RULE: Never provide emergency medical or first-aid instructions—if the user asks about a medical emergency, immediately direct them to open the verified offline Emergency SOS tab and call 112/911.',
        },
      });

      res.json({
        text: response.text ?? 'No response returned from Gemini.',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Upstream Gemini request failed.';
      res.status(502).json({ error: msg });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Cactus Field server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
