import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { Type } from '@google/genai';
import { CAREERS, EVIDENCE_HIERARCHY } from './src/data/careers.ts';
import { compareOffers, estimateSalary } from './src/lib/engines.ts';
import {
  parseJsonSafe,
  validateAdvisorPayload,
  validateOffersInput,
  validateSalaryEstimateInput,
} from './src/lib/validators.ts';
import {
  extractUpstreamError,
  getGeminiClient,
  registerGeminiFeatureRoutes,
  sanitizeErrorForLog,
  withTimeout,
  withTransientRetry,
} from './server/geminiServices.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';
const VALID_CAREER_IDS = new Set(CAREERS.map((c) => c.id));

const app = express();
app.disable('x-powered-by');

// Security headers safe for AI Studio iframe previews (do NOT set X-Frame-Options)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=()');
  next();
});

// Same-origin / allowed-origin guard for mutating API routes (no wildcard CORS)
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  const origin = req.headers.origin;
  if (!origin) {
    return next();
  }
  try {
    const originHost = new URL(origin).hostname;
    const requestHost = (req.headers.host ?? '').split(':')[0];
    const appUrlHost = process.env.APP_URL ? new URL(process.env.APP_URL).hostname : null;
    const allowed =
      originHost === requestHost ||
      originHost === 'localhost' ||
      originHost === '127.0.0.1' ||
      (appUrlHost !== null && originHost === appUrlHost);
    if (!allowed) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
  } catch {
    res.status(403).json({ error: 'Invalid request origin.' });
    return;
  }
  next();
});

// Lightweight in-memory sliding-window rate limiter for AI endpoints
const aiRateBuckets = new Map<string, number[]>();
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 30;

function aiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const history = (aiRateBuckets.get(ip) ?? []).filter((ts) => now - ts < AI_RATE_WINDOW_MS);
  if (history.length >= AI_RATE_MAX_REQUESTS) {
    const oldest = history[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((AI_RATE_WINDOW_MS - (now - oldest)) / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    res.status(429).json({
      error: `Too many AI requests from this session. Please wait ${retryAfterSec}s before retrying.`,
    });
    return;
  }
  history.push(now);
  aiRateBuckets.set(ip, history);
  if (aiRateBuckets.size > 1000) {
    for (const [k, list] of aiRateBuckets.entries()) {
      if (list.every((ts) => now - ts >= AI_RATE_WINDOW_MS)) {
        aiRateBuckets.delete(k);
      }
    }
  }
  next();
}

app.use(
  ['/api/advisor', '/api/docs', '/api/match', '/api/research'],
  aiRateLimiter
);

const smallJsonParser = express.json({ limit: '256kb' });
app.use((req, res, next) => {
  if (req.path.startsWith('/api/docs') || req.path.startsWith('/api/match')) {
    return next();
  }
  return smallJsonParser(req, res, next);
});

registerGeminiFeatureRoutes(app);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'careerpilot-ai',
    advisorConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
  });
});

app.get('/api/metadata', (_req, res) => {
  res.json({
    careersCount: CAREERS.length,
    evidenceHierarchy: Object.values(EVIDENCE_HIERARCHY),
    methodology: {
      salaryModel:
        'Deterministic reference table lookup multiplied by documented experience, geography, and employer-scale factors (not an ML or Random Forest model).',
      trainedModelBundled: false,
      disclaimer:
        'Compensation figures use illustrative reference baselines tagged Tier 5 (unverified_reference). Structural outlook cites public labor statistics.',
    },
  });
});

app.post('/api/salary/estimate', (req, res) => {
  const validated = validateSalaryEstimateInput(req.body, VALID_CAREER_IDS);
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }
  try {
    const result = estimateSalary(validated.value, CAREERS);
    res.json(result);
  } catch (err) {
    console.error('Salary estimate error:', sanitizeErrorForLog(err));
    res.status(400).json({ error: 'Invalid salary estimation input.' });
  }
});

app.post('/api/compensation/compare', (req, res) => {
  const validated = validateOffersInput(req.body);
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }
  try {
    const comparison = compareOffers(validated.offers);
    res.json(comparison);
  } catch (err) {
    console.error('Compensation comparison error:', sanitizeErrorForLog(err));
    res.status(400).json({ error: 'Invalid offer comparison payload.' });
  }
});

app.post('/api/advisor', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        'Gemini advisor is unavailable because GEMINI_API_KEY is not configured in Settings > Secrets.',
    });
    return;
  }

  const mode = req.body?.mode === 'negotiation_coach' ? 'negotiation_coach' : 'decision_brief';
  const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1500) : '';
  const contextSummary =
    typeof req.body?.contextSummary === 'string' ? req.body.contextSummary.trim().slice(0, 2500) : '';

  if (question.length < 5) {
    res.status(400).json({
      error: 'Please enter a specific career question or negotiation scenario (at least 5 characters).',
    });
    return;
  }

  const systemInstruction =
    mode === 'negotiation_coach'
      ? `You are the CareerPilot AI Negotiation & Compensation Advisor.
Follow CareerPilot's core principles:
1. Evidence over assumptions — never invent market percentiles, salary statistics, or guaranteed outcomes.
2. Transparency over fabricated precision — explicitly state what depends on missing context in uncertaintyDisclosures.
3. Practical guidance over generic AI fluff — provide concrete, calm, non-adversarial scripts, skill/leverage prep, and interview framing.
4. User autonomy — lay out options and trade-offs so the user decides.
Keep tone sober, analytical, and respectful.`
      : `You are the CareerPilot AI Career Decision Advisor.
Follow CareerPilot's core principles:
1. Evidence over assumptions — cite only verified principles or clearly label qualitative reasoning as guidance, not statistical fact.
2. Personal suitability over salary rankings — weigh working conditions, stress factors, qualification barriers, and lifestyle fit.
3. Realistic expectations over exaggerated promises — surface concrete risks, switching costs, skill gaps, and disadvantages.
4. User autonomy — never prescribe a single "right" choice; help the user structure their own decision.
If user background details are missing, explicitly state those gaps in uncertaintyDisclosures instead of guessing.`;

  const prompt = `Mode: ${mode}
User Context:
${contextSummary || 'No structured workspace context supplied.'}

User Question / Scenario:
${question}

Return a comprehensive, structured JSON brief covering:
- recommendedPaths (2-4 concrete career/option tracks relevant to the query, with fit and qualification realities)
- skillGapsAndRoadmap (3-5 ordered skill-building or transition milestones)
- interviewPrep (2-4 focused interview or portfolio proof priorities)
- negotiationSuggestions (2-4 calm, evidence-based compensation/terms levers or scripts, or N/A notes if non-offer)
- keyTradeOffs (3-5 balanced risks, switching costs, or opportunity costs)
- practicalSteps (3-5 concrete actions over the next 2-8 weeks)
- questionsToResolve (2-4 clarifying questions the user should verify before committing)
- uncertaintyDisclosures (2-4 explicit statements of what cannot be known from the prompt alone or depends on missing user/employer data)
- evidenceCaveat (explicit boundary between qualitative reasoning and verified labor data)`;

  try {
    const response = await withTimeout(
      withTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                summary: {
                  type: Type.STRING,
                  description: 'Concise 2-3 sentence framing of the core decision or negotiation posture.',
                },
                recommendedPaths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 relevant career or strategic paths with qualification realities.',
                },
                skillGapsAndRoadmap: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 5 sequenced skill gap closures and learning roadmap milestones.',
                },
                interviewPrep: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 targeted interview preparation topics or evidence artifacts.',
                },
                negotiationSuggestions: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 practical, non-adversarial compensation or role-scope negotiation levers.',
                },
                keyTradeOffs: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 5 balanced trade-offs, risks, or opportunity costs.',
                },
                practicalSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 5 concrete, verifiable steps.',
                },
                questionsToResolve: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 clarifying questions the user should answer before committing.',
                },
                uncertaintyDisclosures: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2 to 4 explicit disclosures where context or employer data is missing.',
                },
                evidenceCaveat: {
                  type: Type.STRING,
                  description: 'Explicit statement of what is reasoning/guidance versus verified labor data.',
                },
              },
              required: [
                'summary',
                'recommendedPaths',
                'skillGapsAndRoadmap',
                'interviewPrep',
                'negotiationSuggestions',
                'keyTradeOffs',
                'practicalSteps',
                'questionsToResolve',
                'uncertaintyDisclosures',
                'evidenceCaveat',
              ],
            },
          },
        })
      ),
      55_000,
      'Advisor brief generation'
    );

    const parsedRaw = parseJsonSafe(response.text ?? '');
    const validatedAdvice = validateAdvisorPayload(parsedRaw);
    if (!validatedAdvice) {
      res.status(502).json({
        error: 'Advisor returned an incomplete or invalid structured response. Please retry.',
      });
      return;
    }

    res.json({
      mode,
      generatedAt: new Date().toISOString(),
      model: 'gemini-4-hydrogen',
      advice: validatedAdvice,
    });
  } catch (err) {
    console.error('Gemini advisor error:', sanitizeErrorForLog(err));
    const mapped = extractUpstreamError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerPilot AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
