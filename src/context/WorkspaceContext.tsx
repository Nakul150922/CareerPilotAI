import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { CAREERS, CAREER_DOMAINS } from '../data/careers.ts';
import {
  sanitizePersistedWorkspace,
  type PersistedWorkspaceShape,
} from '../lib/validators.ts';
import type {
  CareerProfile,
  OfferInput,
  RoadmapMilestone,
  SavedComparison,
  UserCareerProfile,
} from '../types/career.ts';

const STORAGE_KEY = 'careerpilot_workspace_v2';
const BACKUP_STORAGE_KEY = 'careerpilot_workspace_backup_v2';
const VALID_CAREER_IDS = new Set(CAREERS.map((c) => c.id));
const VALID_DOMAINS = new Set<string>(CAREER_DOMAINS);

export type AppView =
  | 'overview'
  | 'discover'
  | 'profile'
  | 'compare'
  | 'intelligence'
  | 'advisor'
  | 'workspace'
  | 'game';

export type AdvisorTab =
  | 'decision_brief'
  | 'negotiation_coach'
  | 'document_analyzer'
  | 'deep_research';

export type IntelligenceTab = 'salary' | 'offers' | 'skills' | 'roadmap';

export type StorageStatus = 'ok' | 'recovered' | 'memory_only';

type PersistedWorkspace = PersistedWorkspaceShape;

const DEFAULT_PROFILE: UserCareerProfile = {
  displayName: '',
  currentRole: '',
  yearsExperience: 2,
  preferredCurrency: 'USD',
  preferredDomains: [],
  workStyle: {
    analytical: 4,
    interpersonal: 3,
    autonomy: 4,
    structure: 3,
    handsOnBuilding: 4,
  },
  remotePreference: 'Any',
  notes: '',
};

const DEFAULT_OFFERS: OfferInput[] = [
  {
    id: 'offer-a',
    label: 'Offer A (Established Enterprise)',
    currency: 'USD',
    baseSalary: 145000,
    annualBonusPct: 12,
    signOnBonus: 15000,
    equityGrantTotal: 80000,
    vestingYears: 4,
    cliffMonths: 12,
    vestingCadence: 'quarterly',
    annualBenefitsValue: 14000,
    retirementMatchPct: 5,
  },
  {
    id: 'offer-b',
    label: 'Offer B (Growth-Stage Product Co.)',
    currency: 'USD',
    baseSalary: 132000,
    annualBonusPct: 8,
    signOnBonus: 10000,
    equityGrantTotal: 160000,
    vestingYears: 4,
    cliffMonths: 12,
    vestingCadence: 'monthly',
    annualBenefitsValue: 10500,
    retirementMatchPct: 3,
  },
];

const INITIAL_STATE: PersistedWorkspace = {
  profile: DEFAULT_PROFILE,
  exploredCareerIds: [],
  bookmarkedCareerIds: [],
  acquiredSkillIds: [],
  compareCareerIds: ['backend-systems-engineer', 'data-analytics-engineer'],
  savedComparisons: [],
  roadmapMilestones: [],
  offers: DEFAULT_OFFERS,
};

export type ThemeMode = 'light' | 'dark';

interface WorkspaceContextValue extends PersistedWorkspace {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  storageStatus: StorageStatus;
  storageNotice: string | null;
  dismissStorageNotice: () => void;
  activeView: AppView;
  activeCareerId: string;
  intelligenceTab: IntelligenceTab;
  advisorTab: AdvisorTab;
  discoverMode: 'directory' | 'semantic';
  advisorPresetPrompt: string;
  setActiveView: (view: AppView) => void;
  setIntelligenceTab: (tab: IntelligenceTab) => void;
  setAdvisorTab: (tab: AdvisorTab) => void;
  setDiscoverMode: (mode: 'directory' | 'semantic') => void;
  openCareerProfile: (careerId: string) => void;
  openIntelligenceWithCareer: (tab: IntelligenceTab, careerId?: string) => void;
  openAdvisorWithPrompt: (prompt: string) => void;
  openAdvisorTab: (tab: AdvisorTab) => void;
  openDiscoverSemantic: () => void;
  updateProfile: (patch: Partial<UserCareerProfile>) => void;
  toggleBookmark: (careerId: string) => void;
  toggleSkill: (skillId: string) => void;
  toggleCompareCareer: (careerId: string) => void;
  setCompareCareerIds: (careerIds: string[]) => void;
  saveComparison: (title: string, careerIds: string[]) => void;
  deleteSavedComparison: (id: string) => void;
  seedRoadmapForCareer: (career: CareerProfile, timeframeMonths: 6 | 12 | 24) => void;
  toggleMilestone: (id: string) => void;
  addCustomMilestone: (careerId: string, phase: string, title: string, outcome: string, timeframe: string) => void;
  removeMilestone: (id: string) => void;
  setOffers: React.Dispatch<React.SetStateAction<OfferInput[]>>;
  resetWorkspace: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function loadPersistedStateWithRecovery(): {
  state: PersistedWorkspace;
  status: StorageStatus;
  notice: string | null;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const backupRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (!backupRaw) {
        return { state: INITIAL_STATE, status: 'ok', notice: null };
      }
      const parsedBackup = JSON.parse(backupRaw);
      const { state } = sanitizePersistedWorkspace(
        parsedBackup,
        VALID_CAREER_IDS,
        VALID_DOMAINS,
        INITIAL_STATE
      );
      return {
        state,
        status: 'recovered',
        notice: 'Restored your workspace from the secondary local backup snapshot.',
      };
    }

    const parsed = JSON.parse(raw);
    const { state, recoveredIssues } = sanitizePersistedWorkspace(
      parsed,
      VALID_CAREER_IDS,
      VALID_DOMAINS,
      INITIAL_STATE
    );
    if (recoveredIssues.length > 0) {
      return {
        state,
        status: 'recovered',
        notice: recoveredIssues.join(' '),
      };
    }
    return { state, status: 'ok', notice: null };
  } catch {
    try {
      const backupRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (backupRaw) {
        const parsedBackup = JSON.parse(backupRaw);
        const { state } = sanitizePersistedWorkspace(
          parsedBackup,
          VALID_CAREER_IDS,
          VALID_DOMAINS,
          INITIAL_STATE
        );
        return {
          state,
          status: 'recovered',
          notice:
            'Primary local workspace storage was corrupted and was automatically recovered from your last valid backup.',
        };
      }
    } catch {
      // Storage inaccessible or backup also corrupted
    }
    return {
      state: INITIAL_STATE,
      status: 'memory_only',
      notice:
        'Browser storage is unavailable or corrupted; workspace changes are running in memory for this session.',
    };
  }
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const initialLoadRef = useRef<ReturnType<typeof loadPersistedStateWithRecovery> | null>(null);
  if (!initialLoadRef.current) {
    initialLoadRef.current = loadPersistedStateWithRecovery();
  }

  const [state, setState] = useState<PersistedWorkspace>(initialLoadRef.current.state);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>(initialLoadRef.current.status);
  const [storageNotice, setStorageNotice] = useState<string | null>(initialLoadRef.current.notice);
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('careerpilot_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore storage read error
    }
    return 'light';
  });
  const [activeView, setActiveView] = useState<AppView>('overview');
  const [activeCareerId, setActiveCareerId] = useState<string>(CAREERS[0].id);
  const [intelligenceTab, setIntelligenceTab] = useState<IntelligenceTab>('salary');
  const [advisorTab, setAdvisorTab] = useState<AdvisorTab>('decision_brief');
  const [discoverMode, setDiscoverMode] = useState<'directory' | 'semantic'>('directory');
  const [advisorPresetPrompt, setAdvisorPresetPrompt] = useState<string>('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('careerpilot_theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  const setTheme = (next: ThemeMode) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));

  useEffect(() => {
    try {
      const serialized = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, serialized);
      localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    } catch {
      setStorageStatus('memory_only');
      setStorageNotice(
        'Browser local storage quota is full or blocked. Changes remain active in memory until reload.'
      );
    }
  }, [state]);

  useEffect(() => {
    const onStorageSync = (ev: StorageEvent) => {
      if (ev.key !== STORAGE_KEY || !ev.newValue) return;
      try {
        const parsed = JSON.parse(ev.newValue);
        const { state: synced } = sanitizePersistedWorkspace(
          parsed,
          VALID_CAREER_IDS,
          VALID_DOMAINS,
          INITIAL_STATE
        );
        setState(synced);
      } catch {
        // Ignore malformed cross-tab payload
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  const openCareerProfile = (careerId: string) => {
    if (!VALID_CAREER_IDS.has(careerId)) return;
    setActiveCareerId(careerId);
    setActiveView('profile');
    setState((prev) => {
      const nextExplored = [careerId, ...prev.exploredCareerIds.filter((id) => id !== careerId)].slice(0, 12);
      return { ...prev, exploredCareerIds: nextExplored };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIntelligenceWithCareer = (tab: IntelligenceTab, careerId?: string) => {
    if (careerId) {
      setActiveCareerId(careerId);
    }
    setIntelligenceTab(tab);
    setActiveView('intelligence');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdvisorWithPrompt = (prompt: string) => {
    setAdvisorPresetPrompt(prompt);
    setAdvisorTab(prompt.toLowerCase().includes('offer') ? 'negotiation_coach' : 'decision_brief');
    setActiveView('advisor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAdvisorTab = (tab: AdvisorTab) => {
    setAdvisorTab(tab);
    setActiveView('advisor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDiscoverSemantic = () => {
    setDiscoverMode('semantic');
    setActiveView('discover');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateProfile = (patch: Partial<UserCareerProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
        workStyle: patch.workStyle
          ? { ...prev.profile.workStyle, ...patch.workStyle }
          : prev.profile.workStyle,
      },
    }));
  };

  const toggleBookmark = (careerId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedCareerIds.includes(careerId);
      return {
        ...prev,
        bookmarkedCareerIds: exists
          ? prev.bookmarkedCareerIds.filter((id) => id !== careerId)
          : [...prev.bookmarkedCareerIds, careerId],
      };
    });
  };

  const toggleSkill = (skillId: string) => {
    setState((prev) => {
      const exists = prev.acquiredSkillIds.includes(skillId);
      return {
        ...prev,
        acquiredSkillIds: exists
          ? prev.acquiredSkillIds.filter((id) => id !== skillId)
          : [...prev.acquiredSkillIds, skillId],
      };
    });
  };

  const toggleCompareCareer = (careerId: string) => {
    if (!VALID_CAREER_IDS.has(careerId)) return;
    setState((prev) => {
      const exists = prev.compareCareerIds.includes(careerId);
      if (exists) {
        if (prev.compareCareerIds.length <= 1) return prev;
        return {
          ...prev,
          compareCareerIds: prev.compareCareerIds.filter((id) => id !== careerId),
        };
      }
      if (prev.compareCareerIds.length >= 4) {
        return {
          ...prev,
          compareCareerIds: [...prev.compareCareerIds.slice(1), careerId],
        };
      }
      return {
        ...prev,
        compareCareerIds: [...prev.compareCareerIds, careerId],
      };
    });
  };

  const setCompareCareerIds = (careerIds: string[]) => {
    const clean = careerIds.filter((id) => VALID_CAREER_IDS.has(id)).slice(0, 4);
    if (clean.length === 0) return;
    setState((prev) => ({
      ...prev,
      compareCareerIds: clean,
    }));
  };

  const saveComparison = (title: string, careerIds: string[]) => {
    const cleanTitle = title.trim() || 'Untitled Career Comparison';
    const item: SavedComparison = {
      id: `cmp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      title: cleanTitle,
      careerIds: [...careerIds],
    };
    setState((prev) => ({
      ...prev,
      savedComparisons: [item, ...prev.savedComparisons],
    }));
  };

  const deleteSavedComparison = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedComparisons: prev.savedComparisons.filter((c) => c.id !== id),
    }));
  };

  const seedRoadmapForCareer = (career: CareerProfile, timeframeMonths: 6 | 12 | 24) => {
    const acquired = new Set(state.acquiredSkillIds);
    const missingTech = career.technicalSkills.filter((s) => !acquired.has(s.id));
    const targetSkills = missingTech.length > 0 ? missingTech : career.technicalSkills.slice(0, 3);

    const monthStep = Math.max(1, Math.round(timeframeMonths / (targetSkills.length + 2)));

    const generated: RoadmapMilestone[] = [
      {
        id: `rm-${career.id}-qual-${Date.now()}`,
        careerId: career.id,
        phase: '01 · Baseline & Qualification Audit',
        title: `Verify entry pathway for ${career.title}`,
        outcome: career.requiredQualifications.formalPathways[0] ?? 'Confirm portfolio or credential baseline.',
        timeframe: `Month 1–${monthStep}`,
        completed: false,
      },
      ...targetSkills.map((skill, idx) => ({
        id: `rm-${career.id}-${skill.id}-${Date.now()}-${idx}`,
        careerId: career.id,
        phase: `0${idx + 2} · Core Competency`,
        title: `Build verifiable proof in ${skill.name}`,
        outcome: skill.description,
        timeframe: `Month ${monthStep * (idx + 1) + 1}–${monthStep * (idx + 2)}`,
        completed: false,
      })),
      {
        id: `rm-${career.id}-market-${Date.now()}`,
        careerId: career.id,
        phase: `0${targetSkills.length + 2} · Market Validation`,
        title: 'Conduct informational interviews & benchmark applications',
        outcome: `Validate daily reality and compensation expectations with practitioners in ${career.domain}.`,
        timeframe: `Final ${monthStep} months`,
        completed: false,
      },
    ];

    setState((prev) => ({
      ...prev,
      roadmapMilestones: [
        ...prev.roadmapMilestones.filter((m) => m.careerId !== career.id),
        ...generated,
      ],
    }));
  };

  const toggleMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      roadmapMilestones: prev.roadmapMilestones.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      ),
    }));
  };

  const addCustomMilestone = (
    careerId: string,
    phase: string,
    title: string,
    outcome: string,
    timeframe: string
  ) => {
    const newItem: RoadmapMilestone = {
      id: `rm-custom-${Date.now()}`,
      careerId,
      phase: phase || 'Custom Step',
      title,
      outcome,
      timeframe: timeframe || 'Flexible',
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      roadmapMilestones: [...prev.roadmapMilestones, newItem],
    }));
  };

  const removeMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      roadmapMilestones: prev.roadmapMilestones.filter((m) => m.id !== id),
    }));
  };

  const setOffers: React.Dispatch<React.SetStateAction<OfferInput[]>> = (updater) => {
    setState((prev) => ({
      ...prev,
      offers: typeof updater === 'function' ? updater(prev.offers) : updater,
    }));
  };

  const dismissStorageNotice = () => setStorageNotice(null);

  const resetWorkspace = () => {
    setState(INITIAL_STATE);
    setStorageNotice(null);
    setStorageStatus('ok');
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(BACKUP_STORAGE_KEY);
    } catch {
      setStorageStatus('memory_only');
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ...state,
        theme,
        setTheme,
        toggleTheme,
        storageStatus,
        storageNotice,
        dismissStorageNotice,
        activeView,
        activeCareerId,
        intelligenceTab,
        advisorTab,
        discoverMode,
        advisorPresetPrompt,
        setActiveView: (view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        setIntelligenceTab,
        setAdvisorTab,
        setDiscoverMode,
        openCareerProfile,
        openIntelligenceWithCareer,
        openAdvisorWithPrompt,
        openAdvisorTab,
        openDiscoverSemantic,
        updateProfile,
        toggleBookmark,
        toggleSkill,
        toggleCompareCareer,
        setCompareCareerIds,
        saveComparison,
        deleteSavedComparison,
        seedRoadmapForCareer,
        toggleMilestone,
        addCustomMilestone,
        removeMilestone,
        setOffers,
        resetWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used inside WorkspaceProvider');
  }
  return ctx;
}
