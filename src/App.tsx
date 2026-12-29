import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FlaskConical,
  HelpCircle,
  Home,
  Layers,
  Library,
  Map,
  Menu,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { loadManifest, loadSearchIndex } from './portal/contentLoader';
import { navigateTo, parseHash } from './portal/router';
import {
  EMPTY_PROGRESS,
  localProgressAdapter,
  recordActivityDate,
} from './portal/storage';
import type {
  ContentManifest,
  LabStatus,
  LearnerTrack,
  PortalRoute,
  QuestionEvaluation,
  SearchEntry,
  UserProgress,
} from './portal/types';
import { GlobalSearchModal } from './portal/components/GlobalSearchModal';
import { OfflineIndicator, PWAInstallButton } from './portal/components/PWAInstallButton';
import { HomeView } from './portal/views/HomeView';
import { LabsView } from './portal/views/LabsView';
import { LearnView } from './portal/views/LearnView';
import { PracticeView } from './portal/views/PracticeView';
import { ProgressView } from './portal/views/ProgressView';
import { ProjectsView } from './portal/views/ProjectsView';
import { ResourcesView } from './portal/views/ResourcesView';
import { ResumePortalView } from './portal/views/ResumePortalView';
import { RevisionView } from './portal/views/RevisionView';
import { RoadmapView } from './portal/views/RoadmapView';
import { SettingsView } from './portal/views/SettingsView';
import { StartLearningView } from './portal/views/StartLearningView';
import { TechnologiesView } from './portal/views/TechnologiesView';

const NAV_ITEMS: { id: PortalRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'start', label: 'Start Learning', icon: Compass },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'troubleshooting', label: 'Troubleshooting', icon: Wrench },
  { id: 'policy', label: 'Policy & Governance', icon: Shield },
  { id: 'scenarios', label: 'Incident Scenarios', icon: Zap },
  { id: 'labs', label: 'Hands-on Labs', icon: FlaskConical },
  { id: 'interview', label: 'Interview Prep', icon: HelpCircle },
  { id: 'system-design', label: 'System Design', icon: Cpu },
  { id: 'technologies', label: 'Technologies', icon: Layers },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'resources', label: 'Resources', icon: Library },
  { id: 'progress', label: 'My Progress', icon: Activity },
];

export default function App() {
  const [manifest, setManifest] = useState<ContentManifest | null>(null);
  const [searchIndex, setSearchIndex] = useState<SearchEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [progress, setProgress] = useState<UserProgress>(() => localProgressAdapter.load());
  const [routeState, setRouteState] = useState(() => parseHash(window.location.hash));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [progressTab, setProgressTab] = useState<'overview' | 'revision'>('overview');

  const isDark = progress.theme === 'dark';

  // Sync dark class & theme-color meta tag
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#06090F' : '#EEF2F5');
  }, [isDark]);

  // Persist local progress whenever updated
  useEffect(() => {
    localProgressAdapter.save(progress);
  }, [progress]);

  // Load dynamic manifest + search index
  useEffect(() => {
    Promise.all([loadManifest(), loadSearchIndex()])
      .then(([m, idx]) => {
        setManifest(m);
        setSearchIndex(idx);
      })
      .catch((err) => {
        setLoadError(err instanceof Error ? err.message : 'Unable to load knowledge base.');
      });
  }, []);

  // Listen to hash route changes
  useEffect(() => {
    const onHash = () => setRouteState(parseHash(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd + K for search, Escape closes mobile drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const handleNavigate = useCallback((route: PortalRoute, param?: string) => {
    if (route === 'revision') setProgressTab('revision');
    else if (route === 'progress') setProgressTab('overview');
    navigateTo(route, param);
    setRouteState({ route, param });
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleMarkVisited = useCallback((docId: string) => {
    setProgress((prev) => {
      const nextRecent = [docId, ...prev.recentDocIds.filter((id) => id !== docId)].slice(0, 12);
      const nextInProgress =
        prev.completedDocIds.includes(docId) || prev.inProgressDocIds.includes(docId)
          ? prev.inProgressDocIds
          : [...prev.inProgressDocIds, docId];
      if (
        prev.lastActiveDocId === docId &&
        prev.recentDocIds[0] === docId &&
        prev.inProgressDocIds === nextInProgress
      ) {
        return prev;
      }
      return {
        ...prev,
        lastActiveDocId: docId,
        recentDocIds: nextRecent,
        inProgressDocIds: nextInProgress,
        studyDates: recordActivityDate(prev.studyDates),
      };
    });
  }, []);

  const handleToggleComplete = useCallback((docId: string) => {
    setProgress((prev) => {
      const isDone = prev.completedDocIds.includes(docId);
      return {
        ...prev,
        completedDocIds: isDone
          ? prev.completedDocIds.filter((id) => id !== docId)
          : [...prev.completedDocIds, docId],
        studyDates: recordActivityDate(prev.studyDates),
      };
    });
  }, []);

  const handleToggleDocBookmark = useCallback((docId: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedDocIds: prev.bookmarkedDocIds.includes(docId)
        ? prev.bookmarkedDocIds.filter((id) => id !== docId)
        : [...prev.bookmarkedDocIds, docId],
    }));
  }, []);

  const handleSaveNote = useCallback((docId: string, text: string) => {
    setProgress((prev) => ({
      ...prev,
      personalNotes: { ...prev.personalNotes, [docId]: text },
    }));
  }, []);

  const handleToggleQuestionBookmark = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      bookmarkedQuestionIds: prev.bookmarkedQuestionIds.includes(questionId)
        ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
        : [...prev.bookmarkedQuestionIds, questionId],
    }));
  }, []);

  const handleSaveQuestionScore = useCallback(
    (questionId: string, evaluation: QuestionEvaluation) => {
      setProgress((prev) => ({
        ...prev,
        questionScores: { ...prev.questionScores, [questionId]: evaluation },
        studyDates: recordActivityDate(prev.studyDates),
      }));
    },
    []
  );

  const handleUpdateLabStatus = useCallback((docId: string, status: LabStatus) => {
    setProgress((prev) => ({
      ...prev,
      labStatuses: { ...prev.labStatuses, [docId]: status },
      studyDates: recordActivityDate(prev.studyDates),
    }));
  }, []);

  const handleQuizAnswer = useCallback(
    (quizId: string, selectedIndex: number, correct: boolean) => {
      setProgress((prev) => ({
        ...prev,
        quizScores: {
          ...prev.quizScores,
          [quizId]: { selectedIndex, correct, updatedAt: new Date().toISOString() },
        },
        studyDates: recordActivityDate(prev.studyDates),
      }));
    },
    []
  );

  const handleSelectTrack = useCallback((learnerTrack: LearnerTrack) => {
    setProgress((prev) => ({ ...prev, learnerTrack }));
  }, []);

  const troubleshootingDocId =
    manifest?.docs.find((d) => d.moduleId === '22-production-troubleshooting-university')?.id ??
    manifest?.docs.find((d) => d.moduleId === '16-production-troubleshooting')?.id;
  const policyDocId = manifest?.docs.find(
    (d) => d.moduleId === '23-policy-and-governance-university'
  )?.id;
  const scenariosDocId = manifest?.docs.find(
    (d) => d.moduleId === '24-production-engineering-scenarios'
  )?.id;
  const systemDesignDocId =
    manifest?.docs.find(
      (d) => d.id === '15-system-design-and-architecture__hipaa-ai-platform-azure'
    )?.id ?? manifest?.docs.find((d) => d.moduleId === '15-system-design-and-architecture')?.id;

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === routeState.route)?.label ??
    (routeState.route === 'settings' ? 'Settings' : routeState.route === 'resume' ? 'Author CV' : 'Home');

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip text-slate-900 dark:text-slate-100">
      <div className="ambient-canvas" aria-hidden="true" />

      {/* Desktop Translucent Sidebar */}
      <aside className="glass-panel-strong fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r lg:flex">
        <div className="flex h-14 items-center border-b border-slate-900/10 dark:border-white/[0.08] px-5">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="inline-flex items-center gap-2.5 font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
              alt=""
              width={26}
              height={26}
              className="h-[26px] w-[26px] rounded-lg ring-1 ring-white/15 shrink-0"
            />
            DevOps Hub
          </button>
        </div>

        <nav aria-label="Portal navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = routeState.route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-500/18 text-teal-800 dark:text-teal-200 ring-1 ring-teal-500/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                    : 'text-slate-600 dark:text-slate-300/85 hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-900/10 dark:border-white/[0.08] p-3 flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => handleNavigate('settings')}
            className="glass-btn inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium"
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            Settings
          </button>
          <button
            type="button"
            onClick={() => handleNavigate('resume')}
            className="glass-btn rounded-lg px-2.5 py-1.5 font-medium"
          >
            Author CV
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="glass-panel-strong relative z-10 flex w-72 max-w-[84vw] flex-col border-r">
            <div className="flex h-14 items-center justify-between border-b border-slate-900/10 dark:border-white/[0.08] px-5">
              <span className="inline-flex items-center gap-2.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                <img
                  src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
                  alt=""
                  width={26}
                  height={26}
                  className="h-[26px] w-[26px] rounded-lg ring-1 ring-white/15 shrink-0"
                />
                DevOps Hub
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="glass-btn inline-flex h-10 w-10 items-center justify-center rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = routeState.route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-teal-500/18 text-teal-800 dark:text-teal-200 ring-1 ring-teal-500/35'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-white/50 dark:hover:bg-white/[0.06]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-slate-900/10 dark:border-white/[0.08] p-3 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleNavigate('settings')}
                className="glass-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 font-medium"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Settings
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('resume')}
                className="glass-btn inline-flex min-h-[40px] items-center rounded-xl px-3 py-1.5 font-medium"
              >
                Author CV
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-h-[100dvh] min-w-0 flex-col overflow-x-clip lg:pl-64">
        <header className="glass-surface sticky top-0 z-30 flex h-14 items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="glass-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate font-display text-sm font-medium text-slate-800 dark:text-slate-100">
              {activeNavLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="glass-btn inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0"
            >
              <Search className="h-3.5 w-3.5 text-teal-600 dark:text-teal-300" aria-hidden="true" />
              <span className="hidden sm:inline">Search university…</span>
              <kbd className="hidden sm:inline rounded-md bg-slate-900/10 dark:bg-white/10 px-1.5 py-0.5 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            <PWAInstallButton />

            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({
                  ...prev,
                  theme: prev.theme === 'dark' ? 'light' : 'dark',
                }))
              }
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="glass-btn inline-flex h-9 w-9 items-center justify-center rounded-xl"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-300" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-teal-700" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-3.5 py-5 pb-20 sm:px-6 sm:py-8 lg:px-8">
          {loadError && (
            <div className="glass-panel rounded-2xl border-red-500/40 p-6 text-sm text-red-700 dark:text-red-300">
              {loadError}
            </div>
          )}

          {!manifest && !loadError && (
            <div className="space-y-4 py-12">
              <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-300/60 dark:bg-white/10" />
              <div className="h-28 w-full animate-pulse rounded-2xl bg-slate-300/50 dark:bg-white/10" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-24 animate-pulse rounded-2xl bg-slate-300/50 dark:bg-white/10" />
                ))}
              </div>
            </div>
          )}

          {manifest && (
            <>
              {(routeState.route === 'home' || routeState.route === 'dashboard') && (
                <HomeView
                  manifest={manifest}
                  progress={progress}
                  onNavigate={handleNavigate}
                />
              )}
              {routeState.route === 'start' && (
                <StartLearningView
                  activeTrack={progress.learnerTrack}
                  onSelectTrack={handleSelectTrack}
                  onNavigate={handleNavigate}
                />
              )}
              {routeState.route === 'roadmap' && (
                <RoadmapView
                  manifest={manifest}
                  progress={progress}
                  onNavigate={handleNavigate}
                />
              )}
              {(routeState.route === 'courses' || routeState.route === 'learn') && (
                <LearnView
                  manifest={manifest}
                  activeDocId={routeState.param}
                  progress={progress}
                  isDark={isDark}
                  onNavigate={handleNavigate}
                  onToggleComplete={handleToggleComplete}
                  onMarkVisited={handleMarkVisited}
                  onToggleBookmark={handleToggleDocBookmark}
                  onSaveNote={handleSaveNote}
                />
              )}
              {routeState.route === 'technologies' && (
                <TechnologiesView manifest={manifest} onNavigate={handleNavigate} />
              )}
              {(routeState.route === 'interview' || routeState.route === 'practice') && (
                <PracticeView
                  initialQuestionId={routeState.param}
                  progress={progress}
                  onToggleBookmark={handleToggleQuestionBookmark}
                  onSaveScore={handleSaveQuestionScore}
                  onQuizAnswer={handleQuizAnswer}
                  onNavigate={handleNavigate}
                />
              )}
              {routeState.route === 'troubleshooting' && (
                <LearnView
                  manifest={manifest}
                  activeDocId={routeState.param ?? troubleshootingDocId}
                  progress={progress}
                  isDark={isDark}
                  onNavigate={handleNavigate}
                  onToggleComplete={handleToggleComplete}
                  onMarkVisited={handleMarkVisited}
                  onToggleBookmark={handleToggleDocBookmark}
                  onSaveNote={handleSaveNote}
                />
              )}
              {routeState.route === 'policy' && (
                <LearnView
                  manifest={manifest}
                  activeDocId={routeState.param ?? policyDocId}
                  progress={progress}
                  isDark={isDark}
                  onNavigate={handleNavigate}
                  onToggleComplete={handleToggleComplete}
                  onMarkVisited={handleMarkVisited}
                  onToggleBookmark={handleToggleDocBookmark}
                  onSaveNote={handleSaveNote}
                />
              )}
              {routeState.route === 'scenarios' && (
                <LearnView
                  manifest={manifest}
                  activeDocId={routeState.param ?? scenariosDocId}
                  progress={progress}
                  isDark={isDark}
                  onNavigate={handleNavigate}
                  onToggleComplete={handleToggleComplete}
                  onMarkVisited={handleMarkVisited}
                  onToggleBookmark={handleToggleDocBookmark}
                  onSaveNote={handleSaveNote}
                />
              )}
              {routeState.route === 'labs' && (
                <LabsView
                  manifest={manifest}
                  progress={progress}
                  onNavigate={handleNavigate}
                  onUpdateLabStatus={handleUpdateLabStatus}
                />
              )}
              {routeState.route === 'system-design' && (
                <LearnView
                  manifest={manifest}
                  activeDocId={routeState.param ?? systemDesignDocId}
                  progress={progress}
                  isDark={isDark}
                  onNavigate={handleNavigate}
                  onToggleComplete={handleToggleComplete}
                  onMarkVisited={handleMarkVisited}
                  onToggleBookmark={handleToggleDocBookmark}
                  onSaveNote={handleSaveNote}
                />
              )}
              {routeState.route === 'projects' && (
                <ProjectsView manifest={manifest} onNavigate={handleNavigate} />
              )}
              {routeState.route === 'resources' && (
                <ResourcesView onNavigate={handleNavigate} />
              )}
              {(routeState.route === 'progress' || routeState.route === 'revision') && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="glass-panel inline-flex rounded-xl p-1">
                      <button
                        type="button"
                        onClick={() => setProgressTab('overview')}
                        className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          progressTab === 'overview'
                            ? 'bg-teal-500/20 text-teal-800 dark:text-teal-200 ring-1 ring-teal-500/35'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Overview
                      </button>
                      <button
                        type="button"
                        onClick={() => setProgressTab('revision')}
                        className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          progressTab === 'revision'
                            ? 'bg-teal-500/20 text-teal-800 dark:text-teal-200 ring-1 ring-teal-500/35'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        Revision &amp; Bookmarks
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigate('settings')}
                      className="glass-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium"
                    >
                      <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                      Backup, Reset &amp; Preferences
                    </button>
                  </div>
                  {progressTab === 'overview' ? (
                    <ProgressView manifest={manifest} progress={progress} />
                  ) : (
                    <RevisionView manifest={manifest} progress={progress} onNavigate={handleNavigate} />
                  )}
                </div>
              )}
              {routeState.route === 'resume' && <ResumePortalView />}
              {routeState.route === 'settings' && (
                <SettingsView
                  progress={progress}
                  onUpdateTheme={(theme) => setProgress((prev) => ({ ...prev, theme }))}
                  onUpdateDailyGoal={(dailyGoalMinutes) =>
                    setProgress((prev) => ({ ...prev, dailyGoalMinutes }))
                  }
                  onImportProgress={(next) => setProgress(next)}
                  onResetProgress={() => {
                    localProgressAdapter.clear();
                    setProgress({ ...EMPTY_PROGRESS, theme: progress.theme });
                  }}
                />
              )}
            </>
          )}
        </main>
      </div>

      <GlobalSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        searchIndex={searchIndex}
        onNavigate={handleNavigate}
      />

      <OfflineIndicator />
    </div>
  );
}
