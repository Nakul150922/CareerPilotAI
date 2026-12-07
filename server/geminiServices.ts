import crypto from 'crypto';
import type { Express, Request, Response } from 'express';
import express from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import { CAREERS } from '../src/data/careers.ts';
import {
  averageNormalizedEmbeddings,
  cosineSimilarity,
  isSafeHttpUrl,
  l2Normalize,
} from '../src/lib/similarity.ts';
import {
  computeQueryMatchSignals,
  hasValidAudioMagicBytes,
  hasValidDocumentMagicBytes,
  hasValidImageMagicBytes,
  parseJsonSafe,
  sanitizeFileName,
  validateDocumentAnalysisPayload,
} from '../src/lib/validators.ts';

const ALLOWED_DOC_MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

const ALLOWED_DOC_MIMES = new Set(Object.values(ALLOWED_DOC_MIME_BY_EXT));
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
]);

const MAX_DOC_BYTES = 20 * 1024 * 1024;
const INLINE_DOC_LIMIT_BYTES = 6 * 1024 * 1024;
const MAX_MEDIA_BYTES = 10 * 1024 * 1024;
const DEFAULT_AI_TIMEOUT_MS = 55_000;

interface CachedDocEntry {
  id: string;
  fileName: string;
  mimeType: string;
  inlineBase64?: string;
  fileUri?: string;
  createdAt: number;
}

const docSessionCache = new Map<string, CachedDocEntry>();
const MAX_CACHED_DOCS = 10;
const DOC_TTL_MS = 30 * 60 * 1000;

let cachedCareerEmbeddings: Array<{ careerId: string; vector: number[] }> | null = null;
let embeddingPromise: Promise<Array<{ careerId: string; vector: number[] }>> | null = null;

export function getGeminiClient(apiVersion?: 'v1' | 'v1beta'): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      timeout: DEFAULT_AI_TIMEOUT_MS,
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  label: string
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(Object.assign(new Error(`${label} timed out after ${Math.round(timeoutMs / 1000)}s.`), { status: 504 }));
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function withTransientRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status =
        err && typeof err === 'object'
          ? ((err as { status?: number; code?: number }).status ??
            (err as { code?: number }).code)
          : undefined;
      const msg =
        err && typeof err === 'object' && typeof (err as { message?: unknown }).message === 'string'
          ? (err as { message: string }).message
          : '';
      const isTransient =
        status === 503 ||
        status === 500 ||
        msg.includes('ECONNRESET') ||
        msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastError;
}

export function sanitizeErrorForLog(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return String(err ?? 'Unknown error').slice(0, 180);
  }
  const rec = err as { status?: unknown; code?: unknown; message?: unknown; name?: unknown };
  const status = rec.status ?? rec.code ?? 'n/a';
  const name = typeof rec.name === 'string' ? rec.name : 'Error';
  const msg = typeof rec.message === 'string' ? rec.message.replace(/\s+/g, ' ').slice(0, 180) : '';
  return `[${name} status=${String(status)}] ${msg}`;
}

export function extractUpstreamError(err: unknown): { status: number; message: string } {
  const fallbackMsg = 'Upstream Gemini API request failed.';
  if (!err || typeof err !== 'object') {
    return { status: 502, message: fallbackMsg };
  }
  const anyErr = err as { status?: number; code?: number; message?: string };
  let rawMessage = typeof anyErr.message === 'string' ? anyErr.message.trim() : fallbackMsg;
  let statusCode =
    typeof anyErr.status === 'number'
      ? anyErr.status
      : typeof anyErr.code === 'number'
        ? anyErr.code
        : 502;

  if (rawMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: { code?: number; status?: string; message?: string };
        message?: string;
      };
      if (parsed.error) {
        if (typeof parsed.error.code === 'number' && statusCode === 502) {
          statusCode = parsed.error.code;
        }
        if (typeof parsed.error.message === 'string' && parsed.error.message.trim()) {
          rawMessage = parsed.error.message.trim();
        }
      } else if (typeof parsed.message === 'string' && parsed.message.trim()) {
        rawMessage = parsed.message.trim();
      }
    } catch {
      // keep original rawMessage if not valid JSON
    }
  }

  if (statusCode === 504 || rawMessage.toLowerCase().includes('timed out')) {
    return {
      status: 504,
      message: 'The AI request timed out before completion. Please retry with a shorter prompt or smaller file.',
    };
  }

  if (
    statusCode === 403 ||
    rawMessage.includes('PERMISSION_DENIED') ||
    rawMessage.includes('API_KEY_INVALID')
  ) {
    return {
      status: statusCode === 400 ? 400 : 403,
      message:
        'API permission or key check failed. Please verify your Gemini API key in Settings > Secrets.',
    };
  }

  if (statusCode === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Quota or billing requirement reached for this model/agent. Upgrading to a billing-enabled API key in Settings > Secrets unlocks full quota.',
    };
  }

  if (statusCode === 503 || rawMessage.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message:
        'The Gemini AI model is temporarily experiencing high demand. Please retry in a few moments.',
    };
  }

  if (statusCode === 400) {
    return { status: 400, message: rawMessage.slice(0, 320) };
  }

  if (statusCode === 404) {
    return { status: 404, message: rawMessage.slice(0, 320) };
  }

  return {
    status: statusCode >= 400 && statusCode < 600 ? statusCode : 502,
    message: rawMessage.slice(0, 320),
  };
}

function cleanBase64Payload(raw: string): string {
  const commaIdx = raw.indexOf(',');
  const stripped = raw.startsWith('data:') && commaIdx !== -1 ? raw.slice(commaIdx + 1) : raw;
  return stripped.replace(/\s+/g, '');
}

function decodeBoundedBase64(raw: unknown, maxBytes: number): Buffer | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  const cleaned = cleanBase64Payload(raw);
  if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) return null;
  const estimatedBytes = Math.floor((cleaned.length * 3) / 4);
  if (estimatedBytes <= 0 || estimatedBytes > maxBytes) return null;
  const buf = Buffer.from(cleaned, 'base64');
  if (buf.length === 0 || buf.length > maxBytes) return null;
  return buf;
}

function resolveAllowedDocMime(fileName: string, providedMime: unknown): string | null {
  const lower = fileName.toLowerCase();
  for (const [ext, mime] of Object.entries(ALLOWED_DOC_MIME_BY_EXT)) {
    if (lower.endsWith(ext)) return mime;
  }
  if (typeof providedMime === 'string' && ALLOWED_DOC_MIMES.has(providedMime)) {
    return providedMime;
  }
  return null;
}

function pruneDocCache() {
  const now = Date.now();
  for (const [key, entry] of docSessionCache.entries()) {
    if (now - entry.createdAt > DOC_TTL_MS) {
      docSessionCache.delete(key);
    }
  }
  while (docSessionCache.size >= MAX_CACHED_DOCS) {
    const oldestKey = docSessionCache.keys().next().value;
    if (!oldestKey) break;
    docSessionCache.delete(oldestKey);
  }
}

function buildCareerCorpusText(career: (typeof CAREERS)[number]): string {
  const skills = career.technicalSkills.map((s) => `${s.name}: ${s.description}`).join('; ');
  const soft = career.softSkills.map((s) => s.name).join(', ');
  const pros = career.advantages.slice(0, 3).join('; ');
  const cons = career.disadvantages.slice(0, 3).join('; ');
  return [
    `${career.title} (${career.domain}).`,
    career.summary,
    `Day-to-day reality: ${career.dayToDayReality}`,
    `Education: ${career.educationLevel}. Remote: ${career.workConditions.remoteFeasibility}.`,
    `Core technical skills: ${skills}.`,
    `Interpersonal skills: ${soft}.`,
    `Advantages: ${pros}. Trade-offs: ${cons}.`,
  ].join(' ');
}

async function getOrComputeCareerEmbeddings(
  ai: GoogleGenAI
): Promise<Array<{ careerId: string; vector: number[] }>> {
  if (cachedCareerEmbeddings && cachedCareerEmbeddings.length === CAREERS.length) {
    return cachedCareerEmbeddings;
  }
  if (embeddingPromise) return embeddingPromise;

  embeddingPromise = (async () => {
    const texts = CAREERS.map(buildCareerCorpusText);
    const result = await withTimeout(
      withTransientRetry(() =>
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: texts.map((text) => ({ role: 'user', parts: [{ text }] })),
        })
      ),
      DEFAULT_AI_TIMEOUT_MS,
      'Career corpus embedding'
    );
    const embeddings = result.embeddings ?? [];
    if (embeddings.length !== CAREERS.length) {
      throw new Error('Unexpected embedding vector count returned by gemini-embedding-2.');
    }
    const mapped = CAREERS.map((career, idx) => ({
      careerId: career.id,
      vector: l2Normalize(embeddings[idx]?.values ?? []),
    }));
    cachedCareerEmbeddings = mapped;
    return mapped;
  })();

  try {
    return await embeddingPromise;
  } finally {
    embeddingPromise = null;
  }
}

interface ResearchStepView {
  type: 'thought' | 'search' | 'url' | 'code' | 'output';
  title: string;
  detail: string;
}

interface ResearchCitation {
  title: string;
  url: string;
}

function extractInteractionDetails(interaction: unknown) {
  const raw = (interaction ?? {}) as {
    id?: string;
    status?: string;
    error?: unknown;
    steps?: Array<{
      type?: string;
      summary?: Array<{ type?: string; text?: string }>;
      arguments?: Record<string, unknown>;
      queries?: string[];
      urls?: string[];
      content?: Array<{ type?: string; text?: string }>;
      result?: unknown;
    }>;
  };

  const stepsTimeline: ResearchStepView[] = [];
  const citationMap = new Map<string, ResearchCitation>();
  let fullOutput = '';

  for (const step of raw.steps ?? []) {
    if (step.type === 'thought') {
      const thoughtText = Array.isArray(step.summary)
        ? step.summary.map((item) => item?.text ?? '').join('').trim()
        : '';
      if (thoughtText) {
        stepsTimeline.push({
          type: 'thought',
          title: 'Reasoning & Synthesis',
          detail: thoughtText,
        });
      }
    } else if (step.type === 'google_search_call') {
      const queries = Array.isArray(step.queries)
        ? step.queries
        : Array.isArray(step.arguments?.queries)
          ? (step.arguments.queries as unknown[]).filter((q): q is string => typeof q === 'string')
          : typeof step.arguments?.query === 'string'
            ? [step.arguments.query]
            : [];
      if (queries.length > 0) {
        stepsTimeline.push({
          type: 'search',
          title: 'Web Search Query',
          detail: queries.join(' · '),
        });
      }
    } else if (step.type === 'google_search_result') {
      const results = Array.isArray(step.result) ? step.result : [];
      for (const r of results) {
        if (r && typeof r === 'object') {
          const rec = r as { url?: string; uri?: string; title?: string };
          const url = rec.url || rec.uri || '';
          if (url && isSafeHttpUrl(url) && !citationMap.has(url)) {
            citationMap.set(url, {
              title: (typeof rec.title === 'string' && rec.title.trim()) || new URL(url).hostname,
              url,
            });
          }
        }
      }
    } else if (step.type === 'url_context_call') {
      const urls = Array.isArray(step.urls)
        ? step.urls
        : Array.isArray(step.arguments?.urls)
          ? (step.arguments.urls as unknown[]).filter((u): u is string => typeof u === 'string')
          : [];
      const safeUrls = urls.filter(isSafeHttpUrl);
      if (safeUrls.length > 0) {
        stepsTimeline.push({
          type: 'url',
          title: 'Inspecting Source URL',
          detail: safeUrls.join(', '),
        });
        for (const u of safeUrls) {
          if (!citationMap.has(u)) {
            citationMap.set(u, { title: new URL(u).hostname, url: u });
          }
        }
      }
    } else if (step.type === 'model_output') {
      const textParts = (step.content ?? [])
        .filter((c) => c?.type === 'text' && typeof c.text === 'string')
        .map((c) => c.text ?? '');
      if (textParts.length > 0) {
        fullOutput += textParts.join('\n');
      }
    }
  }

  const linkRegex = /\[([^\]]{2,140})\]\((https?:\/\/[^\s)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = linkRegex.exec(fullOutput)) !== null) {
    const [, title, url] = match;
    if (isSafeHttpUrl(url) && !citationMap.has(url)) {
      citationMap.set(url, { title: title.trim(), url });
    }
  }

  return {
    interactionId: raw.id ?? '',
    status: raw.status ?? 'unknown',
    error:
      typeof raw.error === 'string'
        ? raw.error
        : raw.error && typeof raw.error === 'object'
          ? JSON.stringify(raw.error)
          : null,
    steps: stepsTimeline,
    reportText: fullOutput.trim(),
    citations: Array.from(citationMap.values()),
  };
}

export function registerGeminiFeatureRoutes(app: Express) {
  const largeJson = express.json({ limit: '28mb' });

  // ===========================================================================
  // 1. DOCUMENT & FILE ANALYSIS (gemini-4-hydrogen via inlineData / Files API)
  // ===========================================================================
  app.post('/api/docs/analyze', largeJson, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Document Analyzer requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const fileName = sanitizeFileName(req.body?.fileName, 'uploaded-document');
    const mimeType = resolveAllowedDocMime(fileName, req.body?.mimeType);
    if (!mimeType) {
      res.status(400).json({
        error: 'Unsupported file format. Please upload a .pdf, .docx, .xlsx, or .pptx file.',
      });
      return;
    }

    const buffer = decodeBoundedBase64(req.body?.dataBase64, MAX_DOC_BYTES);
    if (!buffer) {
      res.status(400).json({
        error: 'Invalid, empty, or oversized file payload (maximum 20 MB).',
      });
      return;
    }

    if (!hasValidDocumentMagicBytes(mimeType, new Uint8Array(buffer))) {
      res.status(400).json({
        error:
          'File signature verification failed. The uploaded file bytes do not match a valid PDF, DOCX, XLSX, or PPTX document.',
      });
      return;
    }

    const focusPrompt =
      typeof req.body?.focusPrompt === 'string' ? req.body.focusPrompt.trim().slice(0, 800) : '';

    try {
      let docPart:
        | { inlineData: { mimeType: string; data: string } }
        | { fileData: { fileUri: string; mimeType: string } };
      let cachedEntry: CachedDocEntry;

      pruneDocCache();
      const docId = crypto.randomUUID();

      if (buffer.length <= INLINE_DOC_LIMIT_BYTES) {
        const cleanBase64 = buffer.toString('base64');
        docPart = {
          inlineData: {
            mimeType,
            data: cleanBase64,
          },
        };
        cachedEntry = {
          id: docId,
          fileName,
          mimeType,
          inlineBase64: cleanBase64,
          createdAt: Date.now(),
        };
      } else {
        const blob = new Blob([new Uint8Array(buffer)], { type: mimeType });
        const uploaded = await withTimeout(
          ai.files.upload({
            file: blob,
            config: {
              mimeType,
              displayName: fileName,
            },
          }),
          DEFAULT_AI_TIMEOUT_MS,
          'Document upload'
        );
        if (!uploaded.uri) {
          throw new Error('File upload completed without a valid URI.');
        }
        docPart = {
          fileData: {
            fileUri: uploaded.uri,
            mimeType: uploaded.mimeType ?? mimeType,
          },
        };
        cachedEntry = {
          id: docId,
          fileName,
          mimeType: uploaded.mimeType ?? mimeType,
          fileUri: uploaded.uri,
          createdAt: Date.now(),
        };
      }

      const prompt = `Analyze the attached file ("${fileName}") thoroughly and extract verified facts strictly grounded in its contents.
Supported career categories: Resume, Job Description, Employment Offer, Career Report, Educational Document, or Other.
${focusPrompt ? `User analysis focus: ${focusPrompt}` : 'Focus on career-relevant details: role expectations, compensation/equity figures, qualification requirements, skills, timelines, educational credentials, or spreadsheet/presentation metrics.'}

CRITICAL GROUNDING RULES:
- Never invent or infer unstated compensation, dates, credentials, or employers.
- If the file is unreadable, blank, image-only without legible text, password-protected, or cannot be parsed, set extractionSucceeded to false and explain the exact failure in extractionNote.
- List any missing clauses, unverified claims, or ambiguous terms explicitly in missingOrUnverifiedDetails.`;

      const response = await withTimeout(
        withTransientRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: {
              parts: [docPart, { text: prompt }],
            },
            config: {
              systemInstruction:
                'You are CareerPilot AI Document Analyst. Extract accurate summaries, structured metrics/clauses/skills, recommended next actions, and verifiable risks strictly grounded in the uploaded file.',
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  extractionSucceeded: {
                    type: Type.BOOLEAN,
                    description:
                      'True only if readable content was successfully extracted; false if blank, encrypted, or unreadable.',
                  },
                  documentCategory: {
                    type: Type.STRING,
                    description:
                      'One of: Resume, Job Description, Employment Offer, Career Report, Educational Document, Other.',
                  },
                  documentTitle: {
                    type: Type.STRING,
                    description: 'Detected title or subject of the uploaded file.',
                  },
                  documentType: {
                    type: Type.STRING,
                    description: 'Specific subtype such as Offer Letter, Technical Resume, Course Transcript, or Compensation Sheet.',
                  },
                  extractionNote: {
                    type: Type.STRING,
                    description: 'Brief note on extraction completeness or why extraction failed.',
                  },
                  executiveSummary: {
                    type: Type.STRING,
                    description: 'Concise 3-4 sentence evidence-backed summary of the document.',
                  },
                  keyPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '4 to 8 primary takeaways directly verified in the file.',
                  },
                  structuredData: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        category: { type: Type.STRING },
                        label: { type: Type.STRING },
                        value: { type: Type.STRING },
                        sourceNote: { type: Type.STRING },
                      },
                      required: ['category', 'label', 'value', 'sourceNote'],
                    },
                    description: 'Structured facts, figures, skills, dates, or table rows extracted from the file.',
                  },
                  risksAndCaveats: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Ambiguities, contingencies, or contractual/career caveats observed in the file.',
                  },
                  recommendedNextActions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: '3 to 5 concrete verification or preparation actions based strictly on the document.',
                  },
                  missingOrUnverifiedDetails: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Important expected details that are absent or unclear in the uploaded file.',
                  },
                },
                required: [
                  'extractionSucceeded',
                  'documentCategory',
                  'documentTitle',
                  'documentType',
                  'extractionNote',
                  'executiveSummary',
                  'keyPoints',
                  'structuredData',
                  'risksAndCaveats',
                  'recommendedNextActions',
                  'missingOrUnverifiedDetails',
                ],
              },
            },
          })
        ),
        DEFAULT_AI_TIMEOUT_MS,
        'Document analysis'
      );

      const parsedJson = parseJsonSafe(response.text ?? '');
      const validated = validateDocumentAnalysisPayload(parsedJson);
      if (!validated.ok) {
        res.status(422).json({ error: validated.error });
        return;
      }

      docSessionCache.set(docId, cachedEntry);

      res.json({
        docId,
        fileName,
        mimeType,
        sizeBytes: buffer.length,
        transport: buffer.length <= INLINE_DOC_LIMIT_BYTES ? 'inlineData' : 'filesApi',
        model: 'gemini-4-hydrogen',
        analysis: validated.data,
      });
    } catch (err) {
      console.error('Document analysis error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/docs/ask', largeJson, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Document Q&A requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const docId = typeof req.body?.docId === 'string' ? req.body.docId.trim() : '';
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1500) : '';
    if (!question) {
      res.status(400).json({ error: 'Please enter a specific question about the uploaded file.' });
      return;
    }

    const cached = docId ? docSessionCache.get(docId) : undefined;
    let docPart:
      | { inlineData: { mimeType: string; data: string } }
      | { fileData: { fileUri: string; mimeType: string } }
      | null = null;

    if (cached?.inlineBase64) {
      docPart = { inlineData: { mimeType: cached.mimeType, data: cached.inlineBase64 } };
    } else if (cached?.fileUri) {
      docPart = { fileData: { fileUri: cached.fileUri, mimeType: cached.mimeType } };
    } else if (typeof req.body?.dataBase64 === 'string' && typeof req.body?.fileName === 'string') {
      const cleanName = sanitizeFileName(req.body.fileName);
      const mimeType = resolveAllowedDocMime(cleanName, req.body.mimeType);
      const buffer = decodeBoundedBase64(req.body.dataBase64, INLINE_DOC_LIMIT_BYTES);
      if (mimeType && buffer && hasValidDocumentMagicBytes(mimeType, new Uint8Array(buffer))) {
        docPart = { inlineData: { mimeType, data: buffer.toString('base64') } };
      }
    }

    if (!docPart) {
      res.status(404).json({
        error: 'Uploaded file session expired. Please re-analyze the file to continue asking questions.',
      });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    const historyBlock = rawHistory
      .filter(
        (h: unknown): h is { question: string; answer: string } =>
          Boolean(h && typeof h === 'object' && typeof (h as { question?: unknown }).question === 'string')
      )
      .map(
        (h: { question: string; answer: string }) =>
          `Prior Q: ${String(h.question).slice(0, 300)}\nPrior A: ${String(h.answer ?? '').slice(0, 500)}`
      )
      .join('\n\n');

    const prompt = `${historyBlock ? `Previous Q&A Context:\n${historyBlock}\n\n` : ''}User Question grounded in the uploaded file:\n${question}`;

    try {
      const response = await withTimeout(
        withTransientRetry(() =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents: {
              parts: [docPart, { text: prompt }],
            },
            config: {
              systemInstruction:
                'Answer strictly based on the attached file. Quote specific figures, dates, or section headings when present. If the uploaded file does not contain the requested detail, say so clearly instead of guessing.',
            },
          })
        ),
        DEFAULT_AI_TIMEOUT_MS,
        'Document Q&A'
      );

      const answer = (response.text ?? '').trim();
      if (!answer) {
        res.status(502).json({
          error: 'The document Q&A model returned an empty response. Please rephrase your question.',
        });
        return;
      }

      res.json({
        answer,
        model: 'gemini-4-hydrogen',
        fileName: cached?.fileName ?? sanitizeFileName(req.body?.fileName, 'Uploaded File'),
      });
    } catch (err) {
      console.error('Document Q&A error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // ===========================================================================
  // 2. SEMANTIC & MULTIMODAL SEARCH & MATCH (gemini-embedding-2)
  // ===========================================================================
  app.post('/api/match/search', largeJson, async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Semantic & Multimodal Match requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const queryText =
      typeof req.body?.queryText === 'string' ? req.body.queryText.trim().slice(0, 2000) : '';

    const hasImage = Boolean(req.body?.image && typeof req.body.image === 'object');
    const hasAudio = Boolean(req.body?.audio && typeof req.body.audio === 'object');

    if (queryText.length > 0 && queryText.length < 3 && !hasImage && !hasAudio) {
      res.status(400).json({
        error: 'Enter at least 3 characters describing your interests or attach an image/audio note.',
      });
      return;
    }

    const contentsToEmbed: Array<
      string | { inlineData: { data: string; mimeType: string } }
    > = [];
    const modalitiesUsed: string[] = [];

    if (queryText) {
      contentsToEmbed.push(queryText);
      modalitiesUsed.push('text');
    }

    if (hasImage) {
      const imgMime =
        typeof req.body.image.mimeType === 'string' ? req.body.image.mimeType : '';
      if (!ALLOWED_IMAGE_MIMES.has(imgMime)) {
        res.status(400).json({ error: 'Unsupported image format. Use PNG, JPEG, or WEBP.' });
        return;
      }
      const imgBuf = decodeBoundedBase64(req.body.image.dataBase64, MAX_MEDIA_BYTES);
      if (!imgBuf || !hasValidImageMagicBytes(imgMime, new Uint8Array(imgBuf))) {
        res.status(400).json({ error: 'Invalid image payload or unrecognized image header (max 10 MB).' });
        return;
      }
      contentsToEmbed.push({
        inlineData: { data: imgBuf.toString('base64'), mimeType: imgMime },
      });
      modalitiesUsed.push('image');
    }

    if (hasAudio) {
      const audMime =
        typeof req.body.audio.mimeType === 'string' ? req.body.audio.mimeType : '';
      if (!ALLOWED_AUDIO_MIMES.has(audMime)) {
        res.status(400).json({
          error: 'Unsupported audio format. Use MP3, WAV, WEBM, OGG, or M4A/MP4.',
        });
        return;
      }
      const audBuf = decodeBoundedBase64(req.body.audio.dataBase64, MAX_MEDIA_BYTES);
      if (!audBuf || !hasValidAudioMagicBytes(audMime, new Uint8Array(audBuf))) {
        res.status(400).json({ error: 'Invalid audio payload or unrecognized audio header (max 10 MB).' });
        return;
      }
      contentsToEmbed.push({
        inlineData: { data: audBuf.toString('base64'), mimeType: audMime },
      });
      modalitiesUsed.push('audio');
    }

    if (contentsToEmbed.length === 0) {
      res.status(400).json({
        error: 'Provide text, an image, or an audio clip to run semantic matching.',
      });
      return;
    }

    try {
      const [careerEmbeddings, queryResult] = await Promise.all([
        getOrComputeCareerEmbeddings(ai),
        withTimeout(
          withTransientRetry(() =>
            ai.models.embedContent({
              model: 'gemini-embedding-2',
              contents: contentsToEmbed.map((item) =>
                typeof item === 'string'
                  ? { role: 'user', parts: [{ text: item }] }
                  : { role: 'user', parts: [item] }
              ),
            })
          ),
          DEFAULT_AI_TIMEOUT_MS,
          'Query embedding'
        ),
      ]);

      const queryVectors = (queryResult.embeddings ?? [])
        .map((e) => e.values ?? [])
        .filter((v) => v.length > 0);

      if (queryVectors.length === 0) {
        throw new Error('No embedding vectors were generated for the query.');
      }

      const combinedQueryVector = averageNormalizedEmbeddings(queryVectors);
      const expectedDims = careerEmbeddings[0]?.vector.length ?? 0;
      if (combinedQueryVector.length === 0 || combinedQueryVector.length !== expectedDims) {
        throw new Error('Embedding dimensionality mismatch between query and career corpus.');
      }

      const rankedCareers = careerEmbeddings
        .map((entry) => {
          const career = CAREERS.find((c) => c.id === entry.careerId)!;
          const similarity = cosineSimilarity(combinedQueryVector, entry.vector);
          const { matchedSignals, qualificationBarrier } = computeQueryMatchSignals(
            queryText,
            career
          );
          return {
            careerId: career.id,
            title: career.title,
            domain: career.domain,
            summary: career.summary,
            remoteFeasibility: career.workConditions.remoteFeasibility,
            educationLevel: career.educationLevel,
            topSkills: career.technicalSkills.slice(0, 3).map((s) => s.name),
            matchedSignals,
            qualificationBarrier,
            similarity,
          };
        })
        .sort((a, b) => b.similarity - a.similarity);

      res.json({
        model: 'gemini-embedding-2',
        modalitiesUsed,
        dimensions: combinedQueryVector.length,
        eligibilityDisclaimer:
          'Cosine similarity ranks topical proximity between your prompt and career descriptions. It does NOT verify formal job eligibility, academic prerequisites, or regulatory licensure.',
        results: rankedCareers,
      });
    } catch (err) {
      console.error('Semantic match error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // ===========================================================================
  // 3. AUTONOMOUS DEEP RESEARCH (deep-research-preview-04-2026 via Interactions)
  // ===========================================================================
  app.post('/api/research', async (req: Request, res: Response) => {
    const ai = getGeminiClient('v1beta');
    if (!ai) {
      res.status(503).json({
        error:
          'Deep Research requires GEMINI_API_KEY (billing-enabled) in Settings > Secrets.',
      });
      return;
    }

    const topic =
      typeof req.body?.topic === 'string' ? req.body.topic.trim().slice(0, 1500) : '';
    if (topic.length < 5) {
      res.status(400).json({
        error: 'Please enter a specific career, industry, or labor-market research question (at least 5 characters).',
      });
      return;
    }

    const focusCareerTitle =
      typeof req.body?.focusCareerTitle === 'string'
        ? req.body.focusCareerTitle.trim().slice(0, 120)
        : '';

    const prompt = `Conduct an evidence-backed occupational and labor-market research briefing on:
${topic}${focusCareerTitle ? `\nTarget Role Context: ${focusCareerTitle}` : ''}

Structure the final report clearly with:
1. Executive Overview & Current Hiring Reality
2. Required Qualifications, Credentials & Skill Signals
3. Compensation Structures & Progression Realities (distinguish verified public surveys/disclosures from estimates)
4. Working Conditions, Burnout/Stress Factors & Structural Disadvantages
5. Cited Sources & Actionable Next Verification Steps`;

    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          agent: 'deep-research-preview-04-2026',
          input: prompt,
          background: true,
          agent_config: {
            type: 'deep-research',
            thinking_summaries: 'auto',
          },
        }),
        DEFAULT_AI_TIMEOUT_MS,
        'Deep Research initialization'
      );

      res.json({
        interactionId: interaction.id,
        status: interaction.status ?? 'in_progress',
        agent: 'deep-research-preview-04-2026',
      });
    } catch (err) {
      console.error('Deep research start error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.get('/api/research/:id', async (req: Request, res: Response) => {
    const ai = getGeminiClient('v1beta');
    if (!ai) {
      res.status(503).json({
        error: 'Deep Research requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    if (!/^[a-zA-Z0-9._-]{1,200}$/.test(id)) {
      res.status(400).json({ error: 'Invalid research interaction identifier.' });
      return;
    }

    try {
      const interaction = await withTimeout(
        ai.interactions.get(id),
        30_000,
        'Deep Research poll'
      );
      const extracted = extractInteractionDetails(interaction);
      res.json(extracted);
    } catch (err) {
      console.error('Deep research poll error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/research/:id/followup', async (req: Request, res: Response) => {
    const ai = getGeminiClient('v1beta');
    if (!ai) {
      res.status(503).json({
        error: 'Deep Research follow-up requires GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const id = typeof req.params.id === 'string' ? req.params.id.trim() : '';
    const question =
      typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1200) : '';
    if (!/^[a-zA-Z0-9._-]{1,200}$/.test(id) || !question) {
      res.status(400).json({ error: 'Valid research ID and follow-up question are required.' });
      return;
    }

    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          input: question,
          previous_interaction_id: id,
        }),
        DEFAULT_AI_TIMEOUT_MS,
        'Deep Research follow-up'
      );
      const extracted = extractInteractionDetails(interaction);
      const answer = extracted.reportText || interaction.output_text || '';
      if (!answer.trim()) {
        res.status(502).json({ error: 'Follow-up research returned an empty answer.' });
        return;
      }
      res.json({
        answer,
        citations: extracted.citations,
      });
    } catch (err) {
      console.error('Deep research follow-up error:', sanitizeErrorForLog(err));
      const mapped = extractUpstreamError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });
}
