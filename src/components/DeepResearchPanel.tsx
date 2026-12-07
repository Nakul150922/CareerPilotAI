import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Globe,
  Loader2,
  Search,
  Send,
  Square,
} from 'lucide-react';
import { CAREERS } from '../data/careers.ts';
import { fetchJsonWithTimeout } from '../lib/apiClient.ts';
import { isSafeHttpUrl } from '../lib/similarity.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  FieldLabel,
  LoadingSkeleton,
  SelectField,
  SurfaceCard,
  TextArea,
  TextInput,
} from './ui.tsx';

interface ResearchStep {
  type: 'thought' | 'search' | 'url' | 'code' | 'output';
  title: string;
  detail: string;
}

interface CitationItem {
  title: string;
  url: string;
}

interface ResearchPollResult {
  interactionId: string;
  status: string;
  error: string | null;
  steps: ResearchStep[];
  reportText: string;
  citations: CitationItem[];
}

interface FollowupEntry {
  id: string;
  question: string;
  answer: string;
}

export function DeepResearchPanel() {
  const [topic, setTopic] = useState('');
  const [focusCareerId, setFocusCareerId] = useState<string>('');
  const [interactionId, setInteractionId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'starting' | 'in_progress' | 'completed' | 'failed'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [steps, setSteps] = useState<ResearchStep[]>([]);
  const [reportText, setReportText] = useState('');
  const [citations, setCitations] = useState<CitationItem[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [followupInput, setFollowupInput] = useState('');
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupError, setFollowupError] = useState<string | null>(null);
  const [followups, setFollowups] = useState<FollowupEntry[]>([]);

  const pollTimerRef = useRef<number | null>(null);
  const clockTimerRef = useRef<number | null>(null);
  const activeIdRef = useRef<string | null>(null);

  const stopTimers = () => {
    if (pollTimerRef.current !== null) {
      window.clearTimeout(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (clockTimerRef.current !== null) {
      window.clearInterval(clockTimerRef.current);
      clockTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      activeIdRef.current = null;
      stopTimers();
    };
  }, []);

  const pollStatus = async (id: string) => {
    if (activeIdRef.current !== id) return;
    const res = await fetchJsonWithTimeout<ResearchPollResult>(
      `/api/research/${encodeURIComponent(id)}`,
      {},
      35_000
    );
    if (activeIdRef.current !== id) return;

    if (!res.ok || !res.data) {
      setError(res.error || 'Failed to retrieve research progress.');
      setStatus('failed');
      stopTimers();
      return;
    }

    const data = res.data;
    if (Array.isArray(data.steps)) setSteps(data.steps);
    if (typeof data.reportText === 'string' && data.reportText) {
      setReportText(data.reportText);
    }
    if (Array.isArray(data.citations)) setCitations(data.citations);

    if (data.status === 'completed') {
      setStatus('completed');
      stopTimers();
      return;
    }
    if (data.status === 'failed') {
      setError(data.error || 'Deep Research task failed upstream.');
      setStatus('failed');
      stopTimers();
      return;
    }

    pollTimerRef.current = window.setTimeout(() => {
      void pollStatus(id);
    }, 4500);
  };

  const handleStartResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = topic.trim();
    if (trimmed.length < 5) {
      setError('Please enter a research topic of at least 5 characters.');
      return;
    }

    stopTimers();
    setStatus('starting');
    setError(null);
    setFollowupError(null);
    setSteps([]);
    setReportText('');
    setCitations([]);
    setFollowups([]);
    setElapsedSeconds(0);

    const focusCareerTitle = CAREERS.find((c) => c.id === focusCareerId)?.title ?? '';

    const res = await fetchJsonWithTimeout<{ interactionId?: string }>(
      '/api/research',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: trimmed,
          focusCareerTitle,
        }),
      },
      60_000
    );

    if (!res.ok || !res.data) {
      setError(res.error || 'Unable to start Deep Research.');
      setStatus('failed');
      return;
    }

    const id = String(res.data.interactionId || '');
    if (!id) {
      setError('Server did not return a valid research interaction ID.');
      setStatus('failed');
      return;
    }

    setInteractionId(id);
    activeIdRef.current = id;
    setStatus('in_progress');
    clockTimerRef.current = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    pollTimerRef.current = window.setTimeout(() => {
      void pollStatus(id);
    }, 2500);
  };

  const handleStopPolling = () => {
    activeIdRef.current = null;
    stopTimers();
    if (status === 'in_progress' || status === 'starting') {
      setStatus('idle');
    }
  };

  const handleFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interactionId || !followupInput.trim()) return;

    const question = followupInput.trim();
    setFollowupLoading(true);
    setFollowupError(null);
    const res = await fetchJsonWithTimeout<{ answer?: string }>(
      `/api/research/${encodeURIComponent(interactionId)}/followup`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      },
      60_000
    );

    if (!res.ok || !res.data?.answer) {
      setFollowupError(res.error || 'Unable to send follow-up question.');
    } else {
      setFollowups((prev) => [
        ...prev,
        { id: `rf-${Date.now()}`, question, answer: res.data!.answer! },
      ]);
      setFollowupInput('');
    }
    setFollowupLoading(false);
  };

  const starterTopics = [
    'Compare 2026 hiring demand, credential barriers, and compensation structures between Clinical Informatics Engineers and Healthcare Data Architects.',
    'Investigate typical on-call burdens, burnout attrition rates, and entry barriers for Site Reliability Engineers in mid-market firms.',
    'Research how European and US statutory pay transparency directives have changed software engineering job band disclosures.',
  ];

  const isRunning = status === 'starting' || status === 'in_progress';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Research Prompt Form */}
      <SurfaceCard className="lg:col-span-5">
        <form onSubmit={handleStartResearch} className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
              Autonomous Web Research Brief
            </h2>
            <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
              Runs multi-step web search and source synthesis to assemble a cited occupational
              report. Requires a billing-enabled Gemini API key in Settings &gt; Secrets.
            </p>
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="cp-research-topic">Research Topic or Question</FieldLabel>
            <TextArea
              id="cp-research-topic"
              rows={5}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Example: Compare transition pathways, licensing constraints, and compensation ranges for Grid Systems Engineers..."
            />
          </div>

          <div className="space-y-1.5">
            <FieldLabel htmlFor="cp-research-role">Anchor Career Context (optional)</FieldLabel>
            <SelectField
              id="cp-research-role"
              value={focusCareerId}
              onChange={(e) => setFocusCareerId(e.target.value)}
              className="text-xs sm:text-sm"
            >
              <option value="">None (Broad Research)</option>
              {CAREERS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isRunning || !topic.trim()}
              className="flex-1"
            >
              {isRunning ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Researching ({elapsedSeconds}s)...</span>
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  <span>Run Deep Research</span>
                </>
              )}
            </Button>

            {isRunning && (
              <Button variant="outline" size="md" onClick={handleStopPolling}>
                <Square className="h-3.5 w-3.5" />
                <span>Stop</span>
              </Button>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--cp-border-hairline)] space-y-2">
            <div className="text-xs font-medium text-[var(--cp-text-muted)]">Example Queries</div>
            {starterTopics.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setTopic(s)}
                className="block w-full text-left p-2.5 text-xs text-[var(--cp-text-secondary)] bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded hover:border-[var(--cp-border-strong)] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </form>
      </SurfaceCard>

      {/* Right: Live Progress Steps & Cited Report */}
      <div className="lg:col-span-7 space-y-6 min-w-0">
        {error && (
          <FeedbackBanner tone="error" title="Deep Research Unavailable">
            {error}
          </FeedbackBanner>
        )}

        {status === 'starting' && (
          <LoadingSkeleton variant="brief" ariaLabel="Initializing Deep Research session" />
        )}

        {status === 'idle' && !error && !reportText && (
          <EmptyState
            title="Live research progress & cited findings appear here"
            description="As the agent plans queries, inspects sources, and synthesizes occupational evidence, intermediate reasoning steps and verified links stream into this workspace."
          />
        )}

        {(status === 'in_progress' || steps.length > 0) && (
          <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--cp-border-hairline)]">
              <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                Research Execution Log
              </div>
              <div className="font-mono-tabular text-xs text-[var(--cp-text-muted)]">
                {status === 'in_progress'
                  ? `Running · ${elapsedSeconds}s`
                  : `${steps.length} recorded steps`}
              </div>
            </div>

            {steps.length === 0 ? (
              <div className="flex items-center gap-2.5 text-xs text-[var(--cp-text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--cp-accent)]" />
                <span>Planning search queries and gathering primary sources...</span>
              </div>
            ) : (
              <ol className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {steps.map((step, idx) => (
                  <li
                    key={`${step.type}-${idx}`}
                    className="p-3 rounded bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-1"
                  >
                    <div className="font-mono-tabular text-[11px] font-medium text-[var(--cp-accent)]">
                      {step.title}
                    </div>
                    <div className="text-xs text-[var(--cp-text-secondary)] leading-relaxed break-words">
                      {step.detail}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </SurfaceCard>
        )}

        {reportText && (
          <SurfaceCard padding="spacious" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--cp-border-hairline)]">
              <span className="text-xs font-semibold text-[var(--cp-accent)]">
                Deep Research Report
              </span>
              <span className="font-mono-tabular text-xs text-[var(--cp-text-muted)]">
                {citations.length} cited sources
              </span>
            </div>

            <div className="text-sm text-[var(--cp-text-primary)] leading-relaxed whitespace-pre-wrap break-words">
              {reportText}
            </div>

            {citations.length > 0 && (
              <div className="pt-4 border-t border-[var(--cp-border-hairline)] space-y-2.5">
                <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                  Cited Sources
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {citations
                    .filter((c) => isSafeHttpUrl(c.url))
                    .map((c) => (
                      <li key={c.url}>
                        <a
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 p-2.5 rounded border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-xs text-[var(--cp-text-secondary)] hover:text-[var(--cp-accent)] hover:border-[var(--cp-border-strong)]"
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--cp-accent)]" />
                            <span className="truncate">{c.title}</span>
                          </span>
                          <ExternalLink className="h-3 w-3 shrink-0" />
                        </a>
                      </li>
                    ))}
                </ul>
              </div>
            )}

            {status === 'completed' && interactionId && (
              <div className="pt-5 border-t border-[var(--cp-border-hairline)] space-y-3">
                <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                  Follow-Up on This Research
                </div>
                {followups.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-1"
                  >
                    <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                      {item.question}
                    </div>
                    <div className="text-xs sm:text-sm text-[var(--cp-text-secondary)] leading-relaxed whitespace-pre-wrap">
                      {item.answer}
                    </div>
                  </div>
                ))}

                {followupError && <FeedbackBanner tone="error">{followupError}</FeedbackBanner>}

                <form onSubmit={handleFollowup} className="flex flex-col sm:flex-row gap-2">
                  <TextInput
                    type="text"
                    value={followupInput}
                    onChange={(e) => setFollowupInput(e.target.value)}
                    placeholder="Ask for clarification or expand on a cited section..."
                    className="flex-1 min-w-0 text-xs sm:text-sm"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={followupLoading || !followupInput.trim()}
                    className="min-h-[38px]"
                  >
                    {followupLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Ask</span>
                  </Button>
                </form>
              </div>
            )}
          </SurfaceCard>
        )}
      </div>
    </div>
  );
}
