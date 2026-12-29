import type { UserProgress } from './types';

const STORAGE_KEY = 'devops-prep-portal-progress-v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const EMPTY_PROGRESS: UserProgress = {
  version: 1,
  theme: 'dark',
  learnerTrack: 'beginner',
  completedDocIds: [],
  inProgressDocIds: [],
  bookmarkedDocIds: [],
  bookmarkedQuestionIds: [],
  recentDocIds: [],
  questionScores: {},
  quizScores: {},
  labStatuses: {},
  personalNotes: {},
  dailyGoalMinutes: 60,
  studyDates: [],
  lastActiveDocId: null,
};

/**
 * Abstracted storage adapter so future cloud sync (e.g., auth + remote DB)
 * can replace or wrap LocalStorageAdapter without rewriting UI components.
 */
export interface ProgressStorageAdapter {
  load(): UserProgress;
  save(progress: UserProgress): void;
  clear(): void;
}

export function sanitizeProgress(input: unknown): UserProgress {
  if (!input || typeof input !== 'object') return { ...EMPTY_PROGRESS };
  const raw = input as Partial<UserProgress>;
  const strArr = (v: unknown) =>
    Array.isArray(v) ? Array.from(new Set(v.filter((x): x is string => typeof x === 'string'))) : [];

  const validTrack =
    raw.learnerTrack === 'switcher' || raw.learnerTrack === 'experienced'
      ? raw.learnerTrack
      : 'beginner';

  return {
    version: 1,
    theme: raw.theme === 'light' ? 'light' : 'dark',
    learnerTrack: validTrack,
    completedDocIds: strArr(raw.completedDocIds),
    inProgressDocIds: strArr(raw.inProgressDocIds),
    bookmarkedDocIds: strArr(raw.bookmarkedDocIds),
    bookmarkedQuestionIds: strArr(raw.bookmarkedQuestionIds),
    recentDocIds: strArr(raw.recentDocIds).slice(0, 12),
    questionScores:
      raw.questionScores && typeof raw.questionScores === 'object' ? raw.questionScores : {},
    quizScores: raw.quizScores && typeof raw.quizScores === 'object' ? raw.quizScores : {},
    labStatuses: raw.labStatuses && typeof raw.labStatuses === 'object' ? raw.labStatuses : {},
    personalNotes:
      raw.personalNotes && typeof raw.personalNotes === 'object' ? raw.personalNotes : {},
    dailyGoalMinutes:
      typeof raw.dailyGoalMinutes === 'number' && raw.dailyGoalMinutes >= 15 && raw.dailyGoalMinutes <= 480
        ? Math.round(raw.dailyGoalMinutes)
        : 60,
    studyDates: strArr(raw.studyDates).sort(),
    lastActiveDocId: typeof raw.lastActiveDocId === 'string' ? raw.lastActiveDocId : null,
  };
}

export const localProgressAdapter: ProgressStorageAdapter = {
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...EMPTY_PROGRESS };
      return sanitizeProgress(JSON.parse(raw));
    } catch {
      return { ...EMPTY_PROGRESS };
    }
  },
  save(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota errors in restricted preview iframes.
    }
  },
  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  },
};

export function recordActivityDate(dates: string[]): string[] {
  const today = getTodayKey();
  return dates.includes(today) ? dates : [...dates, today].sort();
}

export function computeStreak(studyDates: string[]): number {
  if (studyDates.length === 0) return 0;
  const set = new Set(studyDates);
  const cursor = new Date();
  let streak = 0;

  // Allow today or yesterday as start of active streak.
  const todayKey = getTodayKey();
  if (!set.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (!set.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function exportProgressJson(progress: UserProgress): void {
  const payload = JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      app: 'devops-prep-portal',
      progress,
    },
    null,
    2
  );
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `devops-prep-progress-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedProgress(text: string): UserProgress {
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Backup file must be a JSON object.');
  }
  const envelope = parsed as Record<string, unknown>;
  const candidate =
    'progress' in envelope && envelope.progress && typeof envelope.progress === 'object'
      ? (envelope.progress as Record<string, unknown>)
      : envelope;
  const recognizedKeys = [
    'completedDocIds',
    'inProgressDocIds',
    'bookmarkedDocIds',
    'bookmarkedQuestionIds',
    'questionScores',
    'quizScores',
    'labStatuses',
    'personalNotes',
    'studyDates',
  ];
  const hasRecognized = recognizedKeys.some((key) => key in candidate);
  if (!hasRecognized) {
    throw new Error('File does not contain valid Cloud & DevOps University progress fields.');
  }
  return sanitizeProgress(candidate);
}
