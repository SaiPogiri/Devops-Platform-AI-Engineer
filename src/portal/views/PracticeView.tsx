import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Clock, RotateCcw, Shuffle } from 'lucide-react';
import {
  SENIORITY_BANDS,
  SIMULATOR_QUESTIONS,
  SIMULATOR_TOPICS,
  type QuestionTopic,
  type SeniorityBand,
} from '../../data/interviewQuestions';
import { QuizPanel } from '../components/QuizPanel';
import { MockInterviewPanel } from '../components/MockInterviewPanel';
import { SpotTheBugPanel } from '../components/SpotTheBugPanel';
import { ResumePrepWorksheet } from '../components/ResumePrepWorksheet';
import type { PortalRoute, QuestionEvaluation, UserProgress } from '../types';

interface PracticeViewProps {
  initialQuestionId?: string;
  progress: UserProgress;
  onToggleBookmark: (questionId: string) => void;
  onSaveScore: (questionId: string, evaluation: QuestionEvaluation) => void;
  onQuizAnswer: (quizId: string, selectedIndex: number, correct: boolean) => void;
  onNavigate: (route: PortalRoute, param?: string) => void;
}

const RUBRIC_KEYS: { key: keyof Omit<QuestionEvaluation, 'updatedAt'>; label: string }[] = [
  { key: 'correctness', label: 'Technical correctness' },
  { key: 'depth', label: 'Depth' },
  { key: 'troubleshooting', label: 'Troubleshooting' },
  { key: 'communication', label: 'Communication' },
  { key: 'seniority', label: 'Seniority framing' },
];

export function PracticeView({
  initialQuestionId,
  progress,
  onToggleBookmark,
  onSaveScore,
  onQuizAnswer,
  onNavigate,
}: PracticeViewProps) {
  const [practiceTab, setPracticeTab] = useState<'simulator' | 'mock' | 'bugs' | 'quizzes' | 'worksheet'>('simulator');
  const [topicFilter, setTopicFilter] = useState<'All' | QuestionTopic>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | SeniorityBand>('All');
  const [modePreset, setModePreset] = useState<'all' | 'scenario' | 'architecture' | 'troubleshooting' | 'global'>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [activeId, setActiveId] = useState<string>(initialQuestionId ?? SIMULATOR_QUESTIONS[0].id);
  const [revealed, setRevealed] = useState(false);
  const [draft, setDraft] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (initialQuestionId) {
      setActiveId(initialQuestionId);
      setRevealed(false);
    }
  }, [initialQuestionId]);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [running, secondsLeft]);

  const filtered = useMemo(() => {
    return SIMULATOR_QUESTIONS.filter((q) => {
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (levelFilter !== 'All' && q.level !== levelFilter) return false;
      if (savedOnly && !progress.bookmarkedQuestionIds.includes(q.id)) return false;
      if (modePreset === 'scenario' && q.difficulty < 4) return false;
      if (modePreset === 'architecture' && !['Architect', 'Lead'].includes(q.level)) return false;
      if (modePreset === 'troubleshooting' && !['AKS & Kubernetes', 'SRE & Observability', 'Migrations & Messaging'].includes(q.topic)) return false;
      if (modePreset === 'global' && q.difficulty < 3) return false;
      return true;
    });
  }, [topicFilter, levelFilter, savedOnly, modePreset, progress.bookmarkedQuestionIds]);

  const active = filtered.find((q) => q.id === activeId) ?? filtered[0] ?? null;
  const activeScore = active ? progress.questionScores[active.id] : undefined;

  const selectQuestion = (id: string) => {
    setActiveId(id);
    setRevealed(false);
    setDraft('');
    setRunning(false);
    setSecondsLeft(180);
  };

  const pickRandom = () => {
    if (filtered.length === 0) return;
    const others = filtered.filter((q) => q.id !== active?.id);
    const pool = others.length > 0 ? others : filtered;
    selectQuestion(pool[Math.floor(Math.random() * pool.length)].id);
  };

  const updateDimension = (
    questionId: string,
    key: keyof Omit<QuestionEvaluation, 'updatedAt'>,
    value: number
  ) => {
    const existing = progress.questionScores[questionId] ?? {
      correctness: 3,
      depth: 3,
      troubleshooting: 3,
      communication: 3,
      seniority: 3,
      updatedAt: new Date().toISOString(),
    };
    onSaveScore(questionId, {
      ...existing,
      [key]: value,
      updatedAt: new Date().toISOString(),
    });
  };

  const timerText = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-900/10 dark:border-white/[0.08] pb-6">
        <div>
          <p className="text-xs font-medium text-teal-600 dark:text-teal-400">
            Interview Preparation Academy
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Scenario practice, quizzes &amp; mock rounds
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Attempt every question before revealing explanations — honest scoring persisted locally.
          </p>
        </div>

        <div className="flex flex-wrap rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 gap-0.5">
          {(
            [
              ['simulator', 'Scenarios'],
              ['mock', 'Mock Round'],
              ['bugs', 'Spot the Bug'],
              ['quizzes', 'Quizzes'],
              ['worksheet', 'My Fact Sheet'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPracticeTab(id)}
              className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                practiceTab === id
                  ? 'bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {practiceTab === 'quizzes' ? (
        <QuizPanel
          quizScores={progress.quizScores}
          onAnswer={onQuizAnswer}
          onNavigate={onNavigate}
        />
      ) : practiceTab === 'mock' ? (
        <MockInterviewPanel />
      ) : practiceTab === 'bugs' ? (
        <SpotTheBugPanel />
      ) : practiceTab === 'worksheet' ? (
        <ResumePrepWorksheet />
      ) : (
        <>
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', 'All rounds'],
            ['troubleshooting', 'Troubleshooting'],
            ['scenario', 'Senior scenarios'],
            ['architecture', 'Architecture & Lead'],
            ['global', 'Global loop'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setModePreset(id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              modePreset === id
                ? 'glass-btn-primary'
                : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-teal-500/40'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value as 'All' | QuestionTopic)}
            aria-label="Filter by topic"
            className="min-h-[38px] max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
          >
            {SIMULATOR_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as 'All' | SeniorityBand)}
            aria-label="Filter by seniority"
            className="min-h-[38px] max-w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200"
          >
            {SENIORITY_BANDS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              savedOnly
                ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            Bookmarked
          </button>
        </div>

        <button
          type="button"
          onClick={pickRandom}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
        >
          <Shuffle className="h-3.5 w-3.5 text-teal-500" aria-hidden="true" />
          Random question
        </button>
      </div>

      {!active ? (
        <div className="rounded-xl glass-panel p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No questions match the selected filters.
        </div>
      ) : (
        <div className="grid min-w-0 gap-5 sm:gap-6 lg:grid-cols-12">
          <div className="min-w-0 divide-y divide-slate-900/10 dark:divide-white/[0.08] rounded-xl glass-panel lg:col-span-4 lg:self-start">
            {filtered.map((q) => {
              const selected = q.id === active.id;
              const rated = Boolean(progress.questionScores[q.id]);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQuestion(q.id)}
                  className={`w-full px-4 py-3.5 text-left transition-colors ${
                    selected
                      ? 'bg-teal-500/10 text-slate-900 dark:text-white'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {q.topic} · {q.level} · {rated ? 'Evaluated' : `L${q.difficulty}`}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{q.question}</p>
                </button>
              );
            })}
          </div>

          <div className="min-w-0 space-y-5 sm:space-y-6 rounded-xl glass-panel p-4 sm:p-6 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/[0.08] pb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {active.topic} · {active.level} · Level {active.difficulty}/6
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRunning((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-mono text-xs text-slate-800 dark:text-slate-200 tabular-nums"
                >
                  <Clock className="h-3.5 w-3.5 text-teal-500" aria-hidden="true" />
                  {timerText} {running ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(180);
                  }}
                  aria-label="Reset timer"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleBookmark(active.id)}
                  className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                    progress.bookmarkedQuestionIds.includes(active.id)
                      ? 'border-teal-500 bg-teal-500/15 text-teal-600 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  {progress.bookmarkedQuestionIds.includes(active.id) ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <h2 className="font-display text-xl font-semibold leading-snug text-slate-900 dark:text-white">
              {active.question}
            </h2>

            <textarea
              rows={4}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Sketch your spoken answer before revealing the rubric…"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />

            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              className="rounded-lg glass-btn-primary px-5 py-2.5 text-sm font-medium  transition-colors"
            >
              {revealed ? 'Hide Answer' : 'Reveal Answer & Self-Rubric'}
            </button>

            {revealed && (
              <div className="space-y-5 border-t border-slate-900/10 dark:border-white/[0.08] pt-5">
                <div>
                  <h3 className="text-xs font-semibold text-teal-600 dark:text-teal-400">
                    Short Answer (15–30s)
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-900 dark:text-white">
                    {active.shortAnswer}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Detailed Explanation
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {active.detailedAnswer}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Resume / Project Connection
                  </h3>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                    {active.projectConnection}
                  </p>
                </div>

                {active.commandsOrConfig && (
                  <pre className="overflow-x-auto rounded-lg bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-slate-200">
                    <code>{active.commandsOrConfig}</code>
                  </pre>
                )}

                <div className="grid gap-4 border-y border-slate-200 dark:border-slate-800 py-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Follow-up questions
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {active.followUps.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Common mistakes
                    </h3>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      {active.commonMistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    Self-assessment (1 = Gap · 5 = Strong Senior Signal)
                  </p>
                  <div className="mt-3 space-y-2.5">
                    {RUBRIC_KEYS.map(({ key, label }) => {
                      const val = activeScore?.[key] ?? 3;
                      return (
                        <div key={key} className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs text-slate-700 dark:text-slate-300">{label}</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => updateDimension(active.id, key, n)}
                                className={`h-9 w-9 sm:h-8 sm:w-8 rounded font-mono text-xs transition-colors ${
                                  val === n
                                    ? 'glass-btn-primary'
                                    : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                                }`}
                              >
                                {n}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}
