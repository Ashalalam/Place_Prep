import { INITIAL_TOPICS, INITIAL_WRITING_EXERCISES, SUBJECTS } from '../data/subjects';
import { INITIAL_TIME_BLOCKS, buildInitialSchedule } from '../data/schedule';
import { PlacementAppData } from '../types';
import { getDefaultSelectedDate } from '../utils/dateUtils';

export const STORAGE_KEY = 'placement_hq_v1_data';

export function createInitialData(): PlacementAppData {
  return {
    version: 1,
    selectedDate: getDefaultSelectedDate(),
    topics: INITIAL_TOPICS.map((t) => ({ ...t })),
    timeBlocks: INITIAL_TIME_BLOCKS.map((tb) => ({ ...tb })),
    dailyTasks: buildInitialSchedule(),
    writingExercises: INITIAL_WRITING_EXERCISES.map((w) => ({ ...w })),
    codingProblems: [],
    techMcqSessions: [],
    mockTests: [],
    mistakes: [],
    studySessions: [],
    lastBackupAt: null,
    changesSinceBackup: 0,
  };
}

export function loadAppData(): PlacementAppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialData();
    }
    const parsed = JSON.parse(raw) as Partial<PlacementAppData>;
    const base = createInitialData();

    if (!parsed || typeof parsed !== 'object') {
      return base;
    }

    return {
      version: 1,
      selectedDate:
        typeof parsed.selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.selectedDate)
          ? parsed.selectedDate
          : base.selectedDate,
      topics: Array.isArray(parsed.topics) && parsed.topics.length > 0 ? parsed.topics : base.topics,
      timeBlocks:
        Array.isArray(parsed.timeBlocks) && parsed.timeBlocks.length > 0
          ? parsed.timeBlocks
          : base.timeBlocks,
      dailyTasks:
        Array.isArray(parsed.dailyTasks) && parsed.dailyTasks.length > 0
          ? parsed.dailyTasks
          : base.dailyTasks,
      writingExercises: Array.isArray(parsed.writingExercises)
        ? parsed.writingExercises
        : base.writingExercises,
      codingProblems: Array.isArray(parsed.codingProblems) ? parsed.codingProblems : [],
      techMcqSessions: Array.isArray(parsed.techMcqSessions) ? parsed.techMcqSessions : [],
      mockTests: Array.isArray(parsed.mockTests) ? parsed.mockTests : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
      lastBackupAt: typeof parsed.lastBackupAt === 'string' ? parsed.lastBackupAt : null,
      changesSinceBackup:
        typeof parsed.changesSinceBackup === 'number' ? parsed.changesSinceBackup : 0,
    };
  } catch {
    return createInitialData();
  }
}

export function saveAppData(data: PlacementAppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to persist Placement HQ data to localStorage:', err);
  }
}

export function validateImportJson(
  jsonText: string
): { ok: true; data: PlacementAppData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as Partial<PlacementAppData>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON structure: root must be an object.' };
    }
    if (!Array.isArray(parsed.topics) || !Array.isArray(parsed.dailyTasks)) {
      return {
        ok: false,
        error: 'Missing required arrays (topics, dailyTasks). Ensure this is a valid PLACEMENT HQ backup.',
      };
    }
    const base = createInitialData();
    const merged: PlacementAppData = {
      version: 1,
      selectedDate:
        typeof parsed.selectedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.selectedDate)
          ? parsed.selectedDate
          : base.selectedDate,
      topics: parsed.topics,
      timeBlocks:
        Array.isArray(parsed.timeBlocks) && parsed.timeBlocks.length > 0
          ? parsed.timeBlocks
          : base.timeBlocks,
      dailyTasks: parsed.dailyTasks,
      writingExercises: Array.isArray(parsed.writingExercises)
        ? parsed.writingExercises
        : base.writingExercises,
      codingProblems: Array.isArray(parsed.codingProblems) ? parsed.codingProblems : [],
      techMcqSessions: Array.isArray(parsed.techMcqSessions) ? parsed.techMcqSessions : [],
      mockTests: Array.isArray(parsed.mockTests) ? parsed.mockTests : [],
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      studySessions: Array.isArray(parsed.studySessions) ? parsed.studySessions : [],
      lastBackupAt: new Date().toISOString(),
      changesSinceBackup: 0,
    };
    return { ok: true, data: merged };
  } catch {
    return { ok: false, error: 'Could not parse JSON file. Check syntax and try again.' };
  }
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildProgressCsv(data: PlacementAppData): string {
  const headers = [
    'Subject',
    'SubCategory',
    'Topic',
    'Priority',
    'Status',
    'TargetQuestions',
    'Attempted',
    'Correct',
    'AccuracyPercent',
    'TimeSpentMinutes',
    'RevisionStatus',
    'MarkedForRevision',
    'Notes',
  ];
  const rows = data.topics.map((t) => {
    const accuracy = t.attempted > 0 ? Math.round((t.correct / t.attempted) * 100) : 0;
    return [
      SUBJECTS[t.subjectId]?.name ?? t.subjectId,
      t.subCategory ?? '',
      t.name,
      t.priority,
      t.status,
      t.targetQuestions,
      t.attempted,
      t.correct,
      accuracy,
      t.timeSpentMinutes,
      t.revisionStatus,
      t.markedForRevision ? 'Yes' : 'No',
      t.notes,
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return [headers.join(','), ...rows].join('\n');
}

export function buildMocksCsv(data: PlacementAppData): string {
  const headers = [
    'Company',
    'TestDate',
    'Section',
    'TotalQuestions',
    'Correct',
    'Incorrect',
    'Unattempted',
    'Score',
    'MaxScore',
    'AccuracyPercent',
    'TimeTakenMinutes',
    'WeakTopics',
    'ImprovementNotes',
  ];
  const rows = data.mockTests.map((m) =>
    [
      m.company,
      m.testDate,
      m.section,
      m.totalQuestions,
      m.correctAnswers,
      m.incorrectAnswers,
      m.unattempted,
      m.score,
      m.maxScore,
      m.accuracy,
      m.timeTakenMinutes,
      m.weakTopics,
      m.improvementNotes,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
