import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Loader2, RotateCcw, Send } from 'lucide-react';
import { CAREERS } from '../data/careers.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { DocumentAnalyzerPanel } from '../components/DocumentAnalyzerPanel.tsx';
import { DeepResearchPanel } from '../components/DeepResearchPanel.tsx';
import { fetchJsonWithTimeout } from '../lib/apiClient.ts';
import { exportDecisionBriefPdf } from '../lib/pdfExport.ts';
import { validateAdvisorPayload, type AdvisorAdvicePayload } from '../lib/validators.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  FieldLabel,
  LoadingSkeleton,
  PageHeader,
  SegmentedTabs,
  SurfaceCard,
  TextArea,
} from '../components/ui.tsx';

interface AdvisorResult {
  mode: string;
  generatedAt: string;
  model: string;
  advice: AdvisorAdvicePayload;
}

export function AdvisorView() {
  const {
    profile,
    exploredCareerIds,
    acquiredSkillIds,
    advisorPresetPrompt,
    advisorTab,
    setAdvisorTab,
  } = useWorkspace();
  const [question, setQuestion] = useState('');
  const [includeWorkspaceContext, setIncludeWorkspaceContext] = useState(true);
  const [loading, setLoading] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AdvisorResult | null>(null);

  const mode =
    advisorTab === 'negotiation_coach' ? 'negotiation_coach' : 'decision_brief';

  useEffect(() => {
    if (advisorPresetPrompt) {
      setQuestion(advisorPresetPrompt);
      if (advisorPresetPrompt.toLowerCase().includes('offer')) {
        setAdvisorTab('negotiation_coach');
      }
    }
  }, [advisorPresetPrompt, setAdvisorTab]);

  const buildContextSummary = () => {
    if (!includeWorkspaceContext) return '';
    const exploredTitles = exploredCareerIds
      .map((id) => CAREERS.find((c) => c.id === id)?.title)
      .filter(Boolean)
      .join(', ');
    return [
      `Current Role: ${profile.currentRole || 'Unspecified'}`,
      `Years Experience: ${profile.yearsExperience}`,
      `Preferred Currency: ${profile.preferredCurrency}`,
      `Remote Preference: ${profile.remotePreference}`,
      `Marked Acquired Skills Count: ${acquiredSkillIds.length}`,
      exploredTitles ? `Recently Explored Careers: ${exploredTitles}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = question.trim();
    if (trimmed.length < 5) {
      setError('Please describe your career scenario in at least 5 characters.');
      return;
    }
    setLoading(true);
    setError(null);

    const res = await fetchJsonWithTimeout<AdvisorResult>(
      '/api/advisor',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          question: trimmed,
          contextSummary: buildContextSummary(),
        }),
      },
      65_000
    );

    if (!res.ok || !res.data) {
      setError(res.error || 'Unable to reach advisor service.');
      setResult(null);
      setLoading(false);
      return;
    }

    const validatedAdvice = validateAdvisorPayload(res.data.advice);
    if (!validatedAdvice) {
      setError('Advisor returned an incomplete response structure. Please retry.');
      setResult(null);
      setLoading(false);
      return;
    }

    setResult({
      ...res.data,
      advice: validatedAdvice,
    });
    setLoading(false);
  };

  const starters =
    mode === 'decision_brief'
      ? [
          'Compare transitioning from Analytics into Applied ML vs. staying on a Staff Decision Scientist track over the next 3 years.',
          'What hidden operational stresses should I verify before committing to Cybersecurity Engineering?',
        ]
      : [
          'Offer A has $145k base + 12% bonus; Offer B has $132k base + $160k equity over 4 years with a 1-year cliff. How should I ask Offer B about cash flexibility?',
          'How can I request a sign-on bonus to offset forfeited unvested equity without sounding adversarial?',
        ];

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-7 sm:space-y-8">
      <PageHeader
        kicker="Structured Decision Support"
        title="AI Career & Negotiation Advisor"
        description="Generates structured trade-off briefs and calm negotiation frameworks—never prescribing your choice or inventing unverified market statistics."
        actions={
          <SegmentedTabs
            ariaLabel="Advisor tools"
            layoutId="cp-advisor-mode-tab"
            value={advisorTab}
            onChange={setAdvisorTab}
            tabs={[
              { id: 'decision_brief', label: 'Decision Brief' },
              { id: 'negotiation_coach', label: 'Negotiation Coach' },
              { id: 'document_analyzer', label: 'Document Analyzer' },
              { id: 'deep_research', label: 'Deep Research' },
            ]}
          />
        }
      />

      {advisorTab === 'document_analyzer' && <DocumentAnalyzerPanel />}
      {advisorTab === 'deep_research' && <DeepResearchPanel />}

      {(advisorTab === 'decision_brief' || advisorTab === 'negotiation_coach') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Form */}
          <SurfaceCard className="lg:col-span-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="advisor-q">
                    {mode === 'decision_brief'
                      ? 'Describe your career choice or trade-off'
                      : 'Describe your offer details, constraints, and leverage'}
                  </FieldLabel>
                  {(question || result) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setQuestion('');
                        setResult(null);
                        setError(null);
                      }}
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Clear</span>
                    </Button>
                  )}
                </div>
                <TextArea
                  id="advisor-q"
                  rows={6}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={
                    mode === 'decision_brief'
                      ? 'Example: I have 4 years in financial analysis and am weighing Clinical Informatics vs. Analytics Engineering...'
                      : 'Example: Received an offer with strong base but 1-year equity cliff and low relocation support...'
                  }
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--cp-text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeWorkspaceContext}
                  onChange={(e) => setIncludeWorkspaceContext(e.target.checked)}
                  className="mt-0.5 accent-[var(--cp-accent)]"
                />
                <span>
                  Include my Workspace profile ({profile.yearsExperience} yrs exp,{' '}
                  {profile.preferredCurrency}, {acquiredSkillIds.length} marked skills) as context
                </span>
              </label>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={loading || !question.trim()}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Structuring Brief...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Generate Structured Brief</span>
                  </>
                )}
              </Button>

              <div className="pt-3 border-t border-[var(--cp-border-hairline)] space-y-2">
                <div className="text-xs font-medium text-[var(--cp-text-muted)]">Example Prompts</div>
                {starters.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQuestion(s)}
                    className="block w-full text-left p-2.5 text-xs text-[var(--cp-text-secondary)] bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded hover:border-[var(--cp-border-strong)] cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </form>
          </SurfaceCard>

          {/* Output Panel */}
          <div className="lg:col-span-7 min-w-0">
            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="advisor-loading"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <LoadingSkeleton variant="brief" ariaLabel="Generating structured brief" />
                </motion.div>
              )}

              {!loading && error && (
                <motion.div
                  key="advisor-error"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                >
                  <FeedbackBanner tone="error" title="Advisor Request Failed">
                    {error}
                  </FeedbackBanner>
                </motion.div>
              )}

              {!loading && !error && !result && (
                <motion.div
                  key="advisor-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                >
                  <EmptyState
                    title="Structured output appears here"
                    description="Every response separates balanced trade-offs, actionable steps, clarifying questions for you to verify, and an explicit statement of evidence boundaries."
                  />
                </motion.div>
              )}

              {!loading && result && (
                <motion.div
                  key={`advisor-result-${result.generatedAt}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SurfaceCard padding="spacious" className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--cp-border-hairline)]">
                      <div className="space-y-0.5">
                        <span className="block text-xs font-semibold text-[var(--cp-accent)]">
                          {result.mode === 'negotiation_coach'
                            ? 'Negotiation & Offer Brief'
                            : 'Career Decision Brief'}
                        </span>
                        <span className="block text-xs text-[var(--cp-text-muted)]">
                          Guidance only · Verify market specifics independently
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={exportingPdf}
                        onClick={async () => {
                          setExportingPdf(true);
                          try {
                            await exportDecisionBriefPdf({
                              mode: result.mode,
                              question,
                              generatedAt: result.generatedAt,
                              advice: result.advice,
                            });
                          } catch {
                            setError('Unable to generate PDF export in this browser.');
                          } finally {
                            setExportingPdf(false);
                          }
                        }}
                      >
                        {exportingPdf ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{exportingPdf ? 'Preparing PDF...' : 'Save as PDF'}</span>
                      </Button>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                        Summary
                      </div>
                      <p className="text-sm text-[var(--cp-text-primary)] leading-relaxed">
                        {result.advice.summary}
                      </p>
                    </div>

                    {result.advice.recommendedPaths.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                          Career Paths &amp; Strategic Options
                        </div>
                        <ul className="space-y-2 text-sm text-[var(--cp-text-secondary)]">
                          {result.advice.recommendedPaths.map((path, i) => (
                            <li
                              key={`${path}-${i}`}
                              className="p-3 bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded leading-relaxed"
                            >
                              {path}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.advice.skillGapsAndRoadmap.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                          Skill Gap Analysis &amp; Learning Roadmap
                        </div>
                        <ul className="space-y-2 text-sm text-[var(--cp-text-secondary)]">
                          {result.advice.skillGapsAndRoadmap.map((step, i) => (
                            <li key={`${step}-${i}`} className="leading-relaxed">
                              <span className="font-mono-tabular text-xs text-[var(--cp-accent)] mr-2">
                                {String(i + 1).padStart(2, '0')}.
                              </span>
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.advice.interviewPrep.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                          Interview &amp; Portfolio Preparation
                        </div>
                        <ul className="space-y-1.5 text-sm text-[var(--cp-text-secondary)]">
                          {result.advice.interviewPrep.map((item, i) => (
                            <li key={`${item}-${i}`}>— {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.advice.negotiationSuggestions.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                          Compensation &amp; Role-Scope Negotiation Levers
                        </div>
                        <ul className="space-y-1.5 text-sm text-[var(--cp-text-secondary)]">
                          {result.advice.negotiationSuggestions.map((item, i) => (
                            <li key={`${item}-${i}`}>— {item}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                        Key Trade-Offs &amp; Risks
                      </div>
                      <ul className="space-y-2 text-sm text-[var(--cp-text-secondary)]">
                        {result.advice.keyTradeOffs.map((item, i) => (
                          <li
                            key={`${item}-${i}`}
                            className="p-3 bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded"
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                        Practical Steps &amp; Talking Points
                      </div>
                      <ul className="space-y-2 text-sm text-[var(--cp-text-secondary)]">
                        {result.advice.practicalSteps.map((step, i) => (
                          <li key={`${step}-${i}`} className="leading-relaxed">
                            <span className="font-mono-tabular text-xs text-[var(--cp-accent)] mr-2">
                              {String(i + 1).padStart(2, '0')}.
                            </span>
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {result.advice.questionsToResolve.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                          Questions to Resolve Before Committing
                        </div>
                        <ul className="space-y-1.5 text-sm text-[var(--cp-text-secondary)]">
                          {result.advice.questionsToResolve.map((q, i) => (
                            <li key={`${q}-${i}`}>— {q}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {result.advice.uncertaintyDisclosures.length > 0 && (
                      <div className="p-3.5 rounded bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-1.5">
                        <div className="text-xs font-semibold text-[var(--cp-status-estimate)]">
                          Uncertainty &amp; Missing Context Disclosures
                        </div>
                        <ul className="space-y-1 text-xs text-[var(--cp-text-secondary)]">
                          {result.advice.uncertaintyDisclosures.map((d, i) => (
                            <li key={`${d}-${i}`}>— {d}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-4 border-t border-[var(--cp-border-hairline)] text-xs text-[var(--cp-text-muted)]">
                      <strong className="text-[var(--cp-text-primary)]">Evidence Caveat:</strong>{' '}
                      {result.advice.evidenceCaveat}
                    </div>
                  </SurfaceCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
