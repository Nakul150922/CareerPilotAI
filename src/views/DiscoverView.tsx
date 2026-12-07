import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, Compass, Search, X } from 'lucide-react';
import { CAREERS, CAREER_DOMAINS } from '../data/careers.ts';
import { formatCurrency } from '../lib/engines.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { SemanticMatchPanel } from '../components/SemanticMatchPanel.tsx';
import {
  Button,
  EmptyState,
  InfoTooltip,
  PageHeader,
  SegmentedTabs,
  SelectField,
  SurfaceCard,
  TextInput,
} from '../components/ui.tsx';

export function DiscoverView() {
  const {
    profile,
    discoverMode,
    setDiscoverMode,
    bookmarkedCareerIds,
    compareCareerIds,
    openCareerProfile,
    toggleBookmark,
    toggleCompareCareer,
    setActiveView,
  } = useWorkspace();

  const [query, setQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [remoteFilter, setRemoteFilter] = useState<'All' | 'High' | 'Moderate' | 'Low'>('All');
  const [educationFilter, setEducationFilter] = useState<string>('All');

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedDomain !== 'All' ||
    remoteFilter !== 'All' ||
    educationFilter !== 'All';

  const resetFilters = () => {
    setQuery('');
    setSelectedDomain('All');
    setRemoteFilter('All');
    setEducationFilter('All');
  };

  const filteredCareers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CAREERS.filter((career) => {
      if (selectedDomain !== 'All' && career.domain !== selectedDomain) return false;
      if (remoteFilter !== 'All' && career.workConditions.remoteFeasibility !== remoteFilter) {
        return false;
      }
      if (educationFilter !== 'All' && career.educationLevel !== educationFilter) return false;
      if (!q) return true;
      return (
        career.title.toLowerCase().includes(q) ||
        career.summary.toLowerCase().includes(q) ||
        career.domain.toLowerCase().includes(q) ||
        career.technicalSkills.some((s) => s.name.toLowerCase().includes(q))
      );
    });
  }, [query, selectedDomain, remoteFilter, educationFilter]);

  const activeCurrency = profile.preferredCurrency ?? 'USD';

  return (
    <div className="cp-shell-container py-8 sm:py-10 space-y-7 sm:space-y-8">
      <PageHeader
        kicker="Occupational Directory"
        title="Discover Careers"
        description={`Inspect responsibilities, qualification gates, realistic disadvantages, and documented source references across ${CAREERS.length} structured occupational dossiers.`}
        actions={
          <>
            <SegmentedTabs
              ariaLabel="Discovery mode"
              layoutId="cp-discover-mode-tab"
              value={discoverMode}
              onChange={setDiscoverMode}
              tabs={[
                { id: 'directory', label: 'Directory Filters' },
                { id: 'semantic', label: 'Semantic Match' },
              ]}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveView('compare')}
            >
              Compare Selected ({compareCareerIds.length}/4)
            </Button>
          </>
        }
      />

      {discoverMode === 'semantic' ? (
        <SemanticMatchPanel />
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="h-4 w-4 text-[var(--cp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <TextInput
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles, technical skills, or domain..."
                  aria-label="Search careers"
                  className="pl-10 pr-9 py-2.5 bg-[var(--cp-bg-surface)]"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search query"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="md:col-span-3">
                <SelectField
                  aria-label="Filter by remote feasibility"
                  value={remoteFilter}
                  onChange={(e) => setRemoteFilter(e.target.value as typeof remoteFilter)}
                  className="py-2.5 bg-[var(--cp-bg-surface)]"
                >
                  <option value="All">Remote Feasibility: Any</option>
                  <option value="High">Remote: High</option>
                  <option value="Moderate">Remote: Moderate</option>
                  <option value="Low">Remote: Low (On-Site)</option>
                </SelectField>
              </div>

              <div className="md:col-span-3">
                <SelectField
                  aria-label="Filter by education pathway"
                  value={educationFilter}
                  onChange={(e) => setEducationFilter(e.target.value)}
                  className="py-2.5 bg-[var(--cp-bg-surface)]"
                >
                  <option value="All">Qualification: Any</option>
                  <option value="Bachelor Degree">Bachelor Degree</option>
                  <option value="Master or Specialized">Master or Specialized</option>
                  <option value="Portfolio / Equivalent">Portfolio / Equivalent</option>
                  <option value="Professional Licensure">Professional Licensure</option>
                </SelectField>
              </div>
            </div>

            {/* Domain Interactive Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {['All', ...CAREER_DOMAINS].map((domain) => {
                const active = selectedDomain === domain;
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => setSelectedDomain(domain)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)]'
                        : 'bg-[var(--cp-bg-surface)] border border-[var(--cp-border-hairline)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Count & Active Reset */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--cp-text-muted)]">
            <div className="inline-flex items-center gap-1.5">
              <span>
                Showing {filteredCareers.length} of {CAREERS.length} career profiles · Indicative
                ranges shown in {activeCurrency} (Tier 5 reference baselines)
              </span>
              <InfoTooltip
                label="What Tier 5 means"
                text="Tier 5 baselines are curated illustrative salary bands used for structured cross-role orientation—not live employer-verified offers or statistical confidence intervals."
              />
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-semibold text-[var(--cp-accent)] hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear filters
              </button>
            )}
          </div>

          {/* Career List */}
          {filteredCareers.length === 0 ? (
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="No matching career dossiers"
              description="No occupational profiles match your current search terms, remote work filter, or qualification threshold."
              className="text-center flex flex-col items-center"
              action={
                <Button variant="primary" size="sm" onClick={resetFilters}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredCareers.map((career) => {
                const band =
                  career.salaryBands.find((b) => b.currency === activeCurrency) ??
                  career.salaryBands[0];
                const isBookmarked = bookmarkedCareerIds.includes(career.id);
                const isCompared = compareCareerIds.includes(career.id);

                return (
                  <SurfaceCard
                    key={career.id}
                    className="flex flex-col justify-between space-y-5 hover:border-[var(--cp-border-strong)] hover:-translate-y-0.5 transition-[transform,border-color,background-color] duration-200"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="text-xs text-[var(--cp-text-muted)]">
                          {career.domain} · {career.workConditions.remoteFeasibility} Remote ·{' '}
                          {career.employmentOutlook.trajectory} Outlook
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(career.id)}
                          aria-label={
                            isBookmarked
                              ? `Remove bookmark for ${career.title}`
                              : `Bookmark ${career.title}`
                          }
                          aria-pressed={isBookmarked}
                          className={`p-1.5 rounded cursor-pointer ${
                            isBookmarked
                              ? 'text-[var(--cp-accent)]'
                              : 'text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)]'
                          }`}
                        >
                          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <h2 className="font-display text-xl font-bold text-[var(--cp-text-primary)]">
                        <button
                          type="button"
                          onClick={() => openCareerProfile(career.id)}
                          className="text-left hover:text-[var(--cp-accent)] cursor-pointer"
                        >
                          {career.title}
                        </button>
                      </h2>

                      <p className="text-sm text-[var(--cp-text-secondary)] leading-relaxed">
                        {career.summary}
                      </p>

                      <div className="pt-3 grid grid-cols-1 min-[420px]:grid-cols-2 gap-3 sm:gap-4 border-t border-[var(--cp-border-hairline)] text-xs">
                        <div>
                          <div className="text-[var(--cp-text-muted)]">Mid-Level Baseline</div>
                          <div className="font-mono-tabular font-medium text-[var(--cp-text-primary)] mt-0.5">
                            {formatCurrency(band.mid[0], band.currency)} –{' '}
                            {formatCurrency(band.mid[1], band.currency)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[var(--cp-text-muted)]">Primary Pathway</div>
                          <div className="font-medium text-[var(--cp-text-primary)] mt-0.5">
                            {career.educationLevel}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--cp-border-hairline)] flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleCompareCareer(career.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border whitespace-nowrap shrink-0 cursor-pointer ${
                          isCompared
                            ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)] text-[var(--cp-text-primary)]'
                            : 'border-[var(--cp-border-hairline)] text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)] hover:border-[var(--cp-border-strong)]'
                        }`}
                      >
                        {isCompared && <Check className="h-3.5 w-3.5 text-[var(--cp-accent)]" />}
                        <span>{isCompared ? 'In Comparison' : 'Add to Compare'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openCareerProfile(career.id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Read Full Profile</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </SurfaceCard>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
