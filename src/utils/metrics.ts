import { SUBJECT_LIST } from '../data/subjects';
import { WEEK_LABELS } from '../data/schedule';
import { CompanyTarget, PlacementAppData, SubjectId } from '../types';

export interface DashboardStats {
  totalStudyMinutes: number;
  timerMinutes: number;
  topicMinutes: number;
  totalStudyHours: number;
  topicsCompleted: number;
  topicsInProgress: number;
  topicsPending: number;
  totalTopics: number;
  tasksCompleted: number;
  totalTasks: number;
  overallCompletionPct: number;
  codingProblemsSolved: number;
  codingProblemsTotal: number;
  aptitudeQuestionsSolved: number;
  technicalMcqsAttempted: number;
  mockTestsCompleted: number;
  writingCompleted: number;
  unresolvedMistakes: number;
}

export function computeDashboardStats(data: PlacementAppData): DashboardStats {
  const timerMinutes = data.studySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const topicMinutes = data.topics.reduce((acc, t) => acc + t.timeSpentMinutes, 0);
  const totalStudyMinutes = timerMinutes + topicMinutes;
  const totalStudyHours = Number((totalStudyMinutes / 60).toFixed(1));

  const topicsCompleted = data.topics.filter((t) => t.status === 'Completed').length;
  const topicsInProgress = data.topics.filter((t) => t.status === 'In Progress').length;
  const totalTopics = data.topics.length;
  const topicsPending = totalTopics - topicsCompleted;

  const tasksCompleted = data.dailyTasks.filter((t) => t.completed).length;
  const totalTasks = data.dailyTasks.length;

  const totalUnits = totalTopics + totalTasks;
  const completedUnits = topicsCompleted + tasksCompleted;
  const overallCompletionPct =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const codingProblemsSolved = data.codingProblems.filter((p) => p.solved).length;
  const codingProblemsTotal = data.codingProblems.length;

  const topicAptitude = data.topics
    .filter((t) => t.subjectId === 'quant' || t.subjectId === 'reasoning')
    .reduce((acc, t) => acc + t.attempted, 0);
  const taskAptitude = data.dailyTasks
    .filter((t) => t.subjectId === 'quant' || t.subjectId === 'reasoning')
    .reduce((acc, t) => acc + t.actualQuestionsSolved, 0);
  const aptitudeQuestionsSolved = topicAptitude + taskAptitude;

  const mcqSessionsTotal = data.techMcqSessions.reduce((acc, s) => acc + s.totalQuestions, 0);
  const coreCsTopicAttempted = data.topics
    .filter((t) => t.subjectId === 'core_cs')
    .reduce((acc, t) => acc + t.attempted, 0);
  const coreCsTaskAttempted = data.dailyTasks
    .filter((t) => t.subjectId === 'core_cs')
    .reduce((acc, t) => acc + t.actualQuestionsSolved, 0);
  const technicalMcqsAttempted = mcqSessionsTotal + coreCsTopicAttempted + coreCsTaskAttempted;

  const mockTestsCompleted = data.mockTests.length;
  const writingCompleted = data.writingExercises.filter((w) => w.completed).length;
  const unresolvedMistakes = data.mistakes.filter((m) => !m.resolved).length;

  return {
    totalStudyMinutes,
    timerMinutes,
    topicMinutes,
    totalStudyHours,
    topicsCompleted,
    topicsInProgress,
    topicsPending,
    totalTopics,
    tasksCompleted,
    totalTasks,
    overallCompletionPct,
    codingProblemsSolved,
    codingProblemsTotal,
    aptitudeQuestionsSolved,
    technicalMcqsAttempted,
    mockTestsCompleted,
    writingCompleted,
    unresolvedMistakes,
  };
}

export function getDailyCompletionSeries(data: PlacementAppData) {
  const result = [];
  for (let day = 1; day <= 25; day++) {
    const dayTasks = data.dailyTasks.filter((t) => t.dayNumber === day);
    const done = dayTasks.filter((t) => t.completed).length;
    const total = dayTasks.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    result.push({
      day: `D${day}`,
      dayNumber: day,
      completed: done,
      total,
      completionPct: pct,
    });
  }
  return result;
}

export function getSubjectCompletionSeries(data: PlacementAppData) {
  return SUBJECT_LIST.map((subj) => {
    const list = data.topics.filter((t) => t.subjectId === subj.id);
    const completed = list.filter((t) => t.status === 'Completed').length;
    const inProgress = list.filter((t) => t.status === 'In Progress').length;
    const total = list.length;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    const attempted = list.reduce((acc, t) => acc + t.attempted, 0);
    const correct = list.reduce((acc, t) => acc + t.correct, 0);
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    return {
      subjectId: subj.id,
      name: subj.shortName,
      fullName: subj.name,
      completed,
      inProgress,
      total,
      completionPct,
      accuracy,
    };
  });
}

export function getWeeklyStudyHoursSeries(data: PlacementAppData) {
  return WEEK_LABELS.map((wk) => {
    // Map dates to day numbers (Dec 6 is day 1)
    const minutes = data.studySessions
      .filter((s) => {
        const [y, m, d] = s.date.split('-').map(Number);
        const dayUtc = Date.UTC(y, m - 1, d);
        const startUtc = Date.UTC(2026, 11, 6);
        const dayNum = Math.round((dayUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;
        return dayNum >= wk.startDay && dayNum <= wk.endDay;
      })
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return {
      week: `Week ${wk.week}`,
      range: wk.range,
      hours: Number((minutes / 60).toFixed(2)),
      minutes,
    };
  });
}

export function getMockScoreSeries(data: PlacementAppData) {
  return [...data.mockTests]
    .sort((a, b) => a.testDate.localeCompare(b.testDate))
    .map((m, idx) => ({
      label: `${m.company} #${idx + 1}`,
      date: m.testDate,
      company: m.company,
      section: m.section,
      scorePct: m.maxScore > 0 ? Math.round((m.score / m.maxScore) * 100) : 0,
      accuracy: Math.round(m.accuracy),
    }));
}

export interface CompanyReadinessReport {
  company: Extract<CompanyTarget, 'TCS' | 'Deloitte' | 'Infosys'>;
  title: string;
  examDateLabel: string;
  weights: { subjectId: SubjectId; label: string; weight: number }[];
  // Measured facts
  measuredTopicCompletionPct: number;
  measuredTopicsDone: number;
  measuredTopicsTotal: number;
  measuredMocksCount: number;
  measuredMockAvgPct: number | null;
  measuredMockAccuracyPct: number | null;
  measuredCodingSolved: number;
  measuredCodingTarget: number;
  measuredWritingDone: number;
  measuredMcqsAttempted: number;
  // Transparent estimated index
  estimatedReadinessPct: number;
  subjectBreakdown: {
    subjectId: SubjectId;
    label: string;
    weight: number;
    completed: number;
    total: number;
    pct: number;
  }[];
}

const COMPANY_PROFILES: Record<
  'TCS' | 'Deloitte' | 'Infosys',
  {
    title: string;
    examDateLabel: string;
    codingTarget: number;
    weights: { subjectId: SubjectId; label: string; weight: number }[];
  }
> = {
  TCS: {
    title: 'TCS NQT Readiness',
    examDateLabel: 'December 31, 2026',
    codingTarget: 25,
    weights: [
      { subjectId: 'quant', label: 'Quantitative & DI', weight: 0.25 },
      { subjectId: 'reasoning', label: 'Logical Reasoning', weight: 0.2 },
      { subjectId: 'verbal', label: 'Verbal Ability', weight: 0.15 },
      { subjectId: 'dsa', label: 'DSA & Coding', weight: 0.25 },
      { subjectId: 'core_cs', label: 'Core CS & MCQs', weight: 0.15 },
    ],
  },
  Deloitte: {
    title: 'Deloitte NLA Readiness',
    examDateLabel: 'January 2, 2027',
    codingTarget: 20,
    weights: [
      { subjectId: 'quant', label: 'Quantitative & DI', weight: 0.2 },
      { subjectId: 'reasoning', label: 'Logical Reasoning', weight: 0.15 },
      { subjectId: 'verbal', label: 'Verbal Ability', weight: 0.15 },
      { subjectId: 'writing', label: 'English Writing', weight: 0.1 },
      { subjectId: 'dsa', label: 'DSA & Coding', weight: 0.2 },
      { subjectId: 'core_cs', label: 'Core CS & MCQs', weight: 0.2 },
    ],
  },
  Infosys: {
    title: 'Infosys Assessment Readiness',
    examDateLabel: 'Additional Target',
    codingTarget: 15,
    weights: [
      { subjectId: 'quant', label: 'Mathematical Ability', weight: 0.2 },
      { subjectId: 'reasoning', label: 'Logical Reasoning', weight: 0.25 },
      { subjectId: 'verbal', label: 'Verbal Ability', weight: 0.15 },
      { subjectId: 'java', label: 'Java & Pseudocode', weight: 0.25 },
      { subjectId: 'core_cs', label: 'Core CS & MCQs', weight: 0.15 },
    ],
  },
};

export function computeCompanyReadiness(
  data: PlacementAppData,
  company: 'TCS' | 'Deloitte' | 'Infosys'
): CompanyReadinessReport {
  const profile = COMPANY_PROFILES[company];

  let weightedTopicPct = 0;
  let totalDone = 0;
  let totalAll = 0;

  const subjectBreakdown = profile.weights.map((w) => {
    const list = data.topics.filter((t) => t.subjectId === w.subjectId);
    const completed = list.filter((t) => t.status === 'Completed').length;
    const total = list.length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    weightedTopicPct += (total > 0 ? (completed / total) * 100 : 0) * w.weight;
    totalDone += completed;
    totalAll += total;
    return {
      subjectId: w.subjectId,
      label: w.label,
      weight: w.weight,
      completed,
      total,
      pct,
    };
  });

  const companyMocks = data.mockTests.filter((m) => m.company === company);
  const measuredMocksCount = companyMocks.length;
  const measuredMockAvgPct =
    measuredMocksCount > 0
      ? Math.round(
          companyMocks.reduce(
            (acc, m) => acc + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0),
            0
          ) / measuredMocksCount
        )
      : null;
  const measuredMockAccuracyPct =
    measuredMocksCount > 0
      ? Math.round(
          companyMocks.reduce((acc, m) => acc + m.accuracy, 0) / measuredMocksCount
        )
      : null;

  const measuredCodingSolved = data.codingProblems.filter((p) => p.solved).length;
  const codingComponentPct = Math.min(100, (measuredCodingSolved / profile.codingTarget) * 100);

  const mockComponentPct = measuredMockAvgPct !== null ? measuredMockAvgPct : 0;

  // Transparent Estimated Readiness Formula:
  // 55% weighted topic completion + 20% coding volume vs target + 25% company mock average
  const estimatedReadinessPct = Math.round(
    weightedTopicPct * 0.55 + codingComponentPct * 0.2 + mockComponentPct * 0.25
  );

  const measuredTopicCompletionPct =
    totalAll > 0 ? Math.round((totalDone / totalAll) * 100) : 0;

  const measuredWritingDone = data.writingExercises.filter((w) => w.completed).length;
  const measuredMcqsAttempted =
    data.techMcqSessions.reduce((acc, s) => acc + s.totalQuestions, 0) +
    data.topics.filter((t) => t.subjectId === 'core_cs').reduce((acc, t) => acc + t.attempted, 0);

  return {
    company,
    title: profile.title,
    examDateLabel: profile.examDateLabel,
    weights: profile.weights,
    measuredTopicCompletionPct,
    measuredTopicsDone: totalDone,
    measuredTopicsTotal: totalAll,
    measuredMocksCount,
    measuredMockAvgPct,
    measuredMockAccuracyPct,
    measuredCodingSolved,
    measuredCodingTarget: profile.codingTarget,
    measuredWritingDone,
    measuredMcqsAttempted,
    estimatedReadinessPct,
    subjectBreakdown,
  };
}
