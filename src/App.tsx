import { Suspense, lazy } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext.tsx';
import { TopBar } from './components/TopBar.tsx';
import { Footer } from './components/Footer.tsx';
import { LoadingSkeleton } from './components/ui.tsx';
import { OverviewView } from './views/OverviewView.tsx';

const DiscoverView = lazy(() =>
  import('./views/DiscoverView.tsx').then((m) => ({ default: m.DiscoverView }))
);
const CareerProfileView = lazy(() =>
  import('./views/CareerProfileView.tsx').then((m) => ({ default: m.CareerProfileView }))
);
const CompareView = lazy(() =>
  import('./views/CompareView.tsx').then((m) => ({ default: m.CompareView }))
);
const IntelligenceView = lazy(() =>
  import('./views/IntelligenceView.tsx').then((m) => ({ default: m.IntelligenceView }))
);
const AdvisorView = lazy(() =>
  import('./views/AdvisorView.tsx').then((m) => ({ default: m.AdvisorView }))
);
const WorkspaceView = lazy(() =>
  import('./views/WorkspaceView.tsx').then((m) => ({ default: m.WorkspaceView }))
);
const CareerGameView = lazy(() =>
  import('./views/CareerGameView.tsx').then((m) => ({ default: m.CareerGameView }))
);

function CareerPilotShell() {
  const { activeView, activeCareerId } = useWorkspace();
  const viewKey = activeView === 'profile' ? `profile-${activeCareerId}` : activeView;

  if (activeView === 'game') {
    return (
      <Suspense fallback={<div className="h-screen w-screen bg-[#10120F]" aria-busy="true" />}>
        <CareerGameView />
      </Suspense>
    );
  }

  return (
    <div className="w-full min-h-screen flex flex-col text-[var(--cp-text-primary)]">
      <TopBar />
      <main id="main-content" tabIndex={-1} className="flex-1 w-full focus:outline-none">
        <Suspense
          fallback={
            <div className="cp-shell-container py-10">
              <LoadingSkeleton ariaLabel="Loading section" />
            </div>
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={viewKey}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeView === 'overview' && <OverviewView />}
              {activeView === 'discover' && <DiscoverView />}
              {activeView === 'profile' && <CareerProfileView />}
              {activeView === 'compare' && <CompareView />}
              {activeView === 'intelligence' && <IntelligenceView />}
              {activeView === 'advisor' && <AdvisorView />}
              {activeView === 'workspace' && <WorkspaceView />}
            </motion.div>
          </AnimatePresence>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceProvider>
        <CareerPilotShell />
      </WorkspaceProvider>
    </MotionConfig>
  );
}
