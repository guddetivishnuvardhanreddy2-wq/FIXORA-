import express, { type NextFunction, type Request, type Response } from 'express';
import { SUPPORTED_LANGUAGES } from '../src/shared/types.ts';
import {
  validateChatRequest,
  validateCodeRequest,
  validateCompareRequest,
  validateConceptRequest,
  validateExecuteRequest,
  validateTestCaseRequest,
} from '../src/shared/validation.ts';
import {
  compareCodeOutput,
  detectLanguageRuntimes,
  executeCodeInSandbox,
  runTestCasesInSandbox,
} from './executor.ts';
import {
  chatWithMentorGemini,
  debugCodeWithGemini,
  explainCodeWithGemini,
  explainConceptWithGemini,
  fixCodeWithGemini,
  GeminiServiceError,
  optimizeCodeWithGemini,
  visualizeCodeWithGemini,
} from './gemini.ts';

export function createApiApp() {
  const app = express();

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
      service: 'FIXORA API',
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      supportedLanguages: SUPPORTED_LANGUAGES,
    });
  });

  app.get('/api/runtimes', async (req: Request, res: Response) => {
    try {
      const refresh = req.query.refresh === '1' || req.query.refresh === 'true';
      const runtimes = await detectLanguageRuntimes(refresh);
      res.json({ runtimes });
    } catch (err) {
      handleApiError(res, err);
    }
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

  app.post('/api/optimize', async (req: Request, res: Response) => {
    const validation = validateCodeRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await optimizeCodeWithGemini(
        validation.data.code,
        validation.data.language
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/visualize', async (req: Request, res: Response) => {
    const validation = validateCodeRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await visualizeCodeWithGemini(
        validation.data.code,
        validation.data.language
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/execute', async (req: Request, res: Response) => {
    const validation = validateExecuteRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await executeCodeInSandbox(
        validation.data.code,
        validation.data.language,
        validation.data.stdin
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/compare', async (req: Request, res: Response) => {
    const validation = validateCompareRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await compareCodeOutput(
        validation.data.code,
        validation.data.language,
        validation.data.stdin,
        validation.data.expectedOutput,
        {
          trimWhitespace: validation.data.trimWhitespace,
          caseInsensitive: validation.data.caseInsensitive,
        }
      );
      res.json(result);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  app.post('/api/testcases', async (req: Request, res: Response) => {
    const validation = validateTestCaseRequest(req.body);
    if (!validation.ok || !validation.data) {
      res.status(400).json({ error: validation.error });
      return;
    }

    try {
      const result = await runTestCasesInSandbox(
        validation.data.code,
        validation.data.language,
        validation.data.testCases,
        {
          trimWhitespace: validation.data.trimWhitespace,
          caseInsensitive: validation.data.caseInsensitive,
        }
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

  return app;
}

function handleApiError(res: Response, err: unknown): void {
  if (err instanceof GeminiServiceError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : 'Unexpected server error.';
  res.status(500).json({ error: message });
}
