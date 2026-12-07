import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Compass, Plus, Trash2 } from 'lucide-react';
import { CAREERS, EVIDENCE_HIERARCHY } from '../data/careers.ts';
import {
  analyzeSkillGap,
  compareOffers,
  estimateSalary,
  formatCurrency,
} from '../lib/engines.ts';
import { useWorkspace, type IntelligenceTab } from '../context/WorkspaceContext.tsx';
import type { CurrencyCode, OfferInput, SalaryEstimateInput, VestingCadence } from '../types/career.ts';
import {
  Button,
  EmptyState,
  FeedbackBanner,
  FieldLabel,
  InfoTooltip,
  PageHeader,
  SegmentedTabs,
  SelectField,
  SurfaceCard,
  TextInput,
} from '../components/ui.tsx';

export function IntelligenceView() {
  const {
    profile,
    activeCareerId,
    intelligenceTab,
    acquiredSkillIds,
    roadmapMilestones,
    offers,
    setIntelligenceTab,
    toggleSkill,
    seedRoadmapForCareer,
    toggleMilestone,
    addCustomMilestone,
    removeMilestone,
    setOffers,
    openAdvisorWithPrompt,
  } = useWorkspace();

  // Salary Estimator state
  const [salaryInput, setSalaryInput] = useState<SalaryEstimateInput>({
    careerId: activeCareerId || CAREERS[0].id,
    experienceYears: profile.yearsExperience ?? 3,
    currency: profile.preferredCurrency ?? 'USD',
    locationTier: 'major_hub',
    companyStage: 'mid_market',
    education: 'bachelors',
  });

  const salaryResult = useMemo(() => estimateSalary(salaryInput, CAREERS), [salaryInput]);

  // Offer Comparator state
  const [selectedOfferId, setSelectedOfferId] = useState<string>(offers[0]?.id ?? '');
  const offerComparison = useMemo(() => compareOffers(offers), [offers]);
  const inspectedAnalysis =
    offerComparison.analyses.find((a) => a.offerId === selectedOfferId) ??
    offerComparison.analyses[0];

  // Skill Gap & Roadmap state
  const [targetCareerId, setTargetCareerId] = useState<string>(activeCareerId || CAREERS[0].id);

  useEffect(() => {
    if (activeCareerId) {
      setTargetCareerId(activeCareerId);
      setSalaryInput((prev) => ({ ...prev, careerId: activeCareerId }));
    }
  }, [activeCareerId]);

  const targetCareer = CAREERS.find((c) => c.id === targetCareerId) ?? CAREERS[0];
  const skillGap = useMemo(
    () => analyzeSkillGap(targetCareer, acquiredSkillIds),
    [targetCareer, acquiredSkillIds]
  );

  const totalCompetencies = targetCareer.technicalSkills.length + targetCareer.softSkills.length;
  const acquiredCompetencies = skillGap.acquiredTechnical.length + skillGap.acquiredSoft.length;
  const readinessPct =
    totalCompetencies > 0 ? Math.round((acquiredCompetencies / totalCompetencies) * 100) : 0;

  const [roadmapTimeframe, setRoadmapTimeframe] = useState<6 | 12 | 24>(12);
  const [customTitle, setCustomTitle] = useState('');
  const [customOutcome, setCustomOutcome] = useState('');
  const [customTimeframe, setCustomTimeframe] = useState('');

  const careerMilestones = roadmapMilestones.filter((m) => m.careerId === targetCareer.id);
  const completedCareerMilestones = careerMilestones.filter((m) => m.completed).length;

  const updateOfferField = <K extends keyof OfferInput>(
    offerId: string,
    key: K,
    value: OfferInput[K]
  ) => {
    setOffers((prev) =>
      prev.map((o) => (o.id === offerId ? { ...o, [key]: value } : o))
    );
  };

  const addOffer = () => {
    if (offers.length >= 4) return;
    const nextLetter = String.fromCharCode(65 + offers.length);
    const newOffer: OfferInput = {
      id: `offer-${Date.now()}`,
      label: `Offer ${nextLetter}`,
      currency: offers[0]?.currency ?? 'USD',
      baseSalary: 120000,
      annualBonusPct: 10,
      signOnBonus: 5000,
      equityGrantTotal: 60000,
      vestingYears: 4,
      cliffMonths: 12,
      vestingCadence: 'quarterly',
      annualBenefitsValue: 10000,
      retirementMatchPct: 4,
    };
    setOffers((prev) => [...prev, newOffer]);
    setSelectedOfferId(newOffer.id);
  };

  const removeOffer = (id: string) => {
    if (offers.length <= 1) return;
    const nextOffers = offers.filter((o) => o.id !== id);
    setOffers(nextOffers);
    if (selectedOfferId === id) {
      setSelectedOfferId(nextOffers[0]?.id ?? '');
    }
  };

  const sendOffersToCoach = () => {
    const summaryLines = offerComparison.analyses
      .map(
        (a) =>
          `${a.label} (${a.currency}): Year 1 Total ${formatCurrency(
            a.yearOneTotal,
            a.currency
          )}, 5-Year Total ${formatCurrency(a.fiveYearTotal, a.currency)}, Guaranteed Share ${
            a.guaranteedSharePct
          }%`
      )
      .join('\n');
    openAdvisorWithPrompt(
      `Help me evaluate and negotiate these job offers without overplaying weak leverage:\n${summaryLines}`
    );
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) return;
    addCustomMilestone(
      targetCareer.id,
      'Custom Milestone',
      customTitle.trim(),
      customOutcome.trim() || 'Document verifiable output or portfolio proof.',
      customTimeframe.trim() || 'Flexible'
    );
    setCustomTitle('');
    setCustomOutcome('');
    setCustomTimeframe('');
  };

  const tabs: Array<{ id: IntelligenceTab; label: string }> = [
    { id: 'salary', label: 'Salary Estimator' },
    { id: 'offers', label: 'Offer & 5-Year Comp' },
    { id: 'skills', label: 'Skill Gap Analysis' },
    { id: 'roadmap', label: 'Career Roadmap' },
  ];

  // Position of base reference median inside [heuristicLow, heuristicHigh] band for visual gauge
  const bandSpan = Math.max(1, salaryResult.heuristicHigh - salaryResult.heuristicLow);
  const refMarkerPct = Math.max(
    0,
    Math.min(100, ((salaryResult.baseReferenceMedian - salaryResult.heuristicLow) / bandSpan) * 100)
  );

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-7 sm:space-y-8">
      <PageHeader
        kicker="Analytical Workbench"
        title="Career & Compensation Intelligence"
        description="Deterministic salary breakdowns, 5-year equity vesting models, skill-gap diagnostics, and milestone roadmaps—with every assumption surfaced explicitly."
        actions={
          <SegmentedTabs
            ariaLabel="Intelligence tools"
            layoutId="cp-intel-tab-bg"
            value={intelligenceTab}
            onChange={setIntelligenceTab}
            tabs={tabs}
          />
        }
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={intelligenceTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* TAB 1: SALARY ESTIMATOR */}
          {intelligenceTab === 'salary' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <SurfaceCard className="lg:col-span-5 space-y-4">
                <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
                  Estimation Parameters
                </h2>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="sal-role">Occupation</FieldLabel>
                  <SelectField
                    id="sal-role"
                    value={salaryInput.careerId}
                    onChange={(e) => setSalaryInput({ ...salaryInput, careerId: e.target.value })}
                  >
                    {CAREERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="sal-exp">Experience (Years)</FieldLabel>
                    <TextInput
                      id="sal-exp"
                      type="number"
                      min={-5}
                      max={50}
                      value={salaryInput.experienceYears}
                      onChange={(e) =>
                        setSalaryInput({ ...salaryInput, experienceYears: Number(e.target.value) })
                      }
                      className="font-mono-tabular"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="sal-curr">Currency</FieldLabel>
                    <SelectField
                      id="sal-curr"
                      value={salaryInput.currency}
                      onChange={(e) =>
                        setSalaryInput({ ...salaryInput, currency: e.target.value as CurrencyCode })
                      }
                    >
                      <option value="USD">USD ($)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                    </SelectField>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="sal-loc">Market Geography</FieldLabel>
                  <SelectField
                    id="sal-loc"
                    value={salaryInput.locationTier}
                    onChange={(e) =>
                      setSalaryInput({
                        ...salaryInput,
                        locationTier: e.target.value as SalaryEstimateInput['locationTier'],
                      })
                    }
                  >
                    <option value="major_hub">Major Metro / High-Cost Hub</option>
                    <option value="remote_national">National / Remote Baseline</option>
                    <option value="regional_city">Regional City Market</option>
                  </SelectField>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel htmlFor="sal-stage">Employer Scale</FieldLabel>
                  <SelectField
                    id="sal-stage"
                    value={salaryInput.companyStage}
                    onChange={(e) =>
                      setSalaryInput({
                        ...salaryInput,
                        companyStage: e.target.value as SalaryEstimateInput['companyStage'],
                      })
                    }
                  >
                    <option value="early_startup">Early-Stage Startup</option>
                    <option value="mid_market">Mid-Market / Private Firm</option>
                    <option value="large_enterprise">Large Public Enterprise</option>
                    <option value="public_sector">Public Sector / Nonprofit</option>
                  </SelectField>
                </div>

                <div className="space-y-1.5">
                  <FieldLabel
                    htmlFor="sal-edu"
                    tooltip="Education level is logged for qualification alignment context rather than multiplied into pay without empirical evidence."
                  >
                    Education Level (Context)
                  </FieldLabel>
                  <SelectField
                    id="sal-edu"
                    value={salaryInput.education}
                    onChange={(e) =>
                      setSalaryInput({
                        ...salaryInput,
                        education: e.target.value as SalaryEstimateInput['education'],
                      })
                    }
                  >
                    <option value="self_taught">Portfolio / Non-Traditional</option>
                    <option value="bachelors">Bachelor Degree</option>
                    <option value="masters">Master Degree</option>
                    <option value="doctorate">Doctorate / MD / JD</option>
                  </SelectField>
                </div>
              </SurfaceCard>

              <div className="lg:col-span-7 space-y-6">
                <SurfaceCard className="space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cp-border-hairline)] pb-5">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs text-[var(--cp-status-estimate)] font-medium">
                        <span>{EVIDENCE_HIERARCHY[salaryResult.evidenceTier].label}</span>
                        <InfoTooltip
                          label="About heuristic dispersion band"
                          text="Calculated deterministically from a Tier 5 national midpoint × experience, geography, and employer multipliers. The ±16% dispersion band illustrates spread, not statistical percentile bounds."
                        />
                      </div>
                      <h2 className="font-display text-2xl font-bold text-[var(--cp-text-primary)] mt-1">
                        {salaryResult.careerTitle}
                      </h2>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="text-xs text-[var(--cp-text-muted)]">Estimated Base Cash</div>
                      <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[var(--cp-text-primary)]">
                        {formatCurrency(salaryResult.estimatedMedian, salaryResult.currency)}
                      </div>
                      <div className="font-mono-tabular text-xs text-[var(--cp-text-secondary)] mt-0.5">
                        Heuristic band:{' '}
                        {formatCurrency(salaryResult.heuristicLow, salaryResult.currency)} –{' '}
                        {formatCurrency(salaryResult.heuristicHigh, salaryResult.currency)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[var(--cp-bg-canvas)] p-3.5 rounded-md border border-[var(--cp-border-hairline)]">
                    <div>
                      <span className="text-[var(--cp-text-muted)]">Geographic Region: </span>
                      <span className="font-medium text-[var(--cp-text-primary)]">
                        {salaryResult.regionLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--cp-text-muted)]">Experience Level: </span>
                      <span className="font-medium text-[var(--cp-text-primary)]">
                        {salaryResult.experienceLabel}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--cp-text-muted)]">Data Source: </span>
                      <span className="font-medium text-[var(--cp-text-primary)]">
                        {salaryResult.dataSource}
                      </span>
                    </div>
                    <div>
                      <span className="text-[var(--cp-text-muted)]">Reference Vintage: </span>
                      <span className="font-mono-tabular font-medium text-[var(--cp-text-primary)]">
                        {salaryResult.collectionDate}
                      </span>
                    </div>
                    <div className="sm:col-span-2 pt-1.5 border-t border-[var(--cp-border-hairline)] text-[var(--cp-status-estimate)] font-medium">
                      Evidence Classification: {salaryResult.evidenceQualityLabel}
                    </div>
                  </div>

                  {/* Visual Band Calibration Bar */}
                  <div className="p-4 rounded-md bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-[var(--cp-text-muted)]">
                      <span>{formatCurrency(salaryResult.heuristicLow, salaryResult.currency)}</span>
                      <span className="text-[var(--cp-text-primary)] font-semibold">
                        Estimated Median
                      </span>
                      <span>{formatCurrency(salaryResult.heuristicHigh, salaryResult.currency)}</span>
                    </div>
                    <div className="relative h-2.5 rounded-full bg-[var(--cp-bg-subtle)] overflow-visible">
                      <div className="absolute inset-y-0 left-[12%] right-[12%] rounded-full bg-[var(--cp-accent-soft)] border border-[var(--cp-accent)]/40" />
                      {/* National 4-yr Baseline Marker */}
                      <div
                        title={`4-yr National Reference: ${formatCurrency(salaryResult.baseReferenceMedian, salaryResult.currency)}`}
                        style={{ left: `${refMarkerPct}%` }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2 h-4 rounded-xs bg-[var(--cp-text-muted)]/60"
                      />
                      {/* Estimated Median Marker (centered in ±16% band) */}
                      <div
                        style={{ left: '50%' }}
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--cp-accent)] border-2 border-[var(--cp-bg-surface)]"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[var(--cp-text-muted)]">
                      <span>±16% heuristic spread</span>
                      <span className="font-mono-tabular">
                        4-yr Base Ref:{' '}
                        {formatCurrency(salaryResult.baseReferenceMedian, salaryResult.currency)}
                      </span>
                    </div>
                  </div>

                  {salaryResult.warnings.length > 0 && (
                    <FeedbackBanner tone="warning">
                      <ul className="space-y-1">
                        {salaryResult.warnings.map((w) => (
                          <li key={w}>{w}</li>
                        ))}
                      </ul>
                    </FeedbackBanner>
                  )}

                  {/* Factor-by-factor breakdown */}
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                      Deterministic Factor Breakdown
                    </div>
                    <div className="divide-y divide-[var(--cp-border-hairline)] border border-[var(--cp-border-hairline)] rounded-md">
                      {salaryResult.factors.map((factor) => (
                        <div key={factor.label} className="p-3.5 flex items-start justify-between gap-4">
                          <div>
                            <div className="text-sm font-medium text-[var(--cp-text-primary)]">
                              {factor.label}
                            </div>
                            <div className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                              {factor.explanation}
                            </div>
                          </div>
                          <span className="font-mono-tabular text-sm font-semibold text-[var(--cp-text-primary)] shrink-0">
                            {factor.multiplier.toFixed(2)}×
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-xs text-[var(--cp-text-secondary)] bg-[var(--cp-bg-canvas)] p-4 rounded-md border border-[var(--cp-border-hairline)] space-y-2">
                    <p>
                      <strong className="text-[var(--cp-text-primary)]">Education Policy:</strong>{' '}
                      {salaryResult.educationNote}
                    </p>
                    <div className="pt-2 border-t border-[var(--cp-border-hairline)]">
                      <div className="font-semibold text-[var(--cp-text-primary)] mb-1">
                        Explicit Limitations
                      </div>
                      <ul className="space-y-1 text-[var(--cp-text-muted)]">
                        {salaryResult.limitations.map((lim) => (
                          <li key={lim}>— {lim}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </SurfaceCard>
              </div>
            </div>
          )}

          {/* TAB 2: OFFER COMPARISON & 5-YEAR COMPENSATION CALCULATOR */}
          {intelligenceTab === 'offers' && (
            <div className="space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <p className="text-sm text-[var(--cp-text-secondary)] max-w-2xl">
                  Model 1 to 4 offers with explicit cliff & vesting schedules. Separates guaranteed
                  cash and benefits from at-risk variable bonus and equity.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addOffer}
                    disabled={offers.length >= 4}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Offer ({offers.length}/4)</span>
                  </Button>
                  <Button variant="accent" size="sm" onClick={sendOffersToCoach}>
                    Send to Negotiation Coach
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {offers.map((offer) => (
                  <SurfaceCard key={offer.id} padding="compact" className="space-y-4">
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--cp-border-hairline)]">
                      <input
                        type="text"
                        aria-label="Offer label"
                        value={offer.label}
                        onChange={(e) => updateOfferField(offer.id, 'label', e.target.value)}
                        className="font-display text-base font-bold text-[var(--cp-text-primary)] bg-transparent border-b border-[var(--cp-border-hairline)] focus:border-[var(--cp-accent)] outline-none flex-1 pb-0.5 min-w-0"
                      />
                      {offers.length > 1 && (
                        <button
                          type="button"
                          aria-label={`Remove ${offer.label}`}
                          onClick={() => removeOffer(offer.id)}
                          className="p-1.5 text-[var(--cp-text-muted)] hover:text-[var(--cp-status-caution)] cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <label htmlFor={`${offer.id}-currency`} className="block text-[var(--cp-text-muted)] mb-1">
                          Currency
                        </label>
                        <SelectField
                          id={`${offer.id}-currency`}
                          value={offer.currency}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'currency', e.target.value as CurrencyCode)
                          }
                          className="text-xs py-1.5 min-h-[34px]"
                        >
                          <option value="USD">USD</option>
                          <option value="INR">INR</option>
                          <option value="EUR">EUR</option>
                          <option value="GBP">GBP</option>
                        </SelectField>
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-base`} className="block text-[var(--cp-text-muted)] mb-1">
                          Base Salary
                        </label>
                        <TextInput
                          id={`${offer.id}-base`}
                          type="number"
                          min={0}
                          value={offer.baseSalary}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'baseSalary', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-bonus`} className="block text-[var(--cp-text-muted)] mb-1">
                          Target Bonus (%)
                        </label>
                        <TextInput
                          id={`${offer.id}-bonus`}
                          type="number"
                          min={0}
                          max={200}
                          value={offer.annualBonusPct}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'annualBonusPct', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-signon`} className="block text-[var(--cp-text-muted)] mb-1">
                          Sign-On (Yr 1)
                        </label>
                        <TextInput
                          id={`${offer.id}-signon`}
                          type="number"
                          min={0}
                          value={offer.signOnBonus}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'signOnBonus', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-equity`} className="block text-[var(--cp-text-muted)] mb-1">
                          Total Equity Grant
                        </label>
                        <TextInput
                          id={`${offer.id}-equity`}
                          type="number"
                          min={0}
                          value={offer.equityGrantTotal}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'equityGrantTotal', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-vesting-years`} className="block text-[var(--cp-text-muted)] mb-1">
                          Vesting Years
                        </label>
                        <TextInput
                          id={`${offer.id}-vesting-years`}
                          type="number"
                          min={1}
                          max={6}
                          value={offer.vestingYears}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'vestingYears', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-cliff`} className="block text-[var(--cp-text-muted)] mb-1">
                          Cliff (Months)
                        </label>
                        <TextInput
                          id={`${offer.id}-cliff`}
                          type="number"
                          min={0}
                          max={24}
                          value={offer.cliffMonths}
                          onChange={(e) =>
                            updateOfferField(offer.id, 'cliffMonths', Number(e.target.value))
                          }
                          className="text-xs font-mono-tabular py-1.5 min-h-[34px]"
                        />
                      </div>
                      <div>
                        <label htmlFor={`${offer.id}-cadence`} className="block text-[var(--cp-text-muted)] mb-1">
                          Vesting Cadence
                        </label>
                        <SelectField
                          id={`${offer.id}-cadence`}
                          value={offer.vestingCadence}
                          onChange={(e) =>
                            updateOfferField(
                              offer.id,
                              'vestingCadence',
                              e.target.value as VestingCadence
                            )
                          }
                          className="text-xs py-1.5 min-h-[34px]"
                        >
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="annual">Annual</option>
                        </SelectField>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label htmlFor={`${offer.id}-benefits`} className="block text-[var(--cp-text-muted)] mb-1">
                          Benefits + Match %
                        </label>
                        <div className="flex gap-1.5">
                          <TextInput
                            id={`${offer.id}-benefits`}
                            type="number"
                            min={0}
                            title="Annual Benefits Value"
                            aria-label={`${offer.label} annual benefits value`}
                            value={offer.annualBenefitsValue}
                            onChange={(e) =>
                              updateOfferField(
                                offer.id,
                                'annualBenefitsValue',
                                Number(e.target.value)
                              )
                            }
                            className="w-2/3 text-xs font-mono-tabular px-2 py-1.5 min-h-[34px]"
                          />
                          <TextInput
                            id={`${offer.id}-match`}
                            type="number"
                            min={0}
                            max={30}
                            title="Retirement Match %"
                            aria-label={`${offer.label} retirement match percentage`}
                            value={offer.retirementMatchPct}
                            onChange={(e) =>
                              updateOfferField(
                                offer.id,
                                'retirementMatchPct',
                                Number(e.target.value)
                              )
                            }
                            className="w-1/3 text-xs font-mono-tabular px-2 py-1.5 min-h-[34px]"
                          />
                        </div>
                      </div>
                    </div>
                  </SurfaceCard>
                ))}
              </div>

              {offerComparison.notes.length > 0 && (
                <FeedbackBanner tone={offerComparison.sameCurrency ? 'info' : 'warning'}>
                  <ul className="space-y-1">
                    {offerComparison.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </FeedbackBanner>
              )}

              {/* Side-by-Side Offer Summary Table */}
              <div className="overflow-x-auto border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg">
                <table className="w-full min-w-[680px] text-left text-sm border-collapse">
                  <thead className="border-b border-[var(--cp-border-hairline)] bg-[var(--cp-bg-subtle)]/60 text-xs text-[var(--cp-text-muted)]">
                    <tr>
                      <th className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] px-4 py-3 font-medium">
                        Offer
                      </th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                        Year 1 Total
                      </th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                        5-Year Total
                      </th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                        5-Year Guaranteed
                      </th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                        5-Year Variable
                      </th>
                      <th className="px-4 py-3 font-medium text-right whitespace-nowrap">
                        Guaranteed Share
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--cp-border-hairline)]">
                    {offerComparison.analyses.map((a) => {
                      const activeRow = inspectedAnalysis?.offerId === a.offerId;
                      return (
                        <tr
                          key={a.offerId}
                          onClick={() => setSelectedOfferId(a.offerId)}
                          className={`cursor-pointer ${
                            activeRow
                              ? 'bg-[var(--cp-accent-soft)]/50'
                              : 'hover:bg-[var(--cp-bg-subtle)]/40'
                          }`}
                        >
                          <td
                            className={`sticky left-0 z-10 px-4 py-3.5 font-medium text-[var(--cp-text-primary)] border-r border-[var(--cp-border-hairline)]/60 ${
                              activeRow ? 'bg-[var(--cp-bg-subtle)]' : 'bg-[var(--cp-bg-surface)]'
                            }`}
                          >
                            <button
                              type="button"
                              aria-pressed={activeRow}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedOfferId(a.offerId);
                              }}
                              className="w-full text-left font-medium text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] cursor-pointer"
                            >
                              {a.label}
                            </button>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                            {formatCurrency(a.yearOneTotal, a.currency)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono-tabular font-semibold whitespace-nowrap">
                            {formatCurrency(a.fiveYearTotal, a.currency)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono-tabular text-[var(--cp-status-verified)] whitespace-nowrap">
                            {formatCurrency(a.guaranteedFiveYearTotal, a.currency)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono-tabular text-[var(--cp-status-estimate)] whitespace-nowrap">
                            {formatCurrency(a.variableFiveYearTotal, a.currency)}
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                            {a.guaranteedSharePct}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Year-by-Year 5-Year Schedule for Inspected Offer */}
              {inspectedAnalysis && (
                <SurfaceCard className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
                      5-Year Vesting & Cash Schedule: {inspectedAnalysis.label}
                    </h3>
                    <span className="text-xs text-[var(--cp-text-muted)]">
                      Click any row above to inspect its 5-year schedule
                    </span>
                  </div>

                  {/* Guaranteed vs Variable Ratio Visual */}
                  <div className="p-3.5 rounded-md bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[var(--cp-status-verified)]">
                        Guaranteed: {inspectedAnalysis.guaranteedSharePct}% (
                        {formatCurrency(
                          inspectedAnalysis.guaranteedFiveYearTotal,
                          inspectedAnalysis.currency
                        )}
                        )
                      </span>
                      <span className="font-medium text-[var(--cp-status-estimate)]">
                        Variable / At-Risk: {100 - inspectedAnalysis.guaranteedSharePct}% (
                        {formatCurrency(
                          inspectedAnalysis.variableFiveYearTotal,
                          inspectedAnalysis.currency
                        )}
                        )
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full overflow-hidden flex bg-[var(--cp-bg-subtle)]">
                      <div
                        className="h-full bg-[var(--cp-accent)] transition-[width] duration-300"
                        style={{ width: `${inspectedAnalysis.guaranteedSharePct}%` }}
                      />
                      <div
                        className="h-full bg-[var(--cp-status-estimate)]/70 transition-[width] duration-300"
                        style={{ width: `${100 - inspectedAnalysis.guaranteedSharePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[660px] text-left text-xs sm:text-sm border-collapse">
                      <thead className="border-b border-[var(--cp-border-hairline)] text-xs text-[var(--cp-text-muted)]">
                        <tr>
                          <th className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] py-2.5 pr-4 font-medium">
                            Year
                          </th>
                          <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                            Base
                          </th>
                          <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                            Sign-On
                          </th>
                          <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                            Benefits + Match
                          </th>
                          <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                            Expected Bonus
                          </th>
                          <th className="py-2.5 px-3 font-medium text-right whitespace-nowrap">
                            Vested Equity
                          </th>
                          <th className="py-2.5 pl-3 font-medium text-right whitespace-nowrap">
                            Annual Total
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--cp-border-hairline)] font-mono-tabular">
                        {inspectedAnalysis.yearlyBreakdown.map((yr) => (
                          <tr key={yr.year}>
                            <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] py-2.5 pr-4 font-sans font-semibold text-[var(--cp-text-primary)] whitespace-nowrap">
                              Year {yr.year}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {formatCurrency(yr.baseSalary, inspectedAnalysis.currency)}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {formatCurrency(yr.signOnBonus, inspectedAnalysis.currency)}
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {formatCurrency(yr.benefitsAndRetirement, inspectedAnalysis.currency)}
                            </td>
                            <td className="py-2.5 px-3 text-right text-[var(--cp-status-estimate)] whitespace-nowrap">
                              {formatCurrency(yr.expectedBonus, inspectedAnalysis.currency)}
                            </td>
                            <td className="py-2.5 px-3 text-right text-[var(--cp-status-estimate)] whitespace-nowrap">
                              {formatCurrency(yr.vestedEquity, inspectedAnalysis.currency)}
                            </td>
                            <td className="py-2.5 pl-3 text-right font-semibold text-[var(--cp-text-primary)] whitespace-nowrap">
                              {formatCurrency(yr.totalCompensation, inspectedAnalysis.currency)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="pt-3 border-t border-[var(--cp-border-hairline)] text-xs text-[var(--cp-text-muted)] space-y-1">
                    {inspectedAnalysis.assumptions.map((a) => (
                      <p key={a}>— {a}</p>
                    ))}
                  </div>
                </SurfaceCard>
              )}
            </div>
          )}

          {/* TAB 3: SKILL GAP ANALYSIS */}
          {intelligenceTab === 'skills' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <SurfaceCard className="lg:col-span-5 space-y-5">
                <div className="space-y-1.5">
                  <FieldLabel htmlFor="gap-role">Target Career</FieldLabel>
                  <SelectField
                    id="gap-role"
                    value={targetCareer.id}
                    onChange={(e) => setTargetCareerId(e.target.value)}
                  >
                    {CAREERS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </SelectField>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--cp-text-muted)]">
                      Mark Skills You Already Possess
                    </span>
                    <span className="font-mono-tabular text-[var(--cp-text-primary)]">
                      {acquiredCompetencies}/{totalCompetencies}
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--cp-border-hairline)] border border-[var(--cp-border-hairline)] rounded-md">
                    {targetCareer.technicalSkills.map((skill) => {
                      const checked = acquiredSkillIds.includes(skill.id);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => toggleSkill(skill.id)}
                          aria-pressed={checked}
                          className="w-full text-left p-3 flex items-start justify-between gap-3 hover:bg-[var(--cp-bg-subtle)]/50 cursor-pointer"
                        >
                          <div className="space-y-0.5">
                            <div className="text-sm font-medium text-[var(--cp-text-primary)]">
                              {skill.name}
                            </div>
                            <div className="text-xs text-[var(--cp-text-muted)]">{skill.priority}</div>
                          </div>
                          <span
                            className={`inline-flex items-center justify-center h-5 w-5 rounded border shrink-0 mt-0.5 ${
                              checked
                                ? 'bg-[var(--cp-accent)] border-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                                : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)]'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                    {targetCareer.softSkills.map((skill) => {
                      const checked = acquiredSkillIds.includes(skill.id);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          onClick={() => toggleSkill(skill.id)}
                          aria-pressed={checked}
                          className="w-full text-left p-3 flex items-start justify-between gap-3 hover:bg-[var(--cp-bg-subtle)]/50 cursor-pointer"
                        >
                          <div className="space-y-0.5">
                            <div className="text-sm font-medium text-[var(--cp-text-primary)]">
                              {skill.name}
                            </div>
                            <div className="text-xs text-[var(--cp-text-muted)]">
                              Soft / Judgment
                            </div>
                          </div>
                          <span
                            className={`inline-flex items-center justify-center h-5 w-5 rounded border shrink-0 mt-0.5 ${
                              checked
                                ? 'bg-[var(--cp-accent)] border-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                                : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)]'
                            }`}
                          >
                            {checked && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </SurfaceCard>

              <SurfaceCard className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--cp-border-hairline)] pb-5">
                  <div className="space-y-1">
                    <div className="text-xs text-[var(--cp-text-muted)]">Diagnostic Output</div>
                    <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
                      {skillGap.careerTitle}
                    </h2>
                    <p className="text-sm text-[var(--cp-text-secondary)]">
                      {skillGap.readinessSummary}
                    </p>
                  </div>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={() => {
                      seedRoadmapForCareer(targetCareer, 12);
                      setIntelligenceTab('roadmap');
                    }}
                  >
                    Generate 12-Month Roadmap
                  </Button>
                </div>

                {/* Competency Coverage Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[var(--cp-text-muted)]">
                      Documented Competency Coverage
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                      {readinessPct}% ({acquiredCompetencies}/{totalCompetencies})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--cp-bg-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--cp-accent)] transition-[width] duration-300"
                      style={{ width: `${readinessPct}%` }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded-md">
                    <div className="text-xs text-[var(--cp-text-muted)]">
                      Estimated Preparation Horizon
                    </div>
                    <div className="text-sm font-semibold text-[var(--cp-text-primary)] mt-1">
                      {skillGap.estimatedTransitionRange}
                    </div>
                  </div>
                  <div className="p-4 bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded-md">
                    <div className="text-xs text-[var(--cp-text-muted)]">Qualification Baseline</div>
                    <div className="text-sm font-semibold text-[var(--cp-text-primary)] mt-1">
                      {targetCareer.educationLevel}
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                    Priority Learning Actions
                  </div>
                  <ul className="space-y-2.5 text-sm text-[var(--cp-text-secondary)]">
                    {skillGap.priorityActions.map((act) => (
                      <li
                        key={act}
                        className="p-3.5 bg-[var(--cp-bg-canvas)] border border-[var(--cp-border-hairline)] rounded-md leading-relaxed"
                      >
                        {act}
                      </li>
                    ))}
                  </ul>
                </div>
              </SurfaceCard>
            </div>
          )}

          {/* TAB 4: CAREER ROADMAP */}
          {intelligenceTab === 'roadmap' && (
            <div className="space-y-6">
              <SurfaceCard className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="rm-role">Target Career</FieldLabel>
                    <SelectField
                      id="rm-role"
                      value={targetCareer.id}
                      onChange={(e) => setTargetCareerId(e.target.value)}
                    >
                      {CAREERS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </SelectField>
                  </div>
                  <div className="space-y-1.5">
                    <FieldLabel htmlFor="rm-horizon">Target Horizon</FieldLabel>
                    <SelectField
                      id="rm-horizon"
                      value={roadmapTimeframe}
                      onChange={(e) => setRoadmapTimeframe(Number(e.target.value) as 6 | 12 | 24)}
                    >
                      <option value={6}>6 Months (Focused Pivot)</option>
                      <option value={12}>12 Months (Structured Build)</option>
                      <option value={24}>24 Months (Foundational / Credential)</option>
                    </SelectField>
                  </div>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  onClick={() => seedRoadmapForCareer(targetCareer, roadmapTimeframe)}
                >
                  {careerMilestones.length > 0
                    ? 'Regenerate From Missing Skills'
                    : 'Build Roadmap'}
                </Button>
              </SurfaceCard>

              {careerMilestones.length === 0 ? (
                <EmptyState
                  icon={<Compass className="h-6 w-6" />}
                  title={`No milestones created yet for ${targetCareer.title}`}
                  description='Click "Build Roadmap" above to generate realistic milestones from your remaining skill gaps, or add custom checkpoints below.'
                  className="text-center flex flex-col items-center"
                />
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-[var(--cp-text-muted)]">
                    <span>{targetCareer.title} Transition Checkpoints</span>
                    <span className="font-mono-tabular text-[var(--cp-text-primary)]">
                      {completedCareerMilestones} / {careerMilestones.length} completed
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--cp-border-hairline)] border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg">
                    {careerMilestones.map((m) => (
                      <div key={m.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => toggleMilestone(m.id)}
                          aria-pressed={m.completed}
                          className="flex items-start gap-3.5 text-left flex-1 cursor-pointer"
                        >
                          <span
                            className={`inline-flex items-center justify-center h-5 w-5 rounded border shrink-0 mt-0.5 ${
                              m.completed
                                ? 'bg-[var(--cp-accent)] border-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                                : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)]'
                            }`}
                          >
                            {m.completed && <Check className="h-3.5 w-3.5" />}
                          </span>
                          <div className="space-y-1">
                            <div className="text-xs text-[var(--cp-text-muted)]">
                              {m.phase} · {m.timeframe}
                            </div>
                            <div
                              className={`text-sm font-semibold ${
                                m.completed
                                  ? 'line-through text-[var(--cp-text-muted)]'
                                  : 'text-[var(--cp-text-primary)]'
                              }`}
                            >
                              {m.title}
                            </div>
                            <p className="text-xs text-[var(--cp-text-secondary)]">{m.outcome}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete milestone ${m.title}`}
                          onClick={() => removeMilestone(m.id)}
                          className="p-1.5 text-[var(--cp-text-muted)] hover:text-[var(--cp-status-caution)] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add Custom Milestone */}
              <SurfaceCard padding="compact">
                <form onSubmit={handleAddMilestone} className="space-y-3">
                  <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                    Add Custom Milestone
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <TextInput
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Milestone title (e.g. Complete portfolio case study)"
                      aria-label="Milestone title"
                      className="md:col-span-5"
                    />
                    <TextInput
                      type="text"
                      value={customOutcome}
                      onChange={(e) => setCustomOutcome(e.target.value)}
                      placeholder="Verifiable outcome or proof"
                      aria-label="Milestone outcome"
                      className="md:col-span-4"
                    />
                    <TextInput
                      type="text"
                      value={customTimeframe}
                      onChange={(e) => setCustomTimeframe(e.target.value)}
                      placeholder="Timeframe (e.g. Month 3)"
                      aria-label="Milestone timeframe"
                      className="md:col-span-2"
                    />
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={!customTitle.trim()}
                      className="md:col-span-1 w-full"
                    >
                      Add
                    </Button>
                  </div>
                </form>
              </SurfaceCard>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
