import { useWorkspace } from '../context/WorkspaceContext.tsx';

export function Footer() {
  const { setActiveView, openIntelligenceWithCareer } = useWorkspace();

  return (
    <footer className="w-full border-t border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] mt-10 sm:mt-16 lg:mt-20">
      <div className="cp-shell-container py-8 sm:py-12">
        <div className="grid grid-cols-1 gap-6 sm:gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-2 sm:space-y-3">
            <div className="font-display text-sm sm:text-base font-bold text-[var(--cp-text-primary)]">
              CareerPilot AI
            </div>
            <p className="text-xs sm:text-sm text-[var(--cp-text-secondary)] max-w-sm leading-relaxed">
              Your career. Your choices. Backed by evidence. Occupational profiles, transparent
              compensation breakdowns, and practical skill planning without fabricated certainty.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--cp-text-primary)]">Platform</div>
            <ul className="space-y-2 text-sm text-[var(--cp-text-secondary)]">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('discover')}
                  className="hover:text-[var(--cp-text-primary)] cursor-pointer"
                >
                  Discover Careers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveView('compare')}
                  className="hover:text-[var(--cp-text-primary)] cursor-pointer"
                >
                  Compare Careers
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openIntelligenceWithCareer('salary')}
                  className="hover:text-[var(--cp-text-primary)] cursor-pointer"
                >
                  Salary Intelligence
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openIntelligenceWithCareer('skills')}
                  className="hover:text-[var(--cp-text-primary)] cursor-pointer"
                >
                  Skill Gap Analysis
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-semibold text-[var(--cp-text-primary)]">
              Evidence &amp; Methodology
            </div>
            <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
              Occupational outlooks reference public statistical agencies (BLS OOH, O*NET).
              Reference salary baselines are labeled Tier 5 (illustrative reference) and never
              presented as statistical confidence intervals.
            </p>
          </div>
        </div>

        <div className="mt-7 sm:mt-10 pt-5 sm:pt-6 border-t border-[var(--cp-border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs text-[var(--cp-text-muted)]">
          <span>CareerPilot AI · Career Intelligence & Decision Platform</span>
          <span>User-owned decisions · Explicit assumptions</span>
        </div>
      </div>
    </footer>
  );
}
