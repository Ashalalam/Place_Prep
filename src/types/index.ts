export type SubjectId =
  | 'quant'
  | 'reasoning'
  | 'verbal'
  | 'writing'
  | 'java'
  | 'dsa'
  | 'core_cs';

export type Priority = 'High' | 'Medium' | 'Low';
export type TopicStatus = 'Not Started' | 'In Progress' | 'Completed';
export type RevisionStatus = 'None' | 'Needs Revision' | 'Revised';

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  badgeBg: string;
  badgeText: string;
}

export interface TopicItem {
  id: string;
  subjectId: SubjectId;
  subCategory?: string; // e.g., 'Java' | 'Pseudocode' or 'OOPS' | 'DBMS' | 'OS' | 'CN' | 'Java'
  name: string;
  priority: Priority;
  status: TopicStatus;
  targetQuestions: number;
  attempted: number;
  correct: number;
  timeSpentMinutes: number;
  notes: string;
  revisionStatus: RevisionStatus;
  markedForRevision: boolean;
  isCustom?: boolean;
}

export interface TimeBlock {
  id: string;
  label: string;
  startTime: string;
  endTime: string;
  defaultMinutes: number;
  subjectId: SubjectId | 'revision';
}

export interface DailyTask {
  id: string;
  dayNumber: number; // 1 to 25
  date: string; // YYYY-MM-DD (2026-12-06 to 2026-12-30)
  timeBlockId: string;
  customTimeRange?: string;
  subjectId: SubjectId | 'revision';
  topic: string;
  description: string;
  targetQuestions: number;
  estimatedMinutes: number;
  completed: boolean;
  actualQuestionsSolved: number;
  notes: string;
}

export interface WritingExercise {
  id: string;
  title: string;
  category: string;
  prompt: string;
  content: string;
  feedback: string;
  needsImprovement: boolean;
  completed: boolean;
  wordCountTarget: number;
  timeSpentMinutes: number;
  lastEdited?: string;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface CodingProblem {
  id: string;
  name: string;
  sourceUrl: string;
  sourceCollection?: 'PrepInsta Top 100' | 'PrepInsta Top 150' | 'Custom';
  difficulty: Difficulty;
  topic: string;
  dateAttempted: string;
  solved: boolean;
  timeTakenMinutes: number;
  attempts: number;
  approach: string;
  revisionRequired: boolean;
}

export interface TechMcqSession {
  id: string;
  subSubject: 'OOPS' | 'DBMS' | 'OS' | 'CN' | 'Java';
  topic: string;
  date: string;
  totalQuestions: number;
  correctAnswers: number;
  timeTakenMinutes: number;
  notes: string;
}

export type CompanyTarget = 'TCS' | 'Deloitte' | 'Infosys' | 'Custom';

export interface MockTest {
  id: string;
  company: CompanyTarget;
  testDate: string;
  section: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unattempted: number;
  score: number;
  maxScore: number;
  accuracy: number;
  timeTakenMinutes: number;
  weakTopics: string;
  improvementNotes: string;
}

export interface MistakeEntry {
  id: string;
  questionOrTopic: string;
  subjectId: SubjectId;
  whatWentWrong: string;
  correctConcept: string;
  revisionDate: string;
  resolved: boolean;
  createdAt: string;
}

export type TimerPreset = 'focus25' | 'break5' | 'focus50' | 'break10';

export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD
  subjectId: SubjectId | 'revision';
  durationMinutes: number;
  mode: TimerPreset;
  note: string;
  timestamp: string;
}

export interface PlacementAppData {
  version: number;
  selectedDate: string; // YYYY-MM-DD
  topics: TopicItem[];
  timeBlocks: TimeBlock[];
  dailyTasks: DailyTask[];
  writingExercises: WritingExercise[];
  codingProblems: CodingProblem[];
  techMcqSessions: TechMcqSession[];
  mockTests: MockTest[];
  mistakes: MistakeEntry[];
  studySessions: StudySession[];
  lastBackupAt: string | null;
  changesSinceBackup: number;
}

export type PageView =
  | 'dashboard'
  | 'schedule'
  | 'subject_quant'
  | 'subject_reasoning'
  | 'subject_verbal'
  | 'subject_writing'
  | 'subject_java'
  | 'subject_dsa'
  | 'subject_core_cs'
  | 'mocks'
  | 'mistakes'
  | 'readiness'
  | 'timer'
  | 'data';
