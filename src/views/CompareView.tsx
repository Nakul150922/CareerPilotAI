import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Plus, X } from 'lucide-react';
import { CAREERS } from '../data/careers.ts';
import { analyzeSkillGap, formatCurrency } from '../lib/engines.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import type { CurrencyCode } from '../types/career.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  PageHeader,
  SegmentedTabs,
  SelectField,
  SurfaceCard,
  TextInput,
} from '../components/ui.tsx';

export function CompareView() {
  const {
    profile,
    compareCareerIds,
    acquiredSkillIds,
    toggleCompareCareer,
    saveComparison,
    openCareerProfile,
    setActiveView,
  } = useWorkspace();

  const [currency, setCurrency] = useState<CurrencyCode>(profile.preferredCurrency ?? 'USD');
  const [comparisonTitle, setComparisonTitle] = useState('');
  const [savedFeedback, setSavedFeedback] = useState('');
  const feedbackTimerRef = useRef<number | null>(null);

  const selectedCareers = compareCareerIds
    .map((id) => CAREERS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const availableToAdd = CAREERS.filter((c) => !compareCareerIds.includes(c.id));
  const [careerToAdd, setCareerToAdd] = useState(availableToAdd[0]?.id ?? CAREERS[0].id);

  useEffect(() => {
    if (availableToAdd.length > 0 && !availableToAdd.some((c) => c.id === careerToAdd)) {
      setCareerToAdd(availableToAdd[0].id);
    }
  }, [availableToAdd, careerToAdd]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const handleAddCareer = () => {
    if (!careerToAdd || compareCareerIds.includes(careerToAdd)) return;
    toggleCompareCareer(careerToAdd);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCareers.length < 2) return;
    const defaultTitle = selectedCareers.map((c) => c.title.split(' ')[0]).join(' vs ');
    saveComparison(comparisonTitle || defaultTitle, compareCareerIds);
    setComparisonTitle('');
    setSavedFeedback('Comparison saved to your Workspace.');
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSavedFeedback('');
      feedbackTimerRef.current = null;
    }, 3000);
  };

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-7 sm:space-y-8">
      <PageHeader
        kicker="Multi-Dimensional Matrix"
        title="Compare Careers Side by Side"
        description="Evaluate 2 to 4 career paths across working conditions, qualification barriers, compensation baselines, skill gaps, and documented disadvantages."
        actions={
          <>
            <SegmentedTabs
              ariaLabel="Comparison currency"
              layoutId="cp-compare-currency-tab"
              value={currency}
              onChange={(curr) => setCurrency(curr)}
              tabs={[
                { id: 'USD', label: 'USD' },
                { id: 'INR', label: 'INR' },
                { id: 'EUR', label: 'EUR' },
                { id: 'GBP', label: 'GBP' },
              ]}
            />
            <Button variant="outline" size="sm" onClick={() => setActiveView('discover')}>
              Browse All Roles
            </Button>
          </>
        }
      />

      {/* Controls: Add Role & Save Comparison */}
      <SurfaceCard padding="compact" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="flex-1 min-w-0">
            <SelectField
              aria-label="Select career to add to comparison"
              value={careerToAdd}
              onChange={(e) => setCareerToAdd(e.target.value)}
              disabled={availableToAdd.length === 0 || selectedCareers.length >= 4}
            >
              {availableToAdd.length === 0 ? (
                <option value="">All roles added</option>
              ) : (
                availableToAdd.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.domain})
                  </option>
                ))
              )}
            </SelectField>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={handleAddCareer}
            disabled={availableToAdd.length === 0 || selectedCareers.length >= 4}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Column ({selectedCareers.length}/4)</span>
          </Button>
        </div>

        <form
          onSubmit={handleSave}
          className="lg:col-span-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
        >
          <TextInput
            type="text"
            value={comparisonTitle}
            onChange={(e) => setComparisonTitle(e.target.value)}
            placeholder="Label this comparison (e.g. Systems vs. Analytics)..."
            aria-label="Comparison label"
            className="flex-1 min-w-0"
          />
          <Button type="submit" variant="accent" size="md" disabled={selectedCareers.length < 2}>
            Save Comparison
          </Button>
        </form>
      </SurfaceCard>

      {savedFeedback && <FeedbackBanner tone="success">{savedFeedback}</FeedbackBanner>}

      {selectedCareers.length === 0 ? (
        <EmptyState
          title="No careers selected for comparison"
          description="Select 2 to 4 occupational profiles above or from the Discover directory to compare trade-offs side by side."
          action={
            <Button variant="primary" size="sm" onClick={() => setActiveView('discover')}>
              Discover Careers
            </Button>
          }
        />
      ) : (
        <>
          {/* Mobile Stacked Dimension Cards (< md) */}
          <div className="md:hidden space-y-4">
            {/* Selected Role Header Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedCareers.map((career) => (
                <SurfaceCard key={career.id} padding="compact" className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-[var(--cp-text-muted)]">{career.domain}</div>
                    <button
                      type="button"
                      onClick={() => openCareerProfile(career.id)}
                      className="font-display text-base font-bold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] text-left cursor-pointer"
                    >
                      {career.title}
                    </button>
                  </div>
                  {selectedCareers.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove ${career.title} from comparison`}
                      onClick={() => toggleCompareCareer(career.id)}
                      className="p-1 text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </SurfaceCard>
              ))}
            </div>

            {[
              {
                label: `Mid-Level Pay Baseline (${currency}, Tier 5)`,
                render: (career: (typeof selectedCareers)[number]) => {
                  const band =
                    career.salaryBands.find((b) => b.currency === currency) ??
                    career.salaryBands[0];
                  return (
                    <>
                      <div className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                        {formatCurrency(band.mid[0], band.currency)} –{' '}
                        {formatCurrency(band.mid[1], band.currency)}
                      </div>
                      <div className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                        Senior: {formatCurrency(band.senior[0], band.currency)} –{' '}
                        {formatCurrency(band.senior[1], band.currency)}
                      </div>
                    </>
                  );
                },
              },
              {
                label: 'Qualification Gate',
                render: (career: (typeof selectedCareers)[number]) => (
                  <div className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                    <div className="font-semibold text-[var(--cp-text-primary)] mb-0.5">
                      {career.educationLevel}
                    </div>
                    {career.requiredQualifications.licensureOrCerts[0]}
                  </div>
                ),
              },
              {
                label: 'Work Schedule & Remote Feasibility',
                render: (career: (typeof selectedCareers)[number]) => (
                  <div className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                    <div className="font-semibold text-[var(--cp-text-primary)] mb-0.5">
                      Remote: {career.workConditions.remoteFeasibility}
                    </div>
                    {career.workConditions.schedule}
                  </div>
                ),
              },
              {
                label: 'Primary Stress Factors',
                render: (career: (typeof selectedCareers)[number]) => (
                  <div className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                    {career.workConditions.stressFactors}
                  </div>
                ),
              },
              {
                label: 'Your Current Skill Gaps',
                render: (career: (typeof selectedCareers)[number]) => {
                  const gap = analyzeSkillGap(career, acquiredSkillIds);
                  return (
                    <div className="text-xs space-y-0.5">
                      <div className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                        {gap.missingTechnical.length} technical · {gap.missingSoft.length} soft missing
                      </div>
                      <div className="text-[var(--cp-text-muted)]">{gap.estimatedTransitionRange}</div>
                    </div>
                  );
                },
              },
              {
                label: 'Key Advantages & Disadvantages',
                render: (career: (typeof selectedCareers)[number]) => (
                  <div className="space-y-2 text-xs text-[var(--cp-text-secondary)]">
                    <ul className="space-y-1">
                      {career.advantages.map((a) => (
                        <li key={a}>+ {a}</li>
                      ))}
                    </ul>
                    <ul className="space-y-1 text-[var(--cp-text-muted)]">
                      {career.disadvantages.map((d) => (
                        <li key={d}>— {d}</li>
                      ))}
                    </ul>
                  </div>
                ),
              },
            ].map((dimension) => (
              <SurfaceCard key={dimension.label} padding="compact" className="space-y-3">
                <div className="text-xs font-semibold text-[var(--cp-accent)]">
                  {dimension.label}
                </div>
                <div className="divide-y divide-[var(--cp-border-hairline)]">
                  {selectedCareers.map((career) => (
                    <div key={career.id} className="py-2.5 first:pt-0 last:pb-0 space-y-1">
                      <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                        {career.title}
                      </div>
                      {dimension.render(career)}
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            ))}
          </div>

          {/* Desktop & Tablet Matrix Table (md+) with Sticky Dimension Column */}
          <div className="hidden md:block overflow-x-auto border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[var(--cp-border-hairline)] bg-[var(--cp-bg-subtle)]/60">
                  <th className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] w-48 p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Comparison Dimension
                  </th>
                  {selectedCareers.map((career) => (
                    <th key={career.id} className="p-4 align-top border-l border-[var(--cp-border-hairline)]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-normal text-[var(--cp-text-muted)]">
                            {career.domain}
                          </div>
                          <button
                            type="button"
                            onClick={() => openCareerProfile(career.id)}
                            className="font-display text-base font-bold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] text-left mt-0.5 cursor-pointer"
                          >
                            {career.title}
                          </button>
                        </div>
                        {selectedCareers.length > 1 && (
                          <button
                            type="button"
                            aria-label={`Remove ${career.title} from comparison`}
                            onClick={() => toggleCompareCareer(career.id)}
                            className="p-1 text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-[var(--cp-border-hairline)] text-sm">
                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Mid-Level Pay Baseline ({currency}, Tier 5)
                  </td>
                  {selectedCareers.map((career) => {
                    const band =
                      career.salaryBands.find((b) => b.currency === currency) ??
                      career.salaryBands[0];
                    return (
                      <td
                        key={career.id}
                        className="p-4 border-l border-[var(--cp-border-hairline)] align-top"
                      >
                        <div className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                          {formatCurrency(band.mid[0], band.currency)} –{' '}
                          {formatCurrency(band.mid[1], band.currency)}
                        </div>
                        <div className="text-xs text-[var(--cp-text-muted)] mt-1">
                          Senior: {formatCurrency(band.senior[0], band.currency)} –{' '}
                          {formatCurrency(band.senior[1], band.currency)}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Qualification Gate
                  </td>
                  {selectedCareers.map((career) => (
                    <td
                      key={career.id}
                      className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs text-[var(--cp-text-secondary)] leading-relaxed"
                    >
                      <div className="font-semibold text-[var(--cp-text-primary)] mb-1">
                        {career.educationLevel}
                      </div>
                      {career.requiredQualifications.licensureOrCerts[0]}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Work Schedule & Remote Feasibility
                  </td>
                  {selectedCareers.map((career) => (
                    <td
                      key={career.id}
                      className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs text-[var(--cp-text-secondary)] leading-relaxed"
                    >
                      <div className="font-semibold text-[var(--cp-text-primary)] mb-1">
                        Remote: {career.workConditions.remoteFeasibility}
                      </div>
                      {career.workConditions.schedule}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Primary Stress Factors
                  </td>
                  {selectedCareers.map((career) => (
                    <td
                      key={career.id}
                      className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs text-[var(--cp-text-secondary)] leading-relaxed"
                    >
                      {career.workConditions.stressFactors}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Your Current Skill Gaps
                  </td>
                  {selectedCareers.map((career) => {
                    const gap = analyzeSkillGap(career, acquiredSkillIds);
                    return (
                      <td
                        key={career.id}
                        className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs space-y-1.5"
                      >
                        <div className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                          {gap.missingTechnical.length} technical · {gap.missingSoft.length} soft missing
                        </div>
                        <div className="text-[var(--cp-text-muted)]">{gap.estimatedTransitionRange}</div>
                      </td>
                    );
                  })}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Key Advantages
                  </td>
                  {selectedCareers.map((career) => (
                    <td
                      key={career.id}
                      className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs text-[var(--cp-text-secondary)]"
                    >
                      <ul className="space-y-1.5">
                        {career.advantages.map((a) => (
                          <li key={a}>+ {a}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Key Disadvantages
                  </td>
                  {selectedCareers.map((career) => (
                    <td
                      key={career.id}
                      className="p-4 border-l border-[var(--cp-border-hairline)] align-top text-xs text-[var(--cp-text-secondary)]"
                    >
                      <ul className="space-y-1.5">
                        {career.disadvantages.map((d) => (
                          <li key={d}>— {d}</li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] p-4 text-xs font-semibold text-[var(--cp-text-muted)] align-top">
                    Dossier
                  </td>
                  {selectedCareers.map((career) => (
                    <td key={career.id} className="p-4 border-l border-[var(--cp-border-hairline)]">
                      <button
                        type="button"
                        onClick={() => openCareerProfile(career.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cp-accent)] hover:underline cursor-pointer"
                      >
                        <span>Open Full Profile</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
