import React, { useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import {
  DELOITTE_EXAM_DATE,
  DELOITTE_REVISION_DATE,
  TCS_EXAM_DATE,
  WEEK_LABELS,
} from '../data/schedule';
import { SUBJECTS, SUBJECT_LIST } from '../data/subjects';
import { SubjectId } from '../types';
import { formatIsoDate, formatMinutes, formatShortDate, formatTime12h } from '../utils/dateUtils';

export const ScheduleView: React.FC = () => {
  const {
    data,
    setSelectedDate,
    updateTimeBlock,
    toggleDailyTask,
    updateDailyTask,
    addDailyTask,
    deleteDailyTask,
  } = useApp();

  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [editingTimings, setEditingTimings] = useState(false);
  const [addingTaskDay, setAddingTaskDay] = useState<number | null>(null);
  const [newTaskSubject, setNewTaskSubject] = useState<SubjectId | 'revision'>('quant');
  const [newTaskTopic, setNewTaskTopic] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskTarget, setNewTaskTarget] = useState(15);
  const [newTaskMinutes, setNewTaskMinutes] = useState(45);
  const [newTaskTimeRange, setNewTaskTimeRange] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const activeWeek = WEEK_LABELS.find((w) => w.week === selectedWeek) ?? WEEK_LABELS[0];

  const daysInWeek: number[] = [];
  for (let d = activeWeek.startDay; d <= activeWeek.endDay; d++) {
    daysInWeek.push(d);
  }

  const getBlockText = (timeBlockId: string, customRange?: string) => {
    if (customRange) return customRange;
    const tb = data.timeBlocks.find((b) => b.id === timeBlockId);
    if (!tb) return 'Flexible';
    return `${formatTime12h(tb.startTime)} – ${formatTime12h(tb.endTime)}`;
  };

  const handleAddTaskSubmit = (e: React.FormEvent, dayNumber: number, date: string) => {
    e.preventDefault();
    if (!newTaskTopic.trim()) return;
    addDailyTask({
      dayNumber,
      date,
      timeBlockId: 'tb-revision',
      customTimeRange: newTaskTimeRange.trim() || undefined,
      subjectId: newTaskSubject,
      topic: newTaskTopic.trim(),
      description: newTaskDesc.trim() || 'Custom scheduled study task.',
      targetQuestions: Math.max(0, Number(newTaskTarget) || 0),
      estimatedMinutes: Math.max(5, Number(newTaskMinutes) || 30),
      completed: false,
      actualQuestionsSolved: 0,
      notes: '',
    });
    setNewTaskTopic('');
    setNewTaskDesc('');
    setNewTaskTimeRange('');
    setAddingTaskDay(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            25-Day Study Schedule
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Dec 6 – Dec 30, 2026 &middot; Preloaded daily blocks with editable timings
          </p>
        </div>
        <button
          onClick={() => setEditingTimings(!editingTimings)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 self-start"
        >
          <Clock className="w-4 h-4 text-[#1E3A8A]" />
          {editingTimings ? 'Close Time Block Editor' : 'Edit Daily Time Blocks'}
        </button>
      </div>

      {/* Editable Daily Time Blocks */}
      {editingTimings && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Daily Time Block Schedule</h3>
              <p className="text-xs text-slate-500">
                Customize your daily study timings. Changes immediately update across all 25 days.
              </p>
            </div>
            <button
              onClick={() => setEditingTimings(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.timeBlocks.map((tb) => (
              <div
                key={tb.id}
                className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div className="min-w-[160px]">
                  <div className="text-xs font-semibold text-slate-800">{tb.label}</div>
                  <div className="text-[11px] text-slate-500">
                    {formatTime12h(tb.startTime)} – {formatTime12h(tb.endTime)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={tb.startTime}
                    onChange={(e) => updateTimeBlock(tb.id, { startTime: e.target.value })}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                    aria-label={`${tb.label} start time`}
                  />
                  <span className="text-xs text-slate-400">to</span>
                  <input
                    type="time"
                    value={tb.endTime}
                    onChange={(e) => updateTimeBlock(tb.id, { endTime: e.target.value })}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono"
                    aria-label={`${tb.label} end time`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Week Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {WEEK_LABELS.map((wk) => {
          const weekTasks = data.dailyTasks.filter(
            (t) => t.dayNumber >= wk.startDay && t.dayNumber <= wk.endDay
          );
          const done = weekTasks.filter((t) => t.completed).length;
          const pct = weekTasks.length > 0 ? Math.round((done / weekTasks.length) * 100) : 0;
          const active = selectedWeek === wk.week;
          return (
            <button
              key={wk.week}
              onClick={() => setSelectedWeek(wk.week)}
              className={`text-left p-3.5 rounded-xl border transition-all ${
                active
                  ? 'bg-[#1E3A8A] border-[#1E3A8A] text-white shadow-xs'
                  : 'bg-white border-slate-200 hover:border-slate-300 text-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">{wk.title}</span>
                <span
                  className={`text-xs font-mono font-semibold ${
                    active ? 'text-teal-200' : 'text-teal-700'
                  }`}
                >
                  {pct}%
                </span>
              </div>
              <div className={`text-[11px] mt-1 ${active ? 'text-blue-100' : 'text-slate-500'}`}>
                {wk.range} &middot; {done}/{weekTasks.length} tasks
              </div>
            </button>
          );
        })}
      </div>

      {/* Days List */}
      <div className="space-y-4">
        {daysInWeek.map((dayNum) => {
          const dayTasks = data.dailyTasks.filter((t) => t.dayNumber === dayNum);
          const dayDate = dayTasks[0]?.date ?? `2026-12-${String(5 + dayNum).padStart(2, '0')}`;
          const doneCount = dayTasks.filter((t) => t.completed).length;
          const isCurrentSelected = data.selectedDate === dayDate;

          return (
            <div
              key={dayNum}
              className={`bg-white rounded-xl border ${
                isCurrentSelected ? 'border-[#1E3A8A] ring-1 ring-[#1E3A8A]/20' : 'border-slate-200'
              } overflow-hidden`}
            >
              <div className="px-4 sm:px-5 py-3.5 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="px-2.5 py-1 rounded-md bg-[#1E3A8A] text-white text-xs font-bold">
                    Day {dayNum}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatIsoDate(dayDate)}
                  </span>
                  {isCurrentSelected && (
                    <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[11px] font-semibold">
                      Active Date
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-600">
                    {doneCount}/{dayTasks.length} completed
                  </span>
                  {!isCurrentSelected && (
                    <button
                      onClick={() => setSelectedDate(dayDate)}
                      className="text-xs font-medium text-[#1E3A8A] hover:underline"
                    >
                      Set as Active Day
                    </button>
                  )}
                  <button
                    onClick={() => setAddingTaskDay(addingTaskDay === dayNum ? null : dayNum)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Task
                  </button>
                </div>
              </div>

              {addingTaskDay === dayNum && (
                <form
                  onSubmit={(e) => handleAddTaskSubmit(e, dayNum, dayDate)}
                  className="p-4 bg-blue-50/50 border-b border-blue-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
                >
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Subject
                    </label>
                    <select
                      value={newTaskSubject}
                      onChange={(e) => setNewTaskSubject(e.target.value as SubjectId | 'revision')}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {SUBJECT_LIST.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.shortName}
                        </option>
                      ))}
                      <option value="revision">Revision & Test</option>
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Topic *
                    </label>
                    <input
                      type="text"
                      required
                      value={newTaskTopic}
                      onChange={(e) => setNewTaskTopic(e.target.value)}
                      placeholder="e.g., Additional SQL practice"
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Target Qs
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={newTaskTarget}
                      onChange={(e) => setNewTaskTarget(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Est. Minutes
                    </label>
                    <input
                      type="number"
                      min={5}
                      value={newTaskMinutes}
                      onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-600 mb-1">
                      Custom Time
                    </label>
                    <input
                      type="text"
                      value={newTaskTimeRange}
                      onChange={(e) => setNewTaskTimeRange(e.target.value)}
                      placeholder="e.g., 8:00–8:45 PM"
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2 lg:col-span-5">
                    <input
                      type="text"
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      placeholder="Short description..."
                      className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setAddingTaskDay(null)}
                      className="px-3 py-1.5 rounded-md text-xs text-slate-600 hover:bg-slate-200/60"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-[#1E3A8A] text-white text-xs font-medium"
                    >
                      Add
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-100">
                {dayTasks.map((task) => {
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
                    <div key={task.id} className="p-4 hover:bg-slate-50/50">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleDailyTask(task.id)}
                          aria-label={`Complete ${task.topic}`}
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
                                {getBlockText(task.timeBlockId, task.customTimeRange)}
                              </span>
                              <span className="text-xs text-slate-400">
                                ({formatMinutes(task.estimatedMinutes)})
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setEditingTaskId(isEditing ? null : task.id)}
                                className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline"
                              >
                                {isEditing ? (
                                  <>
                                    <Save className="w-3.5 h-3.5" /> Done
                                  </>
                                ) : (
                                  <>
                                    <Edit3 className="w-3.5 h-3.5" /> Edit
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => deleteDailyTask(task.id)}
                                className="text-slate-400 hover:text-red-600"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div
                            className={`mt-1 text-sm font-semibold ${
                              task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                            }`}
                          >
                            {task.topic}
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{task.description}</p>
                          <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-slate-500">
                            <span>
                              Target: <strong>{task.targetQuestions}</strong>
                            </span>
                            <span>
                              Solved:{' '}
                              <strong className="text-teal-700 font-mono">
                                {task.actualQuestionsSolved}
                              </strong>
                            </span>
                            {task.notes && <span className="italic">Note: {task.notes}</span>}
                          </div>

                          {isEditing && (
                            <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                              <div>
                                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                  Custom Time Label
                                </label>
                                <input
                                  type="text"
                                  value={task.customTimeRange ?? ''}
                                  placeholder="Default block"
                                  onChange={(e) =>
                                    updateDailyTask(task.id, {
                                      customTimeRange: e.target.value || undefined,
                                    })
                                  }
                                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                  Est. Minutes
                                </label>
                                <input
                                  type="number"
                                  min={5}
                                  value={task.estimatedMinutes}
                                  onChange={(e) =>
                                    updateDailyTask(task.id, {
                                      estimatedMinutes: Math.max(5, Number(e.target.value) || 5),
                                    })
                                  }
                                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                  Target / Actual Solved
                                </label>
                                <div className="flex gap-1.5">
                                  <input
                                    type="number"
                                    min={0}
                                    value={task.targetQuestions}
                                    onChange={(e) =>
                                      updateDailyTask(task.id, {
                                        targetQuestions: Math.max(0, Number(e.target.value) || 0),
                                      })
                                    }
                                    className="w-1/2 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                    title="Target questions"
                                  />
                                  <input
                                    type="number"
                                    min={0}
                                    value={task.actualQuestionsSolved}
                                    onChange={(e) =>
                                      updateDailyTask(task.id, {
                                        actualQuestionsSolved: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      })
                                    }
                                    className="w-1/2 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                                    title="Actual solved"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                                  Notes
                                </label>
                                <input
                                  type="text"
                                  value={task.notes}
                                  onChange={(e) =>
                                    updateDailyTask(task.id, { notes: e.target.value })
                                  }
                                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs"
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
            </div>
          );
        })}
      </div>

      {/* Post-Preparation Milestones */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-3">
          <CalendarCheck className="w-5 h-5 text-[#1E3A8A]" />
          <h3 className="text-base font-semibold text-slate-900">Post-Preparation Milestones</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              date: TCS_EXAM_DATE,
              title: 'TCS NQT Exam Day',
              detail: 'Primary assessment — stay calm, manage section timers carefully.',
              badge: 'bg-teal-50 text-teal-800 border-teal-200',
            },
            {
              date: DELOITTE_REVISION_DATE,
              title: 'Deloitte Final Revision',
              detail: 'Targeted review of Deloitte NLA aptitude, verbal, and CS MCQs.',
              badge: 'bg-blue-50 text-blue-800 border-blue-200',
            },
            {
              date: DELOITTE_EXAM_DATE,
              title: 'Deloitte NLA Exam Day',
              detail: 'Final target exam — apply steady accuracy across every round.',
              badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
            },
          ].map((m) => (
            <div key={m.date} className={`rounded-lg border p-3.5 ${m.badge}`}>
              <div className="text-xs font-mono font-semibold">{formatShortDate(m.date)}, 2026/27</div>
              <div className="text-sm font-bold mt-1">{m.title}</div>
              <p className="text-xs mt-1 opacity-90">{m.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
