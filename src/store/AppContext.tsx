import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  CodingProblem,
  DailyTask,
  MistakeEntry,
  MockTest,
  PlacementAppData,
  StudySession,
  SubjectId,
  TechMcqSession,
  TimeBlock,
  TimerPreset,
  TopicItem,
  WritingExercise,
} from '../types';
import {
  buildMocksCsv,
  buildProgressCsv,
  createInitialData,
  loadAppData,
  saveAppData,
  triggerFileDownload,
  validateImportJson,
} from './storage';
import { getTodayLocalIso } from '../utils/dateUtils';

export const TIMER_PRESETS: Record<
  TimerPreset,
  { label: string; minutes: number; isBreak: boolean }
> = {
  focus25: { label: '25m Focus', minutes: 25, isBreak: false },
  break5: { label: '5m Break', minutes: 5, isBreak: true },
  focus50: { label: '50m Focus', minutes: 50, isBreak: false },
  break10: { label: '10m Break', minutes: 10, isBreak: true },
};

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface AppContextValue {
  data: PlacementAppData;
  setSelectedDate: (date: string) => void;

  // Topics
  addTopic: (topic: Omit<TopicItem, 'id'>) => void;
  updateTopic: (id: string, patch: Partial<TopicItem>) => void;
  deleteTopic: (id: string) => void;

  // Time blocks & Schedule
  updateTimeBlock: (id: string, patch: Partial<TimeBlock>) => void;
  toggleDailyTask: (id: string) => void;
  updateDailyTask: (id: string, patch: Partial<DailyTask>) => void;
  addDailyTask: (task: Omit<DailyTask, 'id'>) => void;
  deleteDailyTask: (id: string) => void;

  // Writing
  updateWritingExercise: (id: string, patch: Partial<WritingExercise>) => void;
  addWritingExercise: (ex: Omit<WritingExercise, 'id'>) => void;
  deleteWritingExercise: (id: string) => void;

  // Coding
  addCodingProblem: (prob: Omit<CodingProblem, 'id'>) => void;
  updateCodingProblem: (id: string, patch: Partial<CodingProblem>) => void;
  deleteCodingProblem: (id: string) => void;

  // Tech MCQs
  addTechMcqSession: (session: Omit<TechMcqSession, 'id'>) => void;
  deleteTechMcqSession: (id: string) => void;

  // Mocks
  addMockTest: (mock: Omit<MockTest, 'id'>) => void;
  updateMockTest: (id: string, patch: Partial<MockTest>) => void;
  deleteMockTest: (id: string) => void;

  // Mistakes
  addMistake: (m: Omit<MistakeEntry, 'id' | 'createdAt'>) => void;
  updateMistake: (id: string, patch: Partial<MistakeEntry>) => void;
  deleteMistake: (id: string) => void;
  toggleMistakeResolved: (id: string) => void;

  // Timer
  timerPreset: TimerPreset;
  secondsLeft: number;
  isTimerRunning: boolean;
  timerSubject: SubjectId | 'revision';
  timerNote: string;
  setTimerPreset: (preset: TimerPreset) => void;
  setTimerSubject: (subject: SubjectId | 'revision') => void;
  setTimerNote: (note: string) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  completeTimerEarly: () => void;
  logManualSession: (session: Omit<StudySession, 'id' | 'timestamp'>) => void;
  deleteStudySession: (id: string) => void;

  // Data Management
  exportJson: () => void;
  importJson: (jsonText: string) => { ok: true } | { ok: false; error: string };
  exportProgressCsv: () => void;
  exportMocksCsv: () => void;
  resetAllData: () => void;
  acknowledgeBackupReminder: () => void;
  backupBannerDismissed: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PlacementAppData>(() => loadAppData());
  const [backupBannerDismissed, setBackupBannerDismissed] = useState(false);

  // Timer state
  const [timerPreset, setTimerPresetState] = useState<TimerPreset>('focus25');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerSubject, setTimerSubject] = useState<SubjectId | 'revision'>('quant');
  const [timerNote, setTimerNote] = useState<string>('');

  const timerPresetRef = useRef(timerPreset);
  const timerSubjectRef = useRef(timerSubject);
  const timerNoteRef = useRef(timerNote);
  const selectedDateRef = useRef(data.selectedDate);

  useEffect(() => {
    timerPresetRef.current = timerPreset;
    timerSubjectRef.current = timerSubject;
    timerNoteRef.current = timerNote;
    selectedDateRef.current = data.selectedDate;
  }, [timerPreset, timerSubject, timerNote, data.selectedDate]);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const mutateData = (updater: (prev: PlacementAppData) => PlacementAppData, trackBackup = true) => {
    setData((prev) => {
      const next = updater(prev);
      return trackBackup
        ? { ...next, changesSinceBackup: (next.changesSinceBackup ?? 0) + 1 }
        : next;
    });
  };

  // Timer tick
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setIsTimerRunning(false);
          const preset = timerPresetRef.current;
          const info = TIMER_PRESETS[preset];
          if (!info.isBreak) {
            const newSession: StudySession = {
              id: uid('sess'),
              date: selectedDateRef.current || getTodayLocalIso(),
              subjectId: timerSubjectRef.current,
              durationMinutes: info.minutes,
              mode: preset,
              note: timerNoteRef.current.trim() || `${info.label} session`,
              timestamp: new Date().toISOString(),
            };
            setData((d) => ({
              ...d,
              studySessions: [newSession, ...d.studySessions],
              changesSinceBackup: (d.changesSinceBackup ?? 0) + 1,
            }));
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  const setSelectedDate = (date: string) => {
    mutateData((prev) => ({ ...prev, selectedDate: date }), false);
  };

  // Topics
  const addTopic = (topic: Omit<TopicItem, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      topics: [...prev.topics, { ...topic, id: uid('topic'), isCustom: true }],
    }));
  };

  const updateTopic = (id: string, patch: Partial<TopicItem>) => {
    mutateData((prev) => ({
      ...prev,
      topics: prev.topics.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  };

  const deleteTopic = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      topics: prev.topics.filter((t) => t.id !== id),
    }));
  };

  // Time blocks & Schedule
  const updateTimeBlock = (id: string, patch: Partial<TimeBlock>) => {
    mutateData((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.map((tb) => (tb.id === id ? { ...tb, ...patch } : tb)),
    }));
  };

  const toggleDailyTask = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              actualQuestionsSolved:
                !task.completed && task.actualQuestionsSolved === 0 && task.targetQuestions > 0
                  ? task.targetQuestions
                  : task.actualQuestionsSolved,
            }
          : task
      ),
    }));
  };

  const updateDailyTask = (id: string, patch: Partial<DailyTask>) => {
    mutateData((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    }));
  };

  const addDailyTask = (task: Omit<DailyTask, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      dailyTasks: [...prev.dailyTasks, { ...task, id: uid('task') }],
    }));
  };

  const deleteDailyTask = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((t) => t.id !== id),
    }));
  };

  // Writing
  const updateWritingExercise = (id: string, patch: Partial<WritingExercise>) => {
    mutateData((prev) => ({
      ...prev,
      writingExercises: prev.writingExercises.map((w) =>
        w.id === id ? { ...w, ...patch, lastEdited: new Date().toISOString() } : w
      ),
    }));
  };

  const addWritingExercise = (ex: Omit<WritingExercise, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      writingExercises: [
        ...prev.writingExercises,
        { ...ex, id: uid('we'), lastEdited: new Date().toISOString() },
      ],
    }));
  };

  const deleteWritingExercise = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      writingExercises: prev.writingExercises.filter((w) => w.id !== id),
    }));
  };

  // Coding
  const addCodingProblem = (prob: Omit<CodingProblem, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      codingProblems: [{ ...prob, id: uid('code') }, ...prev.codingProblems],
    }));
  };

  const updateCodingProblem = (id: string, patch: Partial<CodingProblem>) => {
    mutateData((prev) => ({
      ...prev,
      codingProblems: prev.codingProblems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteCodingProblem = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      codingProblems: prev.codingProblems.filter((p) => p.id !== id),
    }));
  };

  // Tech MCQs
  const addTechMcqSession = (session: Omit<TechMcqSession, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      techMcqSessions: [{ ...session, id: uid('mcq') }, ...prev.techMcqSessions],
    }));
  };

  const deleteTechMcqSession = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      techMcqSessions: prev.techMcqSessions.filter((s) => s.id !== id),
    }));
  };

  // Mocks
  const addMockTest = (mock: Omit<MockTest, 'id'>) => {
    mutateData((prev) => ({
      ...prev,
      mockTests: [{ ...mock, id: uid('mock') }, ...prev.mockTests],
    }));
  };

  const updateMockTest = (id: string, patch: Partial<MockTest>) => {
    mutateData((prev) => ({
      ...prev,
      mockTests: prev.mockTests.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteMockTest = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      mockTests: prev.mockTests.filter((m) => m.id !== id),
    }));
  };

  // Mistakes
  const addMistake = (m: Omit<MistakeEntry, 'id' | 'createdAt'>) => {
    mutateData((prev) => ({
      ...prev,
      mistakes: [{ ...m, id: uid('err'), createdAt: new Date().toISOString() }, ...prev.mistakes],
    }));
  };

  const updateMistake = (id: string, patch: Partial<MistakeEntry>) => {
    mutateData((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  };

  const deleteMistake = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      mistakes: prev.mistakes.filter((m) => m.id !== id),
    }));
  };

  const toggleMistakeResolved = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m)),
    }));
  };

  // Timer controls
  const setTimerPreset = (preset: TimerPreset) => {
    setIsTimerRunning(false);
    setTimerPresetState(preset);
    setSecondsLeft(TIMER_PRESETS[preset].minutes * 60);
  };

  const startTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(TIMER_PRESETS[timerPreset].minutes * 60);
    }
    setIsTimerRunning(true);
  };

  const pauseTimer = () => setIsTimerRunning(false);

  const resetTimer = () => {
    setIsTimerRunning(false);
    setSecondsLeft(TIMER_PRESETS[timerPreset].minutes * 60);
  };

  const completeTimerEarly = () => {
    setIsTimerRunning(false);
    const info = TIMER_PRESETS[timerPreset];
    const totalSecs = info.minutes * 60;
    const elapsedSecs = Math.max(60, totalSecs - secondsLeft);
    const elapsedMins = Math.round(elapsedSecs / 60);
    if (!info.isBreak && elapsedMins > 0) {
      const newSession: StudySession = {
        id: uid('sess'),
        date: data.selectedDate || getTodayLocalIso(),
        subjectId: timerSubject,
        durationMinutes: elapsedMins,
        mode: timerPreset,
        note: timerNote.trim() || `${info.label} session`,
        timestamp: new Date().toISOString(),
      };
      mutateData((prev) => ({
        ...prev,
        studySessions: [newSession, ...prev.studySessions],
      }));
    }
    setSecondsLeft(totalSecs);
  };

  const logManualSession = (session: Omit<StudySession, 'id' | 'timestamp'>) => {
    mutateData((prev) => ({
      ...prev,
      studySessions: [
        { ...session, id: uid('sess'), timestamp: new Date().toISOString() },
        ...prev.studySessions,
      ],
    }));
  };

  const deleteStudySession = (id: string) => {
    mutateData((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== id),
    }));
  };

  // Data Management
  const exportJson = () => {
    const now = new Date().toISOString();
    const updated: PlacementAppData = {
      ...data,
      lastBackupAt: now,
      changesSinceBackup: 0,
    };
    setData(updated);
    setBackupBannerDismissed(false);
    triggerFileDownload(
      `placement-hq-backup-${getTodayLocalIso()}.json`,
      JSON.stringify(updated, null, 2),
      'application/json'
    );
  };

  const importJson = (jsonText: string): { ok: true } | { ok: false; error: string } => {
    const res = validateImportJson(jsonText);
    if (!res.ok) return res;
    setData(res.data);
    setBackupBannerDismissed(false);
    return { ok: true };
  };

  const exportProgressCsv = () => {
    triggerFileDownload(
      `placement-hq-progress-${getTodayLocalIso()}.csv`,
      buildProgressCsv(data),
      'text/csv;charset=utf-8;'
    );
  };

  const exportMocksCsv = () => {
    triggerFileDownload(
      `placement-hq-mocks-${getTodayLocalIso()}.csv`,
      buildMocksCsv(data),
      'text/csv;charset=utf-8;'
    );
  };

  const resetAllData = () => {
    const fresh = createInitialData();
    setData(fresh);
    setIsTimerRunning(false);
    setTimerPresetState('focus25');
    setSecondsLeft(25 * 60);
    setBackupBannerDismissed(false);
  };

  const acknowledgeBackupReminder = () => {
    setBackupBannerDismissed(true);
  };

  return (
    <AppContext.Provider
      value={{
        data,
        setSelectedDate,
        addTopic,
        updateTopic,
        deleteTopic,
        updateTimeBlock,
        toggleDailyTask,
        updateDailyTask,
        addDailyTask,
        deleteDailyTask,
        updateWritingExercise,
        addWritingExercise,
        deleteWritingExercise,
        addCodingProblem,
        updateCodingProblem,
        deleteCodingProblem,
        addTechMcqSession,
        deleteTechMcqSession,
        addMockTest,
        updateMockTest,
        deleteMockTest,
        addMistake,
        updateMistake,
        deleteMistake,
        toggleMistakeResolved,
        timerPreset,
        secondsLeft,
        isTimerRunning,
        timerSubject,
        timerNote,
        setTimerPreset,
        setTimerSubject,
        setTimerNote,
        startTimer,
        pauseTimer,
        resetTimer,
        completeTimerEarly,
        logManualSession,
        deleteStudySession,
        exportJson,
        importJson,
        exportProgressCsv,
        exportMocksCsv,
        resetAllData,
        acknowledgeBackupReminder,
        backupBannerDismissed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
