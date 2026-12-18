import 'dotenv/config';
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  validateChatRequest,
  validateCodeRequest,
  validateConceptRequest,
} from './src/shared/validation.ts';
import {
  chatWithMentorGemini,
  debugCodeWithGemini,
  explainCodeWithGemini,
  explainConceptWithGemini,
  fixCodeWithGemini,
  GeminiServiceError,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

// Gracefully catch malformed JSON payloads
app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON in request body.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'CodeBuddy API',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

app.post('/api/explain', async (req: Request, res: Response) => {
  const validation = validateCodeRequest(req.body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await explainCodeWithGemini(
      validation.data.code,
      validation.data.language
    );
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/debug', async (req: Request, res: Response) => {
  const validation = validateCodeRequest(req.body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await debugCodeWithGemini(
      validation.data.code,
      validation.data.language
    );
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/fix', async (req: Request, res: Response) => {
  const validation = validateCodeRequest(req.body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const mode = validation.data.mode ?? 'beginner';
    const result = await fixCodeWithGemini(
      validation.data.code,
      validation.data.language,
      mode
    );
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/concept', async (req: Request, res: Response) => {
  const validation = validateConceptRequest(req.body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await explainConceptWithGemini(
      validation.data.topic,
      validation.data.language,
      validation.data.codeContext
    );
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const validation = validateChatRequest(req.body);
  if (!validation.ok || !validation.data) {
    res.status(400).json({ error: validation.error });
    return;
  }

  try {
    const result = await chatWithMentorGemini(
      validation.data.code,
      validation.data.language,
      validation.data.messages,
      validation.data.question
    );
    res.json(result);
  } catch (err) {
    handleApiError(res, err);
  }
});

function handleApiError(res: Response, err: unknown): void {
  if (err instanceof GeminiServiceError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  res.status(500).json({ error: message });
}

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodeBuddy server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CodeBuddy server:', err);
  process.exit(1);
});
