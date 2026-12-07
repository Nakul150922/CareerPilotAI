import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, Trash2 } from 'lucide-react';
import { CAREERS, CAREER_DOMAINS } from '../data/careers.ts';
import { matchCareersToProfile } from '../lib/engines.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import type { CurrencyCode } from '../types/career.ts';
import {
  Button,
  FeedbackBanner,
  FieldLabel,
  PageHeader,
  SelectField,
  SurfaceCard,
  TextInput,
} from '../components/ui.tsx';

export function WorkspaceView() {
  const {
    profile,
    exploredCareerIds,
    bookmarkedCareerIds,
    acquiredSkillIds,
    savedComparisons,
    roadmapMilestones,
    storageNotice,
    dismissStorageNotice,
    updateProfile,
    openCareerProfile,
    openIntelligenceWithCareer,
    setCompareCareerIds,
    deleteSavedComparison,
    setActiveView,
    resetWorkspace,
  } = useWorkspace();

  const [confirmReset, setConfirmReset] = useState(false);

  const recommendations = useMemo(
    () => matchCareersToProfile(CAREERS, profile).slice(0, 4),
    [profile]
  );

  const exploredCareers = exploredCareerIds
    .map((id) => CAREERS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const bookmarkedCareers = bookmarkedCareerIds
    .map((id) => CAREERS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const completedMilestones = roadmapMilestones.filter((m) => m.completed).length;

  const toggleDomain = (domain: string) => {
    const exists = profile.preferredDomains.includes(domain);
    updateProfile({
      preferredDomains: exists
        ? profile.preferredDomains.filter((d) => d !== domain)
        : [...profile.preferredDomains, domain],
    });
  };

  const loadSavedComparison = (careerIds: string[]) => {
    setCompareCareerIds(careerIds);
    setActiveView('compare');
  };

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-8 sm:space-y-10">
      <PageHeader
        kicker="Personal Decision Workspace"
        title={profile.displayName ? `${profile.displayName}'s Workspace` : 'Your Career Workspace'}
        description="Stored locally in your browser. All progress counts reflect your real exploration and skill check-offs—nothing is fabricated."
        actions={
          confirmReset ? (
            <div className="flex items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  resetWorkspace();
                  setConfirmReset(false);
                }}
              >
                Confirm Reset
              </Button>
              <Button variant="outline" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Local Data</span>
            </Button>
          )
        }
      />

      {storageNotice && (
        <FeedbackBanner tone="warning" title="Workspace Storage Notice">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{storageNotice}</span>
            <button
              type="button"
              onClick={dismissStorageNotice}
              className="text-xs font-semibold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        </FeedbackBanner>
      )}

      {/* Real Activity Strip (Honest zero-based counts) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--cp-border-hairline)] rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setActiveView('discover')}
          className="p-4 sm:p-5 text-left hover:bg-[var(--cp-bg-subtle)]/40 transition-colors cursor-pointer even:border-l even:border-[var(--cp-border-hairline)] lg:even:border-l-0"
        >
          <div className="text-xs text-[var(--cp-text-muted)]">Careers Explored</div>
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--cp-text-primary)] mt-1">
            {exploredCareerIds.length} / {CAREERS.length}
          </div>
        </button>
        <button
          type="button"
          onClick={() => setActiveView('discover')}
          className="p-4 sm:p-5 text-left hover:bg-[var(--cp-bg-subtle)]/40 transition-colors cursor-pointer even:border-l even:border-[var(--cp-border-hairline)] lg:even:border-l-0"
        >
          <div className="text-xs text-[var(--cp-text-muted)]">Saved Profiles</div>
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--cp-text-primary)] mt-1">
            {bookmarkedCareerIds.length}
          </div>
        </button>
        <button
          type="button"
          onClick={() => openIntelligenceWithCareer('skills')}
          className="p-4 sm:p-5 text-left hover:bg-[var(--cp-bg-subtle)]/40 transition-colors cursor-pointer even:border-l even:border-[var(--cp-border-hairline)] lg:even:border-l-0"
        >
          <div className="text-xs text-[var(--cp-text-muted)]">Skills Marked Acquired</div>
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--cp-text-primary)] mt-1">
            {acquiredSkillIds.length}
          </div>
        </button>
        <button
          type="button"
          onClick={() => openIntelligenceWithCareer('roadmap')}
          className="p-4 sm:p-5 text-left hover:bg-[var(--cp-bg-subtle)]/40 transition-colors cursor-pointer even:border-l even:border-[var(--cp-border-hairline)] lg:even:border-l-0"
        >
          <div className="text-xs text-[var(--cp-text-muted)]">Roadmap Milestones Done</div>
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold text-[var(--cp-text-primary)] mt-1">
            {completedMilestones} / {roadmapMilestones.length}
          </div>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Personal Career Profile Editor */}
        <SurfaceCard className="lg:col-span-5 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
              Personal Career Profile
            </h2>
            <p className="text-xs text-[var(--cp-text-muted)]">
              Adjusting these preferences immediately updates your career suitability breakdown.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <FieldLabel htmlFor="prof-name">Name (Optional)</FieldLabel>
              <TextInput
                id="prof-name"
                type="text"
                value={profile.displayName}
                onChange={(e) => updateProfile({ displayName: e.target.value })}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1">
              <FieldLabel htmlFor="prof-role">Current Role / Study</FieldLabel>
              <TextInput
                id="prof-role"
                type="text"
                value={profile.currentRole}
                onChange={(e) => updateProfile({ currentRole: e.target.value })}
                placeholder="e.g. Data Analyst"
              />
            </div>
            <div className="space-y-1">
              <FieldLabel htmlFor="prof-exp">Years Experience</FieldLabel>
              <TextInput
                id="prof-exp"
                type="number"
                min={0}
                max={45}
                value={profile.yearsExperience}
                onChange={(e) => updateProfile({ yearsExperience: Number(e.target.value) })}
                className="font-mono-tabular"
              />
            </div>
            <div className="space-y-1">
              <FieldLabel htmlFor="prof-curr">Preferred Currency</FieldLabel>
              <SelectField
                id="prof-curr"
                value={profile.preferredCurrency}
                onChange={(e) =>
                  updateProfile({ preferredCurrency: e.target.value as CurrencyCode })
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
            <FieldLabel htmlFor="prof-remote">Remote Work Preference</FieldLabel>
            <SelectField
              id="prof-remote"
              value={profile.remotePreference}
              onChange={(e) =>
                updateProfile({
                  remotePreference: e.target.value as typeof profile.remotePreference,
                })
              }
            >
              <option value="Any">Flexible (Open to On-Site or Remote)</option>
              <option value="High">Strongly Prefer High Remote Feasibility</option>
              <option value="Moderate">Hybrid / Moderate Remote</option>
            </SelectField>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-[var(--cp-text-secondary)]">
              Preferred Domains
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CAREER_DOMAINS.map((domain) => {
                const active = profile.preferredDomains.includes(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleDomain(domain)}
                    className={`px-2.5 py-1.5 min-h-[32px] text-xs rounded border cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)] border-[var(--cp-primary-btn-bg)]'
                        : 'bg-[var(--cp-bg-canvas)] text-[var(--cp-text-secondary)] border-[var(--cp-border-hairline)] hover:border-[var(--cp-border-strong)]'
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-[var(--cp-border-hairline)]">
            <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
              Work-Style Dimensions (1 = Low, 5 = High)
            </div>
            {(
              [
                ['analytical', 'Analytical & Quantitative Rigor'],
                ['interpersonal', 'Stakeholder & Team Collaboration'],
                ['autonomy', 'Self-Directed Autonomy'],
                ['structure', 'Structured Governance & Process'],
                ['handsOnBuilding', 'Hands-On Technical / Design Craft'],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor={`ws-${key}`} className="text-[var(--cp-text-secondary)]">
                    {label}
                  </label>
                  <span className="font-mono-tabular font-semibold text-[var(--cp-text-primary)]">
                    {profile.workStyle[key]}/5
                  </span>
                </div>
                <input
                  id={`ws-${key}`}
                  type="range"
                  min={1}
                  max={5}
                  value={profile.workStyle[key]}
                  onChange={(e) =>
                    updateProfile({
                      workStyle: { ...profile.workStyle, [key]: Number(e.target.value) },
                    })
                  }
                  className="w-full accent-[var(--cp-accent)] cursor-pointer"
                />
              </div>
            ))}
          </div>
        </SurfaceCard>

        {/* Right: Transparent Recommendations, Explored History, Saved Comparisons */}
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          {/* Recommended Careers with Explicit Reasoning */}
          <SurfaceCard className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[var(--cp-text-primary)]">
                  Profile-Aligned Career Paths
                </h2>
                <p className="text-xs text-[var(--cp-text-muted)]">
                  Ranked by dimensional fit with explicit alignment and trade-off disclosures.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('discover')}
                className="text-xs font-semibold text-[var(--cp-accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="divide-y divide-[var(--cp-border-hairline)]">
              {recommendations.map((rec) => (
                <div key={rec.career.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs text-[var(--cp-text-muted)]">
                        {rec.career.domain} · {rec.career.workConditions.remoteFeasibility} Remote
                      </div>
                      <button
                        type="button"
                        onClick={() => openCareerProfile(rec.career.id)}
                        className="font-display text-base font-bold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] text-left cursor-pointer"
                      >
                        {rec.career.title}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openCareerProfile(rec.career.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--cp-accent)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Inspect</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="text-xs text-[var(--cp-status-verified)]">
                    Aligned:{' '}
                    {rec.alignedDimensions.length > 0
                      ? rec.alignedDimensions.join(' · ')
                      : 'Partial fit across dimensions'}
                  </div>

                  {rec.tradeOffNotes.length > 0 && (
                    <div className="text-xs text-[var(--cp-status-estimate)]">
                      Trade-offs: {rec.tradeOffNotes.join(' · ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SurfaceCard>

          {/* Recently Explored & Saved Careers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SurfaceCard padding="compact" className="space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[var(--cp-text-primary)]">
                  Recently Explored Careers
                </h2>
                {exploredCareers.length === 0 ? (
                  <p className="text-xs text-[var(--cp-text-muted)] py-1 leading-relaxed">
                    You have not opened any Career Profiles yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[var(--cp-border-hairline)] text-sm">
                    {exploredCareers.slice(0, 5).map((c) => (
                      <li key={c.id} className="py-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openCareerProfile(c.id)}
                          className="text-left text-xs font-medium text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] cursor-pointer"
                        >
                          {c.title}
                        </button>
                        <span className="text-xs text-[var(--cp-text-muted)] shrink-0">
                          {c.domain}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {exploredCareers.length === 0 && (
                <div>
                  <Button variant="primary" size="sm" onClick={() => setActiveView('discover')}>
                    Explore Careers
                  </Button>
                </div>
              )}
            </SurfaceCard>

            <SurfaceCard padding="compact" className="space-y-3">
              <h2 className="font-display text-base font-bold text-[var(--cp-text-primary)]">
                Bookmarked Profiles
              </h2>
              {bookmarkedCareers.length === 0 ? (
                <p className="text-xs text-[var(--cp-text-muted)] py-1 leading-relaxed">
                  Use "Save Profile" on any Career Profile or directory card to pin roles here.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--cp-border-hairline)]">
                  {bookmarkedCareers.map((c) => (
                    <li key={c.id} className="py-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openCareerProfile(c.id)}
                        className="text-left text-xs font-medium text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] cursor-pointer"
                      >
                        {c.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => openIntelligenceWithCareer('skills', c.id)}
                        className="text-xs text-[var(--cp-accent)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Skill Gap
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </SurfaceCard>
          </div>

          {/* Saved Comparisons */}
          <SurfaceCard padding="compact" className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-base font-bold text-[var(--cp-text-primary)]">
                Saved Comparisons
              </h2>
              <button
                type="button"
                onClick={() => setActiveView('compare')}
                className="text-xs font-semibold text-[var(--cp-accent)] hover:underline cursor-pointer"
              >
                Open Compare Matrix
              </button>
            </div>
            {savedComparisons.length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                No comparisons saved yet. Use "Save Comparison" in the Compare view to keep
                side-by-side evaluations for future review.
              </p>
            ) : (
              <div className="divide-y divide-[var(--cp-border-hairline)]">
                {savedComparisons.map((cmp) => (
                  <div key={cmp.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => loadSavedComparison(cmp.careerIds)}
                        className="text-sm font-semibold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] text-left cursor-pointer break-words"
                      >
                        {cmp.title}
                      </button>
                      <div className="text-xs text-[var(--cp-text-muted)]">
                        {cmp.careerIds
                          .map((id) => CAREERS.find((c) => c.id === id)?.title ?? id)
                          .join(' · ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete saved comparison ${cmp.title}`}
                      onClick={() => deleteSavedComparison(cmp.id)}
                      className="p-1.5 text-[var(--cp-text-muted)] hover:text-[var(--cp-status-caution)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
