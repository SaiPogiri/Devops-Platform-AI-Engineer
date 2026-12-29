export type DocType =
  | 'note'
  | 'lab'
  | 'cheat-sheet'
  | 'glossary'
  | 'project'
  | 'troubleshooting'
  | 'system-design'
  | 'governance';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Senior' | 'Architect';

export interface DocHeading {
  level: number;
  text: string;
  id: string;
}

export interface DocEntry {
  id: string;
  title: string;
  path: string;
  file: string;
  moduleId: string;
  moduleName: string;
  category: string;
  docType: DocType;
  difficulty: Difficulty;
  wordCount: number;
  estMinutes: number;
  headings: DocHeading[];
  urls: string[];
  needsVerification: boolean;
  hasCostWarning: boolean;
  isLocalFree: boolean;
  summary: string;
}

export interface ModuleEntry {
  id: string;
  name: string;
  category: string;
  difficulty: Difficulty;
  description: string;
  docCount: number;
  estMinutes: number;
  status: 'available' | 'planned';
  docIds: string[];
}

export interface ContentManifest {
  generatedAt: string;
  totalDocs: number;
  availableModules: number;
  totalModules: number;
  modules: ModuleEntry[];
  docs: DocEntry[];
}

export interface SearchEntry {
  id: string;
  kind: DocType;
  title: string;
  moduleId: string;
  moduleName: string;
  difficulty: Difficulty;
  headings: string;
  body: string;
  commands: string;
  urls: string[];
}

export type LabStatus = 'not_started' | 'in_progress' | 'completed' | 'needs_revision';

export interface QuestionEvaluation {
  correctness: number;
  depth: number;
  troubleshooting: number;
  communication: number;
  seniority: number;
  updatedAt: string;
}

export interface UserProgress {
  version: number;
  theme: 'dark' | 'light';
  completedDocIds: string[];
  inProgressDocIds: string[];
  bookmarkedDocIds: string[];
  bookmarkedQuestionIds: string[];
  recentDocIds: string[];
  questionScores: Record<string, QuestionEvaluation>;
  labStatuses: Record<string, LabStatus>;
  personalNotes: Record<string, string>;
  dailyGoalMinutes: number;
  studyDates: string[]; // YYYY-MM-DD local dates with recorded activity
  lastActiveDocId: string | null;
}

export type PortalRoute =
  | 'dashboard'
  | 'learn'
  | 'practice'
  | 'troubleshooting'
  | 'labs'
  | 'system-design'
  | 'resume'
  | 'projects'
  | 'revision'
  | 'progress'
  | 'settings';
