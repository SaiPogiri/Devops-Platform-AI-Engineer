import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Clock, RotateCcw, Shuffle } from 'lucide-react';
import {
  SENIORITY_BANDS,
  SIMULATOR_QUESTIONS,
  SIMULATOR_TOPICS,
  type QuestionTopic,
  type SeniorityBand,
} from '../data/interviewQuestions';

interface SelfScore {
  correctness: number;
  depth: number;
  troubleshooting: number;
  communication: number;
  seniority: number;
}

interface SimulatorState {
  bookmarks: string[];
  scores: Record<string, SelfScore>;
}

const STORAGE_KEY = 'sai-prep-simulator-v1';

const RUBRIC_FIELDS: { key: keyof SelfScore; label: string }[] = [
  { key: 'correctness', label: 'Technical correctness' },
  { key: 'depth', label: 'Depth' },
  { key: 'troubleshooting', label: 'Troubleshooting' },
  { key: 'communication', label: 'Communication' },
  { key: 'seniority', label: 'Seniority framing' },
];

const DEFAULT_SCORE: SelfScore = {
  correctness: 3,
  depth: 3,
  troubleshooting: 3,
  communication: 3,
  seniority: 3,
};

function loadState(): SimulatorState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { bookmarks: [], scores: {} };
    const parsed = JSON.parse(raw) as Partial<SimulatorState>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      scores: parsed.scores && typeof parsed.scores === 'object' ? parsed.scores : {},
    };
  } catch {
    return { bookmarks: [], scores: {} };
  }
}

export function InterviewSimulator() {
  const [simState, setSimState] = useState<SimulatorState>(() => loadState());
  const [topicFilter, setTopicFilter] = useState<'All' | QuestionTopic>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | SeniorityBand>('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeId, setActiveId] = useState<string>(SIMULATOR_QUESTIONS[0].id);
  const [revealed, setRevealed] = useState(false);
  const [draftAnswer, setDraftAnswer] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(simState));
    } catch {
      // Ignore storage quota errors in restricted iframe contexts.
    }
  }, [simState]);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const handle = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning, secondsLeft]);

  const filteredQuestions = useMemo(() => {
    return SIMULATOR_QUESTIONS.filter((q) => {
      if (topicFilter !== 'All' && q.topic !== topicFilter) return false;
      if (levelFilter !== 'All' && q.level !== levelFilter) return false;
      if (onlyBookmarked && !simState.bookmarks.includes(q.id)) return false;
      return true;
    });
  }, [topicFilter, levelFilter, onlyBookmarked, simState.bookmarks]);

  const activeQuestion =
    filteredQuestions.find((q) => q.id === activeId) ?? filteredQuestions[0] ?? null;

  const stats = useMemo(() => {
    const scoredIds = Object.keys(simState.scores);
    const avgByTopic: Record<string, { sum: number; count: number }> = {};
    for (const id of scoredIds) {
      const q = SIMULATOR_QUESTIONS.find((item) => item.id === id);
      const s = simState.scores[id];
      if (!q || !s) continue;
      const avg = (s.correctness + s.depth + s.troubleshooting + s.communication + s.seniority) / 5;
      if (!avgByTopic[q.topic]) avgByTopic[q.topic] = { sum: 0, count: 0 };
      avgByTopic[q.topic].sum += avg;
      avgByTopic[q.topic].count += 1;
    }
    const weakTopics = Object.entries(avgByTopic)
      .map(([topic, { sum, count }]) => ({ topic, avg: sum / count }))
      .sort((a, b) => a.avg - b.avg)
      .slice(0, 3);
    return {
      practicedCount: scoredIds.length,
      totalCount: SIMULATOR_QUESTIONS.length,
      bookmarkCount: simState.bookmarks.length,
      weakTopics,
    };
  }, [simState]);

  const toggleBookmark = (id: string) => {
    setSimState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(id)
        ? prev.bookmarks.filter((item) => item !== id)
        : [...prev.bookmarks, id],
    }));
  };

  const selectQuestion = (id: string) => {
    setActiveId(id);
    setRevealed(false);
    setDraftAnswer('');
    setTimerRunning(false);
    setSecondsLeft(180);
  };

  const pickRandom = () => {
    if (filteredQuestions.length === 0) return;
    const pool = filteredQuestions.filter((q) => q.id !== activeQuestion?.id);
    const candidates = pool.length > 0 ? pool : filteredQuestions;
    const next = candidates[Math.floor(Math.random() * candidates.length)];
    selectQuestion(next.id);
  };

  const updateScore = (id: string, key: keyof SelfScore, value: number) => {
    setSimState((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [id]: { ...(prev.scores[id] ?? DEFAULT_SCORE), [key]: value },
      },
    }));
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const activeScore = activeQuestion ? simState.scores[activeQuestion.id] ?? null : null;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 border-y border-[#E2E8F0] py-5 sm:grid-cols-3">
        <div>
          <p className="font-mono text-2xl font-medium text-[#0F172A] tabular-nums">
            {stats.practicedCount} / {stats.totalCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Questions self-evaluated</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-medium text-[#0F172A] tabular-nums">
            {stats.bookmarkCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Bookmarked for revision</p>
        </div>
        <div>
          <p className="text-sm font-medium text-[#0F172A]">
            {stats.weakTopics.length > 0
              ? stats.weakTopics.map((w) => `${w.topic} (${w.avg.toFixed(1)}/5)`).join(' · ')
              : 'Evaluate answers to surface weak topics'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Lowest-scoring topics</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-[#475569]">
            Topic
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as 'All' | QuestionTopic)}
              className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A]"
            >
              {SIMULATOR_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-[#475569]">
            Level
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'All' | SeniorityBand)}
              className="rounded-md border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm text-[#0F172A]"
            >
              {SENIORITY_BANDS.map((band) => (
                <option key={band} value={band}>
                  {band}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setOnlyBookmarked((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              onlyBookmarked
                ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            Saved Only
          </button>
        </div>

        <button
          type="button"
          onClick={pickRandom}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-md border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F1F4F8]"
        >
          <Shuffle className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
          Random Question
        </button>
      </div>

      {!activeQuestion ? (
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-10 text-center">
          <p className="text-sm text-[#475569]">
            No questions match the current filter. Clear the filter or bookmark questions to practice.
          </p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-medium text-[#64748B] mb-3">
              {filteredQuestions.length} matching prompts
            </p>
            <div className="divide-y divide-[#E2E8F0] rounded-xl border border-[#E2E8F0] bg-white">
              {filteredQuestions.map((item) => {
                const isSelected = item.id === activeQuestion.id;
                const isSaved = simState.bookmarks.includes(item.id);
                const scored = Boolean(simState.scores[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectQuestion(item.id)}
                    className={`w-full px-4 py-3.5 text-left transition-colors ${
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8F9FB]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                      <span className="truncate">
                        {item.topic} · {item.level}
                      </span>
                      <span className="font-mono shrink-0">
                        {scored ? 'Rated' : isSaved ? 'Saved' : `L${item.difficulty}`}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 line-clamp-2 text-sm leading-snug ${
                        isSelected ? 'font-semibold text-[#0F172A]' : 'font-medium text-[#334155]'
                      }`}
                    >
                      {item.question}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-6 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <p className="text-xs text-[#64748B]">
                <span>{activeQuestion.topic}</span>
                <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">·</span>
                <span>{activeQuestion.level}</span>
                <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">·</span>
                <span className="font-mono">Level {activeQuestion.difficulty}/6</span>
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTimerRunning((prev) => !prev)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#E2E8F0] px-3 py-1 text-xs font-mono text-[#0F172A] tabular-nums hover:bg-[#F1F4F8]"
                >
                  <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
                  {formatTimer(secondsLeft)} {timerRunning ? 'Pause' : 'Start'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(180);
                  }}
                  aria-label="Reset 3-minute timer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] text-[#475569] hover:bg-[#F1F4F8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeQuestion.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium transition-colors ${
                    simState.bookmarks.includes(activeQuestion.id)
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  {simState.bookmarks.includes(activeQuestion.id) ? 'Saved' : 'Save'}
                </button>
              </div>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-semibold leading-snug text-[#0F172A]">
              {activeQuestion.question}
            </h3>

            <div>
              <label
                htmlFor="simulator-answer-box"
                className="block text-xs font-medium text-[#64748B] mb-2"
              >
                Your spoken outline or notes (practice before revealing the reference answer)
              </label>
              <textarea
                id="simulator-answer-box"
                rows={4}
                value={draftAnswer}
                onChange={(e) => setDraftAnswer(e.target.value)}
                placeholder="Outline blast radius, mechanism, commands/metrics, trade-offs, and your Wipro or prototype connection..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8F9FB] px-4 py-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
            >
              {revealed ? 'Hide Reference Answer' : 'Reveal Reference Answer & Rubric'}
            </button>

            {revealed && (
              <div className="space-y-6 border-t border-[#E2E8F0] pt-6">
                <div>
                  <h4 className="text-xs font-medium text-[#1D4ED8]">Short Answer (First 15–30s)</h4>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#0F172A]">
                    {activeQuestion.shortAnswer}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-[#64748B]">Detailed Technical Explanation</h4>
                  <p className="mt-1.5 text-sm leading-[1.7] text-[#334155]">
                    {activeQuestion.detailedAnswer}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-[#64748B]">Your Resume / Project Connection</h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                    {activeQuestion.projectConnection}
                  </p>
                </div>

                {activeQuestion.commandsOrConfig && (
                  <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#0F172A]">
                    <div className="border-b border-white/10 px-4 py-2 font-mono text-[11px] text-[#94A3B8]">
                      Diagnostic commands
                    </div>
                    <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#E2E8F0]">
                      <code>{activeQuestion.commandsOrConfig}</code>
                    </pre>
                  </div>
                )}

                <div className="grid gap-6 border-y border-[#E2E8F0] py-5 sm:grid-cols-2">
                  <div>
                    <h4 className="text-xs font-medium text-[#64748B]">Likely Follow-Up Questions</h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#334155]">
                      {activeQuestion.followUps.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-medium text-[#64748B]">Common Mistakes</h4>
                    <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[#334155]">
                      {activeQuestion.commonMistakes.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-medium text-[#64748B]">What the Interviewer Is Testing</h4>
                  <p className="mt-1 text-sm text-[#334155]">{activeQuestion.whatInterviewerTests}</p>
                </div>

                <div className="rounded-lg border border-[#E2E8F0] bg-[#F8F9FB] p-5">
                  <h4 className="font-display text-base font-semibold text-[#0F172A]">
                    Self-Evaluation Rubric (1 = Gap · 5 = Strong Senior Signal)
                  </h4>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Honest manual scoring — answers are never graded by keyword matching.
                  </p>
                  <div className="mt-4 space-y-3">
                    {RUBRIC_FIELDS.map(({ key, label }) => {
                      const val = activeScore?.[key] ?? 3;
                      return (
                        <div key={key} className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-sm text-[#334155]">{label}</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => updateScore(activeQuestion.id, key, n)}
                                className={`h-8 w-8 rounded text-xs font-mono transition-colors ${
                                  val === n
                                    ? 'bg-[#1D4ED8] text-white'
                                    : 'border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#1D4ED8]'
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
    </div>
  );
}
