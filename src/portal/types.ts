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

export type LearningLevel = 'L0' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6';

export type LearnerTrack = 'beginner' | 'switcher' | 'experienced';

export interface DocHeading {
  level: number;
  text: string;
  id: string;
}

export type QualityStatus =
  | 'Complete'
  | 'Partial'
  | 'Planned'
  | 'Needs Review'
  | 'Needs Hands-On Validation';

export interface QualitySignals {
  wordCount: number;
  lineCount: number;
  codeBlocks: number;
  mermaidDiagrams: number;
  urlCount: number;
  headingCount: number;
  hasExerciseOrLab: boolean;
  hasTroubleshootingOrMistakes: boolean;
  hasReferences: boolean;
  verifyCount: number;
  flagsHandsOnValidation: boolean;
  declaredMinutes: number | null;
}

export interface QualitySummary {
  Complete: number;
  Partial: number;
  Planned: number;
  'Needs Review': number;
  'Needs Hands-On Validation': number;
}

export type ContentClassification =
  | 'Complete educational course'
  | 'Substantive technical guide'
  | 'Short reference note'
  | 'Configuration example'
  | 'Lab'
  | 'Placeholder or incomplete content';

export type PracticalLabStatus =
  | 'No Lab Linked'
  | 'Lab Written — Needs Sandbox Validation'
  | 'Lab Partial — Needs Depth & Validation';

export type TechnicalValidationStatus =
  | 'Docs Only — Not Runtime-Tested'
  | 'Needs Hands-On Validation'
  | 'Needs Owner Review ([VERIFY WITH USER])';

export interface ConfigFileEntry {
  path: string;
  moduleId: string;
  moduleName: string;
  language: string;
  lineCount: number;
  sizeBytes: number;
  contentClass?: ContentClassification;
  qualityStatus: 'Needs Hands-On Validation';
  technicalValidationStatus?: TechnicalValidationStatus;
}

export interface DocEntry {
  id: string;
  title: string;
  path: string;
  file: string;
  moduleId: string;
  moduleName: string;
  category: string;
  level?: LearningLevel;
  docType: DocType;
  difficulty: Difficulty;
  qualityStatus: QualityStatus;
  qualityReason: string;
  qualitySignals: QualitySignals;
  wordCount: number;
  estMinutes: number;
  headings: DocHeading[];
  urls: string[];
  needsVerification: boolean;
  hasCostWarning: boolean;
  isLocalFree: boolean;
  summary: string;
  lessonId?: string;
  courseId?: string;
  learningLevel?: LearningLevel;
  prerequisites?: string[];
  actualContentFiles?: string[];
  contentClass?: ContentClassification;
  lessonCompletionStatus?: QualityStatus;
  practicalLabStatus?: PracticalLabStatus;
  technicalValidationStatus?: TechnicalValidationStatus;
  officialReferences?: string[];
}

export interface ModuleEntry {
  id: string;
  courseId?: string;
  level?: LearningLevel;
  learningLevel?: LearningLevel;
  name: string;
  category: string;
  difficulty: Difficulty;
  description: string;
  prerequisites?: string[];
  docCount: number;
  configCount: number;
  estMinutes: number;
  status: 'available' | 'planned';
  qualityStatus: QualityStatus;
  lessonCompletionStatus?: QualityStatus;
  practicalLabStatus?: PracticalLabStatus;
  technicalValidationStatus?: TechnicalValidationStatus;
  actualContentFiles?: string[];
  officialReferences?: string[];
  statusCounts: QualitySummary;
  docIds: string[];
}

export interface ContentManifest {
  schemaVersion: string;
  generatedAt: string;
  sourceOfTruth: string;
  totalDocs: number;
  totalLearningDocs?: number;
  totalGovernanceDocs?: number;
  totalConfigFiles: number;
  totalSimulatorQuestions: number;
  totalQuizQuestions: number;
  availableModules: number;
  totalModules: number;
  qualitySummary: QualitySummary;
  learningQualitySummary?: QualitySummary;
  contentClassSummary?: Record<ContentClassification, number>;
  moduleQualitySummary: QualitySummary;
  modules: ModuleEntry[];
  docs: DocEntry[];
  configFiles: ConfigFileEntry[];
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

export interface QuizScore {
  selectedIndex: number;
  correct: boolean;
  updatedAt: string;
}

export interface UserProgress {
  version: number;
  theme: 'dark' | 'light';
  learnerTrack: LearnerTrack;
  completedDocIds: string[];
  inProgressDocIds: string[];
  bookmarkedDocIds: string[];
  bookmarkedQuestionIds: string[];
  recentDocIds: string[];
  questionScores: Record<string, QuestionEvaluation>;
  quizScores: Record<string, QuizScore>;
  labStatuses: Record<string, LabStatus>;
  personalNotes: Record<string, string>;
  dailyGoalMinutes: number;
  studyDates: string[]; // YYYY-MM-DD local dates with recorded activity
  lastActiveDocId: string | null;
}

export type PortalRoute =
  | 'home'
  | 'start'
  | 'roadmap'
  | 'courses'
  | 'technologies'
  | 'labs'
  | 'projects'
  | 'interview'
  | 'system-design'
  | 'troubleshooting'
  | 'policy'
  | 'scenarios'
  | 'resources'
  | 'progress'
  | 'settings'
  | 'resume'
  // Legacy route aliases preserved for bookmarks/links
  | 'dashboard'
  | 'learn'
  | 'practice'
  | 'revision';
