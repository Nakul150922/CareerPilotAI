import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useWorkspace, type AppView } from '../context/WorkspaceContext.tsx';

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'discover', label: 'Discover' },
  { id: 'compare', label: 'Compare' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'advisor', label: 'AI Advisor' },
];

export function TopBar() {
  const { activeView, setActiveView, theme, setTheme } = useWorkspace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = (view: AppView) => {
    setActiveView(view);
    setMobileOpen(false);
  };

  const isNavActive = (id: AppView) => {
    if (id === 'discover' && activeView === 'profile') return true;
    return activeView === id;
  };

  return (
    <header className="relative z-40 w-full bg-transparent">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--cp-primary-btn-bg)] focus:text-[var(--cp-primary-btn-text)] focus:text-xs focus:font-semibold focus:shadow-md"
      >
        Skip to main content
      </a>
      <div className="cp-shell-container flex items-center justify-between gap-3 sm:gap-6 py-2.5 sm:py-4">
        {/* Left Zone: Enlarged matte sage olive & warm sand gold brand mark */}
        <button
          type="button"
          onClick={() => navigate('overview')}
          className="group inline-flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="w-7 h-7 sm:w-[34px] sm:h-[34px] shrink-0 transition-transform duration-200 group-hover:scale-[1.03]"
          >
            <defs>
              <linearGradient id="cp-logo-matte-grad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="var(--cp-logo-olive)" />
                <stop offset="55%" stopColor="var(--cp-logo-sage)" />
                <stop offset="100%" stopColor="var(--cp-logo-sand)" />
              </linearGradient>
            </defs>
            <rect
              x="1.5"
              y="1.5"
              width="29"
              height="29"
              rx="8.5"
              fill="var(--cp-logo-surface)"
              stroke="url(#cp-logo-matte-grad)"
              strokeWidth="1.6"
            />
            {/* Left facet in matte sage olive */}
            <path
              d="M16 6.2L16 19.2L7.8 23.2L16 6.2Z"
              fill="var(--cp-logo-olive)"
            />
            {/* Right facet in matte warm sand gold */}
            <path
              d="M16 6.2L24.2 23.2L16 19.2L16 6.2Z"
              fill="var(--cp-logo-sand)"
            />
            {/* Subtle center axis */}
            <line
              x1="16"
              y1="6.8"
              x2="16"
              y2="19.2"
              stroke="var(--cp-logo-surface)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <circle cx="16" cy="19.2" r="1.5" fill="var(--cp-logo-surface)" />
          </svg>

          <span className="font-display text-[18px] sm:text-[22px] lg:text-[24px] font-bold tracking-[-0.03em] leading-none flex items-baseline gap-1 sm:gap-1.5">
            <span>
              <span className="text-[var(--cp-logo-olive)]">Career</span>
              <span className="bg-[linear-gradient(105deg,var(--cp-logo-olive)_0%,var(--cp-logo-sage)_46%,var(--cp-logo-sand)_100%)] bg-clip-text text-transparent">
                Pilot
              </span>
            </span>
            <span className="font-mono-tabular text-[11px] sm:text-[12px] lg:text-[13px] font-semibold tracking-[0.14em] uppercase text-[var(--cp-logo-sand)]">
              AI
            </span>
          </span>
        </button>

        {/* Right Zone: Theme toggle at the start of nav contents, nav links, Workspace CTA, mobile menu */}
        <div className="flex items-center gap-2.5 sm:gap-4 lg:gap-6 shrink-0">
          <div
            role="group"
            aria-label="Toggle theme"
            className="inline-flex items-center gap-0.5 p-0.5 rounded-full border border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/80 shrink-0"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={theme === 'light'}
              aria-label="Light theme"
              title="Light theme"
              className={`inline-flex items-center justify-center w-7 h-7 rounded-full cursor-pointer transition-colors ${
                theme === 'light'
                  ? 'bg-[var(--cp-accent-soft)] text-[var(--cp-text-primary)]'
                  : 'text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)]'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={theme === 'dark'}
              aria-label="Dark theme"
              title="Dark theme"
              className={`inline-flex items-center justify-center w-7 h-7 rounded-full cursor-pointer transition-colors ${
                theme === 'dark'
                  ? 'bg-[var(--cp-accent-soft)] text-[var(--cp-text-primary)]'
                  : 'text-[var(--cp-text-muted)] hover:text-[var(--cp-text-primary)]'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[var(--cp-text-secondary)]"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[var(--cp-text-primary)] font-semibold'
                      : 'text-[var(--cp-text-secondary)] hover:text-[var(--cp-text-primary)]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="cp-topbar-active-indicator"
                      transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-[var(--cp-accent)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            aria-current={activeView === 'workspace' ? 'page' : undefined}
            onClick={() => navigate('workspace')}
            className={`hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              activeView === 'workspace'
                ? 'bg-[var(--cp-accent)] text-[var(--cp-accent-ink)]'
                : 'bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)] hover:bg-[var(--cp-primary-btn-hover-bg)] hover:text-[var(--cp-primary-btn-hover-text)]'
            }`}
          >
            Workspace
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center p-2 min-h-[40px] min-w-[40px] rounded-md border border-[var(--cp-border-hairline)] text-[var(--cp-text-primary)] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer with smooth open/close transition */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="md:hidden overflow-hidden border-t border-[var(--cp-border-hairline)] bg-[var(--cp-bg-surface)]/95 backdrop-blur-sm"
          >
            <div className="px-6 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => navigate(item.id)}
                    className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium min-h-[44px] ${
                      active
                        ? 'bg-[var(--cp-accent-soft)] text-[var(--cp-accent)] font-semibold'
                        : 'text-[var(--cp-text-secondary)] hover:bg-[var(--cp-bg-subtle)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="pt-2 border-t border-[var(--cp-border-hairline)]">
                <button
                  type="button"
                  aria-current={activeView === 'workspace' ? 'page' : undefined}
                  onClick={() => navigate('workspace')}
                  className="w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold rounded-full bg-[var(--cp-primary-btn-bg)] text-[var(--cp-primary-btn-text)]"
                >
                  Open Workspace
                </button>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
