import { useEffect, useMemo, useState } from 'react';
import { Clock, Play, RotateCcw, Trophy } from 'lucide-react';
import { SIMULATOR_QUESTIONS, type SimulatorQuestion } from '../../data/interviewQuestions';

const STORAGE_KEY = 'devops-prep-mock-sessions-v1';

interface MockRoundPreset {
  id: string;
  label: string;
  minutes: number;
  count: number;
  match: (q: SimulatorQuestion) => boolean;
}

const ROUND_PRESETS: MockRoundPreset[] = [
  {
    id: 'k8s-trbl',
    label: 'K8s & Troubleshooting',
    minutes: 25,
    count: 5,
    match: (q) => ['AKS & Kubernetes', 'SRE & Observability'].includes(q.topic),
  },
  {
    id: 'migrations',
    label: 'Migrations & Messaging',
    minutes: 25,
    count: 5,
    match: (q) => q.topic === 'Migrations & Messaging' || q.id === 'cicd-02',
  },
  {
    id: 'sec-policy',
    label: 'DevSecOps, IAM & Policy',
    minutes: 20,
    count: 4,
    match: (q) => ['DevSecOps & IAM', 'Policy & Governance'].includes(q.topic),
  },
  {
    id: 'cloud-tf',
    label: 'Azure, Terraform & FinOps',
    minutes: 25,
    count: 5,
    match: (q) => ['Azure & DR', 'Terraform & IaC', 'CI/CD & GitOps'].includes(q.topic),
  },
  {
    id: 'ai-2026',
    label: 'AI Platform & 2026 Tech',
    minutes: 25,
    count: 5,
    match: (q) =>
      q.topic === 'AI Platform & APIM' ||
      ['k8s-2026-01', 'k8s-2026-02', 'k8s-2026-03', 'plat-01'].includes(q.id),
  },
  {
    id: 'full-senior',
    label: 'Full Senior Loop (Mixed)',
    minutes: 40,
    count: 8,
    match: (q) => q.difficulty >= 3,
  },
];

interface SavedSession {
  id: string;
  roundLabel: string;
  completedAt: string;
  answeredCount: number;
  avgScore: number;
  durationSec: number;
}

function loadSessions(): SavedSession[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function MockInterviewPanel() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(ROUND_PRESETS[0].id);
  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [deck, setDeck] = useState<SimulatorQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [history, setHistory] = useState<SavedSession[]>(() => loadSessions());

  const preset = useMemo(
    () => ROUND_PRESETS.find((p) => p.id === selectedPresetId) ?? ROUND_PRESETS[0],
    [selectedPresetId]
  );

  useEffect(() => {
    if (phase !== 'running' || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, secondsLeft]);

  const startRound = () => {
    const pool = SIMULATOR_QUESTIONS.filter(preset.match);
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, preset.count);
    const dur = preset.minutes * 60;
    setDeck(shuffled);
    setIndex(0);
    setDraft('');
    setRevealed(false);
    setScores({});
    setTotalSeconds(dur);
    setSecondsLeft(dur);
    setPhase('running');
  };

  const finishRound = () => {
    const vals = Object.values(scores);
    const avg = vals.length > 0 ? Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)) : 0;
    const entry: SavedSession = {
      id: `${Date.now()}`,
      roundLabel: preset.label,
      completedAt: new Date().toISOString(),
      answeredCount: vals.length,
      avgScore: avg,
      durationSec: Math.max(0, totalSeconds - secondsLeft),
    };
    const next = [entry, ...history].slice(0, 12);
    setHistory(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
    setPhase('summary');
  };

  const current = deck[index];
  const timerStr = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <div className="rounded-xl glass-panel p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Timed Mock Interview Mode
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Simulate a real timed round without peeking. Answer verbally or sketch bullet points, reveal the rubric, and score yourself honestly (1–5).
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ROUND_PRESETS.map((r) => {
              const countAvail = SIMULATOR_QUESTIONS.filter(r.match).length;
              const active = r.id === selectedPresetId;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedPresetId(r.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-teal-500 bg-teal-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 hover:border-teal-500/40'
                  }`}
                >
                  <p className="font-medium text-sm">{r.label}</p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {r.minutes} min · {Math.min(r.count, countAvail)} questions
                  </p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={startRound}
            className="mt-5 inline-flex items-center gap-2 rounded-lg glass-btn-primary px-5 py-2.5 text-sm font-medium"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Start {preset.label} Round
          </button>
        </div>

        {history.length > 0 && (
          <div className="rounded-xl glass-panel p-5 sm:p-6">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Recent Local Mock Sessions
            </h3>
            <div className="mt-3 divide-y divide-slate-900/10 dark:divide-white/[0.08]">
              {history.slice(0, 5).map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{s.roundLabel}</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {s.answeredCount} scored · Avg {s.avgScore}/5 · {Math.round(s.durationSec / 60)}m ·{' '}
                    {s.completedAt.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'summary') {
    const vals = Object.values(scores);
    const avg = vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : '0.0';
    return (
      <div className="rounded-xl glass-panel p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-3">
          <Trophy className="h-6 w-6 text-teal-500" aria-hidden="true" />
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Round Complete — {preset.label}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Scored {vals.length} / {deck.length} questions · Average self-rating:{' '}
              <span className="font-mono font-semibold text-teal-600 dark:text-teal-400">{avg} / 5</span>
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-900/10 dark:divide-white/[0.08] border-y border-slate-900/10 dark:border-white/[0.08]">
          {deck.map((q) => (
            <div key={q.id} className="flex items-center justify-between gap-4 py-3 text-xs">
              <span className="text-slate-700 dark:text-slate-300 line-clamp-1">{q.question}</span>
              <span className="shrink-0 font-mono text-slate-900 dark:text-white tabular-nums">
                {scores[q.id] ? `${scores[q.id]}/5` : 'Skipped'}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startRound}
            className="inline-flex items-center gap-1.5 rounded-lg glass-btn-primary px-4 py-2 text-sm font-medium"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry Round
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Choose Another Track
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl glass-panel p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/10 dark:border-white/[0.08] pb-4">
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {preset.label} · Question {index + 1} of {deck.length}
        </p>
        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs tabular-nums ${
              secondsLeft < 180
                ? 'border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
            }`}
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {timerStr}
          </span>
          <button
            type="button"
            onClick={finishRound}
            className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Finish Early
          </button>
        </div>
      </div>

      {current && (
        <>
          <p className="text-[11px] font-medium text-teal-600 dark:text-teal-400">
            {current.topic} · {current.level}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-semibold leading-snug text-slate-900 dark:text-white">
            {current.question}
          </h2>

          <textarea
            rows={4}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Bullet your spoken answer out loud first, then reveal…"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />

          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            className="rounded-lg glass-btn-primary px-4 py-2 text-sm font-medium"
          >
            {revealed ? 'Hide Model Answer' : 'Reveal Answer & Score'}
          </button>

          {revealed && (
            <div className="space-y-4 border-t border-slate-900/10 dark:border-white/[0.08] pt-4">
              <div>
                <h3 className="text-xs font-semibold text-teal-600 dark:text-teal-400">Short Answer</h3>
                <p className="mt-1 text-sm text-slate-900 dark:text-white">{current.shortAnswer}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Detailed Explanation</h3>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{current.detailedAnswer}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Self-score this answer:
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setScores((prev) => ({ ...prev, [current.id]: n }))}
                      className={`h-8 w-8 rounded font-mono text-xs ${
                        scores[current.id] === n
                          ? 'glass-btn-primary'
                          : 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-slate-900/10 dark:border-white/[0.08] pt-4">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => {
                setIndex((i) => Math.max(0, i - 1));
                setRevealed(false);
                setDraft('');
              }}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40"
            >
              Previous
            </button>
            {index + 1 < deck.length ? (
              <button
                type="button"
                onClick={() => {
                  setIndex((i) => i + 1);
                  setRevealed(false);
                  setDraft('');
                }}
                className="rounded-lg glass-btn-primary px-4 py-2 text-xs font-medium"
              >
                Next Question
              </button>
            ) : (
              <button
                type="button"
                onClick={finishRound}
                className="rounded-lg glass-btn-primary px-4 py-2 text-xs font-medium"
              >
                Finish &amp; View Scorecard
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
