import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import { CAREERS, EVIDENCE_HIERARCHY } from '../data/careers.ts';
import { formatCurrency } from '../lib/engines.ts';
import { useWorkspace } from '../context/WorkspaceContext.tsx';
import { CareerCoreVisual } from '../components/CareerCoreVisual.tsx';
import { HeroAnimatedHeadline } from '../components/HeroAnimatedHeadline.tsx';

export function OverviewView() {
  const {
    setActiveView,
    openCareerProfile,
    openIntelligenceWithCareer,
  } = useWorkspace();
  const [previewCareerId, setPreviewCareerId] = useState(CAREERS[0].id);
  const [activeDossierCard, setActiveDossierCard] = useState<0 | 1 | 2>(0);
  const dossierSectionRef = useRef<HTMLDivElement>(null);
  const isDossierInView = useInView(dossierSectionRef, { amount: 0.35 });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isDossierInView) {
      setActiveDossierCard(0);
      return;
    }
    if (prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveDossierCard((prev) => ((prev + 1) % 3) as 0 | 1 | 2);
    }, 2500);
    return () => window.clearInterval(timer);
  }, [isDossierInView, prefersReducedMotion, previewCareerId]);

  const previewCareer = CAREERS.find((c) => c.id === previewCareerId) ?? CAREERS[0];
  const usdBand = previewCareer.salaryBands.find((b) => b.currency === 'USD');

  return (
    <div className="w-full">
      {/* 1. Centered Editorial Hero */}
      <section className="cp-shell-container pt-6 pb-8 sm:pt-10 sm:pb-12 lg:pt-14 lg:pb-16">
        <div className="mx-auto max-w-5xl text-center flex flex-col items-center space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 sm:gap-3 font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[var(--cp-text-muted)]">
            <span aria-hidden="true" className="w-4 sm:w-5 h-px bg-[var(--cp-border-strong)]" />
            <span>Evidence Layer of Your Career</span>
          </div>

          <HeroAnimatedHeadline />

          <p className="text-[13px] sm:text-base lg:text-[17px] text-[var(--cp-text-secondary)] leading-relaxed max-w-2xl">
            CareerPilot AI maps what careers actually demand—day-to-day realities, qualifications,
            transparent compensation structures, and real trade-offs—so you can decide for yourself
            with clear eyes.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 pt-1 sm:pt-2">
            <button
              type="button"
              onClick={() => setActiveView('discover')}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold rounded-full bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)] hover:bg-[var(--cp-primary-btn-hover-bg)] hover:text-[var(--cp-primary-btn-hover-text)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Start Discovering Careers</span>
            </button>
            <button
              type="button"
              onClick={() => openIntelligenceWithCareer('salary')}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 text-xs sm:text-sm font-semibold rounded-full border border-[var(--cp-accent)]/70 bg-[var(--cp-accent-soft)]/35 text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)] hover:bg-[var(--cp-accent-soft)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Inspect Salary &amp; Offer Engine</span>
            </button>
            <a
              href="#career-intelligence-flow"
              className="inline-flex items-center gap-1.5 px-2 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] whitespace-nowrap shrink-0"
            >
              <span>See what we verify</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Full-width Feature Banner Card beneath Hero */}
        <div className="mt-8 sm:mt-12 lg:mt-14 rounded-xl sm:rounded-2xl border border-[var(--cp-border-hairline)] dark:border-[#2b3029] bg-[var(--cp-bg-surface)]/85 dark:bg-[#090a09] p-4 sm:p-8 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-2.5 sm:space-y-4">
              <p className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[var(--cp-text-muted)]">
                Evidence-First &amp; Transparent
              </p>
              <h2 className="font-display text-lg sm:text-2xl lg:text-[2.15rem] font-bold tracking-tight leading-[1.22] sm:leading-[1.2] text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                <span className="block">
                  Your choices belong in{' '}
                  <span className="relative inline-block bg-[#c9ed72] text-[#10120f] px-1.5 py-0 sm:px-2.5 sm:py-0.5 mx-0.5 border border-[#8fb73a] shadow-[2px_-2px_0_0_rgba(167,212,73,0.5),2px_0_0_0_rgba(128,168,48,0.4)] sm:shadow-[3px_-3px_0_0_rgba(167,212,73,0.5),3px_0_0_0_rgba(128,168,48,0.4)]">
                    evidence
                  </span>
                  .
                </span>
                <span className="block mt-1">So we stripped out the hype.</span>
              </h2>
              <p className="text-xs sm:text-sm lg:text-base text-[var(--cp-text-secondary)] leading-relaxed max-w-xl">
                Compare multi-dimensional role realities, guaranteed base vs. 5-year equity pay,
                and honest skill gaps—with every benchmark labeled by its public source tier.
              </p>
            </div>

            <div className="lg:col-span-5 flex lg:justify-end">
              <button
                type="button"
                onClick={() => setActiveView('discover')}
                className="group w-full lg:max-w-sm rounded-lg sm:rounded-xl border border-[#86a44e]/75 dark:border-[#556f2c] bg-[#eaf1da] dark:bg-[#232f13] hover:border-[var(--cp-accent)] p-4 sm:p-6 lg:p-7 text-left transition-all cursor-pointer space-y-2 sm:space-y-4"
              >
                <ShieldCheck
                  className="h-5 w-5 sm:h-7 sm:w-7 text-[var(--cp-text-primary)]"
                  aria-hidden="true"
                />
                <div className="font-mono-tabular text-[11px] sm:text-xs text-[var(--cp-text-secondary)]">
                  CareerPilot / 4-Pillar Standard
                </div>
                <div className="flex items-center justify-between gap-3 sm:gap-4">
                  <span className="font-display text-base sm:text-lg font-semibold text-[var(--cp-text-primary)] group-hover:text-[var(--cp-accent-hover)] dark:group-hover:text-[var(--cp-accent)]">
                    Explore career dossiers
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--cp-text-primary)] shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <p className="text-[11px] sm:text-xs text-[var(--cp-text-secondary)] leading-relaxed">
                  Role realities · 5-yr pay bands · skill gaps · source tiers.
                </p>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dedicated Central Career Intelligence Flow Section */}
      <CareerCoreVisual />

      {/* 2. Dossier Breakdown: Editorial Left + 3 Numbered Stacked Cards Right */}
      <section className="w-full border-t border-[var(--cp-border-hairline)]">
        <div className="cp-shell-container py-10 sm:py-16 lg:py-24">
          <div className="mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-center">
            {/* Left Column: Kicker, Display Headline, Occupation Switcher, Action Row */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6">
              <div className="space-y-2.5 sm:space-y-4">
                <p className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[var(--cp-text-muted)]">
                  Live Intelligence / Career Dossier
                </p>
                <h2
                  className="font-display text-2xl sm:text-3xl lg:text-[2.65rem] font-bold tracking-tight leading-[1.12] sm:leading-[1.1] text-[var(--cp-accent)]"
                >
                  What you receive for every career path.
                </h2>
                <p className="text-xs sm:text-sm lg:text-base text-[var(--cp-text-secondary)] leading-relaxed max-w-md">
                  Inspect real day-to-day conditions, verified salary bands, and unvarnished
                  trade-offs for{' '}
                  <span className="font-medium text-[var(--cp-text-primary)]">
                    {previewCareer.title}
                  </span>{' '}
                  — structured across three layers.
                </p>
              </div>

              {/* Clean Occupation Selector (replaces table rows) */}
              <div className="space-y-2 sm:space-y-2.5 pt-0.5 sm:pt-1">
                <div className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.12em] text-[var(--cp-text-muted)]">
                  Preview Occupation · {previewCareer.domain} · {previewCareer.educationLevel}
                </div>
                <div
                  role="radiogroup"
                  aria-label="Select an occupation to preview"
                  className="flex flex-wrap gap-1.5 sm:gap-2"
                >
                  {CAREERS.slice(0, 6).map((career) => {
                    const selected = career.id === previewCareer.id;
                    return (
                      <button
                        key={career.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setPreviewCareerId(career.id);
                          setActiveDossierCard(0);
                        }}
                        className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-md border text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selected
                            ? 'border-[var(--cp-accent)] bg-[var(--cp-accent-soft)] text-[var(--cp-text-primary)]'
                            : 'border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)] text-[var(--cp-text-secondary)] hover:border-[var(--cp-border-strong)] hover:text-[var(--cp-text-primary)]'
                        }`}
                      >
                        {career.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Capsule CTA + Secondary Text Link */}
              <div className="flex flex-wrap items-center gap-3.5 sm:gap-5 pt-1 sm:pt-2">
                <button
                  type="button"
                  onClick={() => openCareerProfile(previewCareer.id)}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-full bg-[var(--cp-accent)] text-[var(--cp-accent-ink)] hover:bg-[var(--cp-accent-hover)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Open Full Dossier</span>
                  <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('compare')}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--cp-text-primary)] hover:text-[var(--cp-accent)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Compare side-by-side</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="pt-1 sm:pt-2 text-[11px] sm:text-xs text-[var(--cp-text-muted)]">
                Sources: {previewCareer.sources.map((s) => s.publisher).join(' · ')}
              </div>
            </div>

            {/* Right Column: Compact Three Stacked Numbered Cards (01, 02, 03) */}
            <div ref={dossierSectionRef} className="lg:col-span-6">
              <div className="w-full max-w-lg mx-auto lg:mx-0 px-2.5 sm:px-0">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={previewCareer.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-2.5 sm:space-y-3"
                  >
                    {/* Card 01: Role Reality */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: activeDossierCard === 0 ? -9 : 0,
                              x: activeDossierCard === 0 ? -8 : 0,
                              rotate: activeDossierCard === 0 ? -1.1 : 0,
                              scale: activeDossierCard === 0 ? 1.028 : 1,
                            }
                      }
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className={`relative rounded-xl border p-3.5 sm:p-5 transition-colors duration-300 ${
                        activeDossierCard === 0
                          ? 'z-10 border-[#647f2d] dark:border-[#98c64a] bg-[#eef5df] dark:bg-[#232f13] shadow-[4px_4px_0_0_#9bbc56,8px_8px_0_0_rgba(100,127,45,0.42),0_24px_40px_-10px_rgba(16,24,10,0.28)] dark:shadow-[4px_4px_0_0_#4c6621,8px_8px_0_0_rgba(201,237,114,0.22),0_26px_44px_-10px_rgba(0,0,0,0.85)]'
                          : 'z-0 border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/75 opacity-80'
                      }`}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div
                          aria-hidden="true"
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono-tabular text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5 ${
                            activeDossierCard === 0
                              ? 'bg-[var(--cp-text-primary)] text-[var(--cp-bg-canvas)] shadow-[2px_2px_0_0_var(--cp-accent)]'
                              : 'border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-secondary)]'
                          }`}
                        >
                          01
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 sm:space-y-2.5">
                          <div className="space-y-0.5 sm:space-y-1">
                            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                              Day-to-day role reality
                            </h3>
                            <p className="text-xs sm:text-[13px] text-[var(--cp-text-secondary)] leading-relaxed line-clamp-2">
                              {previewCareer.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <span className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-primary)]">
                              {previewCareer.workConditions.remoteFeasibility} remote
                            </span>
                            <span className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-secondary)]">
                              {previewCareer.educationLevel}
                            </span>
                          </div>
                        </div>
                      </div>
                      {activeDossierCard === 0 && isDossierInView && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2.5px] overflow-hidden rounded-full bg-[var(--cp-border-hairline)]/40"
                        >
                          <motion.div
                            key={`bar-0-${previewCareer.id}-${isDossierInView ? 'in' : 'out'}`}
                            initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                            animate={{ scaleX: 1 }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                                : { duration: 2.5, ease: 'linear' }
                            }
                            className="h-full w-full origin-left bg-[var(--cp-accent-hover)] dark:bg-[var(--cp-accent)] rounded-full"
                          />
                        </div>
                      )}
                    </motion.div>

                    {/* Card 02: Pay Bands & Outlook */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: activeDossierCard === 1 ? -9 : 0,
                              x: activeDossierCard === 1 ? -8 : 0,
                              rotate: activeDossierCard === 1 ? -1.1 : 0,
                              scale: activeDossierCard === 1 ? 1.028 : 1,
                            }
                      }
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className={`relative rounded-xl border p-3.5 sm:p-5 transition-colors duration-300 ${
                        activeDossierCard === 1
                          ? 'z-10 border-[#647f2d] dark:border-[#98c64a] bg-[#eef5df] dark:bg-[#232f13] shadow-[4px_4px_0_0_#9bbc56,8px_8px_0_0_rgba(100,127,45,0.42),0_24px_40px_-10px_rgba(16,24,10,0.28)] dark:shadow-[4px_4px_0_0_#4c6621,8px_8px_0_0_rgba(201,237,114,0.22),0_26px_44px_-10px_rgba(0,0,0,0.85)]'
                          : 'z-0 border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/75 opacity-80'
                      }`}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div
                          aria-hidden="true"
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono-tabular text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5 ${
                            activeDossierCard === 1
                              ? 'bg-[var(--cp-text-primary)] text-[var(--cp-bg-canvas)] shadow-[2px_2px_0_0_var(--cp-accent)]'
                              : 'border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-secondary)]'
                          }`}
                        >
                          02
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 sm:space-y-2.5">
                          <div className="space-y-0.5 sm:space-y-1">
                            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                              Pay bands &amp; structural outlook
                            </h3>
                            <p className="text-xs sm:text-[13px] text-[var(--cp-text-secondary)] leading-relaxed line-clamp-2">
                              {previewCareer.employmentOutlook.trajectory} outlook
                              {usdBand ? ` · ${EVIDENCE_HIERARCHY[usdBand.sourceTier].shortLabel}.` : '.'}
                            </p>
                          </div>

                          {usdBand && (
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              {[
                                { label: 'Entry', range: usdBand.entry },
                                { label: 'Mid', range: usdBand.mid },
                                { label: 'Senior', range: usdBand.senior },
                              ].map((tier) => (
                                <span
                                  key={tier.label}
                                  className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-primary)]"
                                >
                                  <span className="text-[var(--cp-text-muted)] mr-1 sm:mr-1.5">{tier.label}</span>
                                  {formatCurrency(tier.range[0], 'USD')}–{formatCurrency(tier.range[1], 'USD')}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      {activeDossierCard === 1 && isDossierInView && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2.5px] overflow-hidden rounded-full bg-[var(--cp-border-hairline)]/40"
                        >
                          <motion.div
                            key={`bar-1-${previewCareer.id}-${isDossierInView ? 'in' : 'out'}`}
                            initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                            animate={{ scaleX: 1 }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                                : { duration: 2.5, ease: 'linear' }
                            }
                            className="h-full w-full origin-left bg-[var(--cp-accent-hover)] dark:bg-[var(--cp-accent)] rounded-full"
                          />
                        </div>
                      )}
                    </motion.div>

                    {/* Card 03: Key Advantage, Trade-Off & Action */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              y: activeDossierCard === 2 ? -9 : 0,
                              x: activeDossierCard === 2 ? -8 : 0,
                              rotate: activeDossierCard === 2 ? -1.1 : 0,
                              scale: activeDossierCard === 2 ? 1.028 : 1,
                            }
                      }
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className={`relative rounded-xl border p-3.5 sm:p-5 transition-colors duration-300 ${
                        activeDossierCard === 2
                          ? 'z-10 border-[#647f2d] dark:border-[#98c64a] bg-[#eef5df] dark:bg-[#232f13] shadow-[4px_4px_0_0_#9bbc56,8px_8px_0_0_rgba(100,127,45,0.42),0_24px_40px_-10px_rgba(16,24,10,0.28)] dark:shadow-[4px_4px_0_0_#4c6621,8px_8px_0_0_rgba(201,237,114,0.22),0_26px_44px_-10px_rgba(0,0,0,0.85)]'
                          : 'z-0 border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/75 opacity-80'
                      }`}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <div
                          aria-hidden="true"
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-mono-tabular text-[10px] sm:text-[11px] font-medium shrink-0 mt-0.5 ${
                            activeDossierCard === 2
                              ? 'bg-[var(--cp-text-primary)] text-[var(--cp-bg-canvas)] shadow-[2px_2px_0_0_var(--cp-accent)]'
                              : 'border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] text-[var(--cp-text-secondary)]'
                          }`}
                        >
                          03
                        </div>
                        <div className="min-w-0 flex-1 space-y-2 sm:space-y-2.5">
                          <div className="space-y-0.5 sm:space-y-1">
                            <h3 className="font-display text-sm sm:text-base font-semibold text-[var(--cp-accent-hover)] dark:text-[var(--cp-accent)]">
                              Advantages &amp; trade-offs
                            </h3>
                            <div className="space-y-0.5 text-[11.5px] sm:text-[12.5px] text-[var(--cp-text-secondary)] leading-snug">
                              {previewCareer.advantages[0] && (
                                <p className="flex items-start gap-1.5 truncate">
                                  <Check className="h-3.5 w-3.5 text-[var(--cp-status-verified)] shrink-0 mt-0.5" />
                                  <span className="truncate">{previewCareer.advantages[0]}</span>
                                </p>
                              )}
                              {previewCareer.disadvantages[0] && (
                                <p className="truncate text-[var(--cp-text-muted)]">
                                  — {previewCareer.disadvantages[0]}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                            <button
                              type="button"
                              onClick={() => openIntelligenceWithCareer('skills', previewCareer.id)}
                              className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-primary)] hover:border-[var(--cp-accent)] cursor-pointer"
                            >
                              Skill Gaps
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveView('compare')}
                              className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-primary)] hover:border-[var(--cp-accent)] cursor-pointer"
                            >
                              Compare
                            </button>
                            <span className="text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]" aria-hidden="true">
                              →
                            </span>
                            <button
                              type="button"
                              onClick={() => openCareerProfile(previewCareer.id)}
                              className="rounded-md border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)]/90 px-2 py-0.5 sm:px-2.5 sm:py-1 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-primary)] hover:border-[var(--cp-accent)] cursor-pointer"
                            >
                              Full Dossier
                            </button>
                          </div>
                        </div>
                      </div>
                      {activeDossierCard === 2 && isDossierInView && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-0 left-3 right-3 h-[2.5px] overflow-hidden rounded-full bg-[var(--cp-border-hairline)]/40"
                        >
                          <motion.div
                            key={`bar-2-${previewCareer.id}-${isDossierInView ? 'in' : 'out'}`}
                            initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                            animate={{ scaleX: 1 }}
                            transition={
                              prefersReducedMotion
                                ? { duration: 0.2, ease: [0.16, 1, 0.3, 1] }
                                : { duration: 2.5, ease: 'linear' }
                            }
                            className="h-full w-full origin-left bg-[var(--cp-accent-hover)] dark:bg-[var(--cp-accent)] rounded-full"
                          />
                        </div>
                      )}
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Clean Platform Directory Grid covering every destination */}
      <section className="w-full border-t border-[var(--cp-border-hairline)]">
        <div className="cp-shell-container py-10 sm:py-16 lg:py-20 space-y-6 sm:space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4">
            <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
              <p className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[var(--cp-text-muted)]">
                Platform Directory
              </p>
              <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-[var(--cp-text-primary)]">
                Explore every CareerPilot workspace.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[var(--cp-text-secondary)] max-w-md leading-relaxed">
              Jump directly to any page—discover dossiers, compare trade-offs, model multi-year
              compensation, analyze documents, or manage your shortlist.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {[
              {
                num: '01',
                kicker: 'Explore Roles',
                title: 'Career Discovery',
                body: 'Browse structured occupational dossiers filtered by degree, remote fit, and realistic entry gates—or match roles via text, image, and voice.',
                meta: 'Dossiers · Constraints · Smart Match',
                onClick: () => setActiveView('discover'),
              },
              {
                num: '02',
                kicker: 'Evaluate Trade-Offs',
                title: 'Side-by-Side Comparison',
                body: 'Place two to four careers together across daily responsibilities, autonomy, growth upside, and unvarnished downsides.',
                meta: '2–4 Roles · Trade-Offs · Suitability',
                onClick: () => setActiveView('compare'),
              },
              {
                num: '03',
                kicker: 'Pay & Competencies',
                title: 'Salary & Skill Intelligence',
                body: 'Model five-year base, bonus, and equity offers alongside regional salary bands, verified skill gaps, and phased transition roadmaps.',
                meta: 'Pay Bands · 5-Yr Offer · Skill Gaps',
                onClick: () => openIntelligenceWithCareer('salary'),
              },
              {
                num: '04',
                kicker: 'Briefs & Parsing',
                title: 'AI Advisor & Doc Analyzer',
                body: 'Upload offer files to extract terms, generate decision and negotiation briefs with PDF export, or run cited deep web research.',
                meta: 'Document Q&A · PDF Briefs · Web Research',
                onClick: () => setActiveView('advisor'),
              },
              {
                num: '05',
                kicker: 'Saved Planning',
                title: 'Personal Workspace',
                body: 'Set your personal priority weights, organize saved career shortlists, and track editable roadmap milestones across sessions.',
                meta: 'Priorities · Shortlist · Milestones',
                onClick: () => setActiveView('workspace'),
              },
              {
                num: '06',
                kicker: 'Interactive Practice',
                title: 'Trajectory Signal Runner',
                body: 'Navigate five career sectors in an interactive simulation collecting verified evidence nodes while evading market shocks.',
                meta: '5 Sectors · Interactive Simulation',
                onClick: () => setActiveView('game'),
              },
            ].map((page) => (
              <button
                key={page.num}
                type="button"
                onClick={page.onClick}
                className="group h-full rounded-lg sm:rounded-xl border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/85 dark:bg-[#131611]/90 hover:border-[var(--cp-accent-hover)] dark:hover:border-[var(--cp-accent)]/60 hover:bg-[var(--cp-bg-subtle)]/75 dark:hover:bg-[#192014] p-4 sm:p-6 text-left transition-all cursor-pointer flex flex-col justify-between gap-3.5 sm:gap-5"
              >
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 sm:gap-2.5">
                      <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-canvas)] flex items-center justify-center font-mono-tabular text-[10px] sm:text-[11px] font-medium text-[var(--cp-text-secondary)] group-hover:bg-[var(--cp-text-primary)] group-hover:text-[var(--cp-bg-canvas)] transition-colors shrink-0">
                        {page.num}
                      </span>
                      <span className="font-mono-tabular text-[10px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--cp-text-muted)]">
                        {page.kicker}
                      </span>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--cp-text-muted)] group-hover:text-[var(--cp-accent-hover)] dark:group-hover:text-[var(--cp-accent)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </div>

                  <div className="font-display text-base sm:text-lg font-semibold text-[var(--cp-text-primary)] group-hover:text-[var(--cp-accent-hover)] dark:group-hover:text-[var(--cp-accent)] transition-colors">
                    {page.title}
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--cp-text-secondary)] leading-relaxed">
                    {page.body}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--cp-border-hairline)]/80 font-mono-tabular text-[10px] sm:text-[11px] text-[var(--cp-text-muted)]">
                  {page.meta}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
