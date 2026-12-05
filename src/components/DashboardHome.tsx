import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Code2,
  FileSpreadsheet,
  ListChecks,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../data/subjects';
import {
  DELOITTE_EXAM_DATE,
  PREP_END_DATE,
  PREP_START_DATE,
  TCS_EXAM_DATE,
  TOTAL_PREP_DAYS,
} from '../data/schedule';
import { PageView } from '../types';
import {
  formatIsoDate,
  formatMinutes,
  formatTime12h,
  getCountdownLabel,
  getPrepDayNumber,
} from '../utils/dateUtils';
import {
  computeDashboardStats,
  getDailyCompletionSeries,
  getMockScoreSeries,
  getSubjectCompletionSeries,
  getWeeklyStudyHoursSeries,
} from '../utils/metrics';

interface DashboardHomeProps {
  onNavigate: (page: PageView) => void;
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({ onNavigate }) => {
  const { data, toggleDailyTask, updateDailyTask, toggleMistakeResolved } = useApp();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const stats = computeDashboardStats(data);
  const { dayNumber, statusLabel, clampedDay } = getPrepDayNumber(data.selectedDate);

  const tcsCountdown = getCountdownLabel(data.selectedDate, TCS_EXAM_DATE);
  const deloitteCountdown = getCountdownLabel(data.selectedDate, DELOITTE_EXAM_DATE);

  // Tasks for selected date (or if pre/post prep, show Day 1 or Day 25 clearly labeled)
  const tasksForDate = data.dailyTasks.filter((t) =>
    dayNumber !== null ? t.dayNumber === dayNumber : t.dayNumber === clampedDay
  );

  const dailySeries = getDailyCompletionSeries(data);
  const subjectSeries = getSubjectCompletionSeries(data);
  const weeklyHoursSeries = getWeeklyStudyHoursSeries(data);
  const mockSeries = getMockScoreSeries(data);

  const unresolvedMistakes = data.mistakes.filter((m) => !m.resolved);

  const getTimeBlockText = (timeBlockId: string, customTime?: string) => {
    if (customTime) return customTime;
    const tb = data.timeBlocks.find((b) => b.id === timeBlockId);
    if (!tb) return '';
    return `${formatTime12h(tb.startTime)} – ${formatTime12h(tb.endTime)}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Preparation Dashboard
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            25-day intensive placement sprint &middot; Dec 6 – Dec 30, 2026
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('schedule')}
            className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            View Full 25-Day Plan
          </button>
          <button
            onClick={() => onNavigate('mocks')}
            className="px-3.5 py-2 rounded-lg bg-[#1E3A8A] text-sm font-medium text-white hover:bg-[#1E3A8A]/90"
          >
            Log Mock Test
          </button>
        </div>
      </div>

      {/* A. Preparation Overview */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Preparation Window</span>
            <Calendar className="w-4 h-4 text-[#1E3A8A]" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">
            {TOTAL_PREP_DAYS} Intensive Days
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {formatIsoDate(PREP_START_DATE)} – {formatIsoDate(PREP_END_DATE)}
          </div>
          <div className="mt-3 inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 text-[#1E3A8A] text-xs font-semibold">
            Current: {statusLabel}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Primary Target 1</span>
            <Target className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">TCS NQT</div>
          <div className="mt-1 text-xs text-slate-500">
            Exam Date: {formatIsoDate(TCS_EXAM_DATE)}
          </div>
          <div className="mt-3 text-sm font-semibold text-teal-700">{tcsCountdown}</div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Primary Target 2</span>
            <Target className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-lg font-bold text-slate-900">Deloitte NLA</div>
          <div className="mt-1 text-xs text-slate-500">
            Exam Date: {formatIsoDate(DELOITTE_EXAM_DATE)}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-indigo-700">{deloitteCountdown}</span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              + Infosys Target
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Overall Completion</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900 font-mono">
              {stats.overallCompletionPct}%
            </span>
            <span className="text-xs text-slate-500">combined progress</span>
          </div>
          <div className="mt-2.5 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${stats.overallCompletionPct}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {stats.tasksCompleted}/{stats.totalTasks} tasks &middot; {stats.topicsCompleted}/
            {stats.totalTopics} topics
          </div>
        </div>
      </section>

      {/* B. Statistics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
        {[
          {
            label: 'Total Study Hours',
            value: `${stats.totalStudyHours}h`,
            sub: `${stats.totalStudyMinutes}m logged`,
            icon: Clock,
          },
          {
            label: 'Topics Completed',
            value: stats.topicsCompleted,
            sub: `of ${stats.totalTopics} total`,
            icon: CheckCircle2,
          },
          {
            label: 'Topics Pending',
            value: stats.topicsPending,
            sub: `${stats.topicsInProgress} in progress`,
            icon: ListChecks,
          },
          {
            label: 'Coding Solved',
            value: stats.codingProblemsSolved,
            sub: `${stats.codingProblemsTotal} tracked`,
            icon: Code2,
          },
          {
            label: 'Aptitude Solved',
            value: stats.aptitudeQuestionsSolved,
            sub: 'Quant & Reasoning',
            icon: Target,
          },
          {
            label: 'Technical MCQs',
            value: stats.technicalMcqsAttempted,
            sub: 'Core CS attempted',
            icon: BookOpen,
          },
          {
            label: 'Mock Tests',
            value: stats.mockTestsCompleted,
            sub: 'Completed tests',
            icon: FileSpreadsheet,
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-slate-200 p-3.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-1 text-slate-500">
                <span className="text-[11px] font-medium leading-tight">{stat.label}</span>
                <Icon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
              </div>
              <div className="mt-2 text-xl font-bold text-slate-900 font-mono">{stat.value}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{stat.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Unresolved Mistakes Prominent Alert Section */}
      {unresolvedMistakes.length > 0 && (
        <section className="bg-white rounded-xl border border-amber-300 shadow-xs p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Unresolved Mistakes Requiring Revision ({unresolvedMistakes.length})
              </h3>
            </div>
            <button
              onClick={() => onNavigate('mistakes')}
              className="text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Open Mistake Notebook &rarr;
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {unresolvedMistakes.slice(0, 3).map((m) => (
              <div
                key={m.id}
                className="rounded-lg border border-amber-200 bg-amber-50/60 p-3 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                      {SUBJECTS[m.subjectId]?.shortName}
                    </span>
                    <span className="text-[11px] text-slate-500">Rev: {m.revisionDate || 'ASAP'}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 line-clamp-1">
                    {m.questionOrTopic}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 line-clamp-2">{m.whatWentWrong}</p>
                </div>
                <button
                  onClick={() => toggleMistakeResolved(m.id)}
                  className="self-start text-xs font-medium text-teal-700 hover:text-teal-900"
                >
                  Mark Resolved
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* C. Today's Plan */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {dayNumber !== null
                ? `Today's Study Plan — Day ${dayNumber} (${formatIsoDate(data.selectedDate)})`
                : `Schedule Preview — Day ${clampedDay} (${statusLabel})`}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tasksForDate.filter((t) => t.completed).length} of {tasksForDate.length} blocks
              completed &middot; Check off tasks and record actual questions solved
            </p>
          </div>
          <button
            onClick={() => onNavigate('schedule')}
            className="text-xs font-semibold text-[#1E3A8A] hover:underline"
          >
            Edit Schedule & Timings &rarr;
          </button>
        </div>

        {tasksForDate.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No scheduled tasks for this day. Add tasks from the 25-Day Schedule page.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tasksForDate.map((task) => {
              const subjMeta =
                task.subjectId === 'revision'
                  ? {
                      shortName: 'Revision & Test',
                      badgeBg: 'bg-purple-50',
                      badgeText: 'text-purple-800',
                    }
                  : SUBJECTS[task.subjectId];
              const isEditing = editingTaskId === task.id;

              return (
                <div
                  key={task.id}
                  className={`p-4 transition-colors ${
                    task.completed ? 'bg-teal-50/30' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleDailyTask(task.id)}
                      aria-label={`Mark ${task.topic} completed`}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${subjMeta.badgeBg} ${subjMeta.badgeText}`}
                          >
                            {subjMeta.shortName}
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {getTimeBlockText(task.timeBlockId, task.customTimeRange)}
                          </span>
                          <span className="text-xs text-slate-400">
                            ({formatMinutes(task.estimatedMinutes)})
                          </span>
                        </div>
                        <button
                          onClick={() => setEditingTaskId(isEditing ? null : task.id)}
                          className="text-xs font-medium text-[#1E3A8A] hover:underline"
                        >
                          {isEditing ? 'Done' : 'Log Qs / Notes'}
                        </button>
                      </div>

                      <div
                        className={`mt-1 text-sm font-semibold ${
                          task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {task.topic}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">{task.description}</p>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span>
                          Target Qs: <strong className="text-slate-700">{task.targetQuestions}</strong>
                        </span>
                        <span>
                          Solved:{' '}
                          <strong className="text-teal-700 font-mono">
                            {task.actualQuestionsSolved}
                          </strong>
                        </span>
                        {task.notes && (
                          <span className="text-slate-600 italic truncate max-w-md">
                            Note: {task.notes}
                          </span>
                        )}
                      </div>

                      {isEditing && (
                        <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Actual Questions Solved
                            </label>
                            <input
                              type="number"
                              min={0}
                              value={task.actualQuestionsSolved}
                              onChange={(e) =>
                                updateDailyTask(task.id, {
                                  actualQuestionsSolved: Math.max(0, Number(e.target.value) || 0),
                                })
                              }
                              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-medium text-slate-600 mb-1">
                              Session Notes
                            </label>
                            <input
                              type="text"
                              value={task.notes}
                              placeholder="Key formulas, mistakes, or observations..."
                              onChange={(e) =>
                                updateDailyTask(task.id, { notes: e.target.value })
                              }
                              className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* D. Progress Visualizations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily Completion Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Daily Completion (25 Days)</h3>
          <p className="text-xs text-slate-500 mb-4">Percentage of scheduled tasks completed per day</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailySeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748B' }} interval={2} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Completion']}
                  contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="completionPct" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject-wise Completion Chart */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Subject-Wise Topic Completion</h3>
          <p className="text-xs text-slate-500 mb-4">Percentage of syllabus topics completed per subject</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Completed']}
                  contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="completionPct" fill="#1E3A8A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Study Hours */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Weekly Study Hours</h3>
          <p className="text-xs text-slate-500 mb-4">Hours logged via Study Timer across Weeks 1–4</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyHoursSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} unit="h" />
                <Tooltip
                  formatter={(value: number) => [`${value} hrs`, 'Studied']}
                  contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="hours" fill="#0369A1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mock Test Score History */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <h3 className="text-sm font-semibold text-slate-900">Mock Test Score History</h3>
          <p className="text-xs text-slate-500 mb-4">Score percentage and accuracy across logged mocks</p>
          {mockSeries.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 p-4">
              <FileSpreadsheet className="w-7 h-7 text-slate-400 mb-2" />
              <p className="text-sm font-medium text-slate-600">No mock tests recorded yet</p>
              <p className="text-xs text-slate-500 mt-1">
                Log your first TCS, Deloitte, or Infosys mock to see your score trend.
              </p>
              <button
                onClick={() => onNavigate('mocks')}
                className="mt-3 px-3 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-medium"
              >
                Add Mock Test
              </button>
            </div>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', borderColor: '#CBD5E1', fontSize: '12px' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="scorePct"
                    name="Score %"
                    stroke="#1E3A8A"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy %"
                    stroke="#0D9488"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
