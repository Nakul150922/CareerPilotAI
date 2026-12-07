import { ArrowLeft, Bookmark, Check, ExternalLink } from 'lucide-react';
import { CAREERS, EVIDENCE_HIERARCHY } from '../data/careers.ts';
import { formatCurrency } from '../lib/engines.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { Button, InfoTooltip, SurfaceCard } from '../components/ui.tsx';

export function CareerProfileView() {
  const {
    activeCareerId,
    acquiredSkillIds,
    bookmarkedCareerIds,
    compareCareerIds,
    setActiveView,
    toggleSkill,
    toggleBookmark,
    toggleCompareCareer,
    openIntelligenceWithCareer,
    openAdvisorWithPrompt,
  } = useWorkspace();

  const career = CAREERS.find((c) => c.id === activeCareerId) ?? CAREERS[0];
  const isBookmarked = bookmarkedCareerIds.includes(career.id);
  const isCompared = compareCareerIds.includes(career.id);

  const acquiredTechCount = career.technicalSkills.filter((s) =>
    acquiredSkillIds.includes(s.id)
  ).length;

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-8 sm:space-y-10">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveView('discover')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] cursor-pointer self-start"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Discover Careers</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleBookmark(career.id)}
            aria-pressed={isBookmarked}
            className={
              isBookmarked
                ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)]'
                : ''
            }
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current text-[var(--cp-accent)]' : ''}`}
            />
            <span>{isBookmarked ? 'Saved' : 'Save Profile'}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => toggleCompareCareer(career.id)}
            aria-pressed={isCompared}
            className={
              isCompared
                ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)]'
                : ''
            }
          >
            {isCompared && <Check className="h-3.5 w-3.5 text-[var(--cp-accent)]" />}
            <span>{isCompared ? 'Selected for Compare' : 'Compare Role'}</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => openIntelligenceWithCareer('skills', career.id)}
          >
            Run Skill Gap Analysis
          </Button>
        </div>
      </div>

      {/* 1. Career Overview Header */}
      <section className="border-b border-[var(--cp-border-hairline)] pb-8 space-y-5">
        <div className="text-xs text-[var(--cp-text-muted)]">
          {career.domain} · {career.educationLevel} · {career.workConditions.remoteFeasibility}{' '}
          Remote Feasibility
        </div>
        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--cp-text-primary)] max-w-3xl">
          {career.title}
        </h1>
        <p className="text-sm sm:text-base text-[var(--cp-text-secondary)] leading-relaxed max-w-3xl">
          {career.summary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 pt-2">
          <SurfaceCard padding="compact" className="space-y-1">
            <div className="text-xs text-[var(--cp-text-muted)]">Typical Schedule</div>
            <div className="text-sm text-[var(--cp-text-primary)] leading-snug">
              {career.workConditions.schedule}
            </div>
          </SurfaceCard>
          <SurfaceCard padding="compact" className="space-y-1">
            <div className="text-xs text-[var(--cp-text-muted)]">Travel Demand</div>
            <div className="text-sm text-[var(--cp-text-primary)] leading-snug">
              {career.workConditions.travelDemand}
            </div>
          </SurfaceCard>
          <SurfaceCard padding="compact" className="space-y-1">
            <div className="text-xs text-[var(--cp-text-muted)]">Core Stress Factors</div>
            <div className="text-sm text-[var(--cp-text-primary)] leading-snug">
              {career.workConditions.stressFactors}
            </div>
          </SurfaceCard>
        </div>
      </section>

      {/* Main Dossier Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-8 space-y-10 min-w-0">
          {/* Day-to-day & 2. Responsibilities */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
              01. Day-to-Day Reality & Responsibilities
            </h2>
            <p className="text-sm text-[var(--cp-text-secondary)] leading-relaxed">
              {career.dayToDayReality}
            </p>
            <ul className="space-y-2.5 pt-2">
              {career.responsibilities.map((resp) => (
                <li
                  key={resp}
                  className="text-sm text-[var(--cp-text-primary)] pl-4 border-b border-[var(--cp-border-hairline)] pb-2.5"
                >
                  {resp}
                </li>
              ))}
            </ul>
          </section>

          {/* 3. Required Qualifications */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
              02. Required Qualifications & Pathways
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SurfaceCard padding="compact" className="space-y-2">
                <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                  Formal Pathways
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                  {career.requiredQualifications.formalPathways.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </SurfaceCard>
              <SurfaceCard padding="compact" className="space-y-2">
                <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                  Alternative Routes
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                  {career.requiredQualifications.alternativePathways.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </SurfaceCard>
              <SurfaceCard padding="compact" className="space-y-2">
                <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                  Licensure & Certs
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                  {career.requiredQualifications.licensureOrCerts.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </SurfaceCard>
            </div>
          </section>

          {/* 4 & 5. Technical Skills & Soft Skills (Interactive Inventory) */}
          <section className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
                03. Technical & Soft Skills
              </h2>
              <span className="font-mono-tabular text-xs text-[var(--cp-text-muted)]">
                Click any skill to mark acquired ({acquiredTechCount}/{career.technicalSkills.length} technical)
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                Technical Skills
              </div>
              <div className="divide-y divide-[var(--cp-border-hairline)] border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg">
                {career.technicalSkills.map((skill) => {
                  const acquired = acquiredSkillIds.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => toggleSkill(skill.id)}
                      aria-pressed={acquired}
                      className="w-full text-left p-4 flex items-start justify-between gap-4 hover:bg-[var(--cp-bg-subtle)]/50 cursor-pointer"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--cp-text-primary)]">
                          <span>{skill.name}</span>
                          <span className="text-xs font-normal text-[var(--cp-text-muted)]">
                            · {skill.priority}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                          {skill.description}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center justify-center h-5 w-5 rounded border shrink-0 mt-0.5 ${
                          acquired
                            ? 'bg-[var(--cp-accent)] border-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                            : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)]'
                        }`}
                      >
                        {acquired && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--cp-text-muted)]">
                Soft & Judgment Skills
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {career.softSkills.map((skill) => {
                  const acquired = acquiredSkillIds.includes(skill.id);
                  return (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() => toggleSkill(skill.id)}
                      aria-pressed={acquired}
                      className={`text-left p-4 border rounded-lg cursor-pointer flex items-start justify-between gap-3 ${
                        acquired
                          ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)]/35'
                          : 'border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] hover:border-[var(--cp-border-strong)]'
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="text-sm font-semibold text-[var(--cp-text-primary)]">
                          {skill.name}
                        </div>
                        <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                          {skill.context}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center justify-center h-5 w-5 rounded border shrink-0 mt-0.5 ${
                          acquired
                            ? 'bg-[var(--cp-accent)] border-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                            : 'border-[var(--cp-border-strong)] bg-[var(--cp-bg-canvas)]'
                        }`}
                      >
                        {acquired && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 6 & 7. Advantages & Disadvantages */}
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
              04. Advantages & Disadvantages
            </h2>
            <SurfaceCard className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[var(--cp-status-verified)]">
                  Advantages
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--cp-text-secondary)]">
                  {career.advantages.map((item) => (
                    <li key={item} className="leading-relaxed">
                      + {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[var(--cp-status-caution)]">
                  Disadvantages & Friction
                </div>
                <ul className="space-y-2.5 text-sm text-[var(--cp-text-secondary)]">
                  {career.disadvantages.map((item) => (
                    <li key={item} className="leading-relaxed">
                      — {item}
                    </li>
                  ))}
                </ul>
              </div>
            </SurfaceCard>
          </section>

          {/* 8. Salary Information */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1.5">
                <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
                  05. Salary Information & Evidence Tier
                </h2>
                <InfoTooltip
                  label="Evidence tier methodology"
                  text="Each regional band is explicitly tagged with its evidence tier. Tier 5 bands indicate illustrative national reference baselines rather than verified employer filings."
                />
              </div>
              <button
                type="button"
                onClick={() => openIntelligenceWithCareer('salary', career.id)}
                className="text-xs font-semibold text-[var(--cp-accent)] hover:underline cursor-pointer"
              >
                Open Interactive Salary Estimator
              </button>
            </div>

            <div className="overflow-x-auto border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] rounded-lg">
              <table className="w-full min-w-[620px] text-left text-sm border-collapse">
                <thead className="border-b border-[var(--cp-border-hairline)] bg-[var(--cp-bg-subtle)]/60 text-xs text-[var(--cp-text-muted)]">
                  <tr>
                    <th className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] px-4 py-3 font-medium">
                      Region / Currency
                    </th>
                    <th className="px-4 py-3 font-medium text-right">Entry (0–2y)</th>
                    <th className="px-4 py-3 font-medium text-right">Mid (3–6y)</th>
                    <th className="px-4 py-3 font-medium text-right">Senior (7+y)</th>
                    <th className="px-4 py-3 font-medium">Evidence Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--cp-border-hairline)]">
                  {career.salaryBands.map((band) => (
                    <tr key={`${band.currency}-${band.region}`}>
                      <td className="sticky left-0 z-10 bg-[var(--cp-bg-surface)] px-4 py-3.5 border-r border-[var(--cp-border-hairline)]/60">
                        <div className="font-medium text-[var(--cp-text-primary)]">
                          {band.region}
                        </div>
                        <div className="text-xs text-[var(--cp-text-muted)] mt-0.5">{band.note}</div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                        {formatCurrency(band.entry[0], band.currency)} –{' '}
                        {formatCurrency(band.entry[1], band.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                        {formatCurrency(band.mid[0], band.currency)} –{' '}
                        {formatCurrency(band.mid[1], band.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono-tabular whitespace-nowrap">
                        {formatCurrency(band.senior[0], band.currency)} –{' '}
                        {formatCurrency(band.senior[1], band.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <div className="font-medium text-[var(--cp-status-estimate)] whitespace-nowrap">
                          {EVIDENCE_HIERARCHY[band.sourceTier].shortLabel}
                        </div>
                        {band.collectionDate && (
                          <div className="text-[11px] text-[var(--cp-text-muted)] mt-0.5">
                            {band.collectionDate}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Sidebar Column: Outlook, Progression, Sources */}
        <aside className="lg:col-span-4 space-y-6">
          {/* 9. Employment Outlook */}
          <SurfaceCard padding="compact" className="space-y-4">
            <div>
              <div className="text-xs text-[var(--cp-text-muted)]">06. Employment Outlook</div>
              <div className="font-display text-lg font-bold text-[var(--cp-text-primary)] mt-0.5">
                {career.employmentOutlook.trajectory} Demand Trajectory
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--cp-text-primary)]">Growth Drivers</div>
              <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                {career.employmentOutlook.drivers.map((d) => (
                  <li key={d}>• {d}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                Structural Headwinds
              </div>
              <ul className="space-y-1.5 text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                {career.employmentOutlook.headwinds.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[var(--cp-border-hairline)] space-y-1">
              <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
                Automation Exposure Note
              </div>
              <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                {career.employmentOutlook.automationNote}
              </p>
            </div>
          </SurfaceCard>

          {/* 10. Career Progression */}
          <SurfaceCard padding="compact" className="space-y-4">
            <div className="text-xs text-[var(--cp-text-muted)]">07. Career Progression Ladder</div>
            <div className="space-y-4">
              {career.progression.map((step, idx) => (
                <div
                  key={step.stage}
                  className="pb-3 border-b last:border-b-0 last:pb-0 border-[var(--cp-border-hairline)] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[var(--cp-text-primary)]">
                      0{idx + 1}. {step.stage}
                    </span>
                    <span className="font-mono-tabular text-[var(--cp-text-muted)]">
                      {step.typicalYears}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                    {step.scope}
                  </p>
                </div>
              ))}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openIntelligenceWithCareer('roadmap', career.id)}
              className="w-full"
            >
              Build Transition Roadmap
            </Button>
          </SurfaceCard>

          {/* 11. Source References */}
          <SurfaceCard padding="compact" className="space-y-3">
            <div className="text-xs text-[var(--cp-text-muted)]">08. Source References</div>
            <div className="space-y-3">
              {career.sources.map((src) => (
                <div key={src.title} className="space-y-1 text-xs">
                  <div className="font-semibold text-[var(--cp-text-primary)]">
                    {src.publisher} ({src.year})
                  </div>
                  <div className="text-[var(--cp-text-secondary)]">{src.title}</div>
                  <div className="text-[var(--cp-text-muted)]">
                    {EVIDENCE_HIERARCHY[src.tier].label} — {src.coverageNote}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--cp-border-hairline)]">
              <button
                type="button"
                onClick={() =>
                  openAdvisorWithPrompt(
                    `Evaluate whether ${career.title} fits someone considering its day-to-day stress factors (${career.workConditions.stressFactors}) and key disadvantages.`
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cp-accent)] hover:underline cursor-pointer"
              >
                <span>Ask AI Advisor About This Path</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </SurfaceCard>
        </aside>
      </div>
    </div>
  );
}
