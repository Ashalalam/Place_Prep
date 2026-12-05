import React, { useState } from 'react';
import { CheckCircle2, Clock, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { TIMER_PRESETS, useApp } from '../store/AppContext';
import { SUBJECTS, SUBJECT_LIST } from '../data/subjects';
import { SubjectId, TimerPreset } from '../types';
import { formatMinutes } from '../utils/dateUtils';
import { computeDashboardStats } from '../utils/metrics';

export const StudyTimerView: React.FC = () => {
  const {
    data,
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
  } = useApp();

  const [manualSubject, setManualSubject] = useState<SubjectId | 'revision'>('quant');
  const [manualMinutes, setManualMinutes] = useState<number>(30);
  const [manualDate, setManualDate] = useState<string>(data.selectedDate);
  const [manualNote, setManualNote] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  const stats = computeDashboardStats(data);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const totalPresetSeconds = TIMER_PRESETS[timerPreset].minutes * 60;
  const progressPct =
    totalPresetSeconds > 0
      ? Math.round(((totalPresetSeconds - secondsLeft) / totalPresetSeconds) * 100)
      : 0;

  const handleManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualMinutes < 1 || manualMinutes > 600) {
      setFormError('Enter a valid duration between 1 and 600 minutes.');
      return;
    }
    setFormError('');
    logManualSession({
      date: manualDate || data.selectedDate,
      subjectId: manualSubject,
      durationMinutes: Number(manualMinutes),
      mode: 'focus25',
      note: manualNote.trim() || 'Manual study session',
    });
    setManualNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Study Timer (Pomodoro)</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Focused sessions automatically update your Total Study Hours &middot; Current total:{' '}
          <strong className="text-slate-800">{stats.totalStudyHours}h</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Main Timer Card */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 flex flex-col items-center">
          {/* Preset Switcher */}
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {(Object.keys(TIMER_PRESETS) as TimerPreset[]).map((key) => {
              const info = TIMER_PRESETS[key];
              const active = timerPreset === key;
              return (
                <button
                  key={key}
                  onClick={() => setTimerPreset(key)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    active
                      ? info.isBreak
                        ? 'bg-teal-600 text-white'
                        : 'bg-[#1E3A8A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {info.label}
                </button>
              );
            })}
          </div>

          {/* Clock Display */}
          <div className="text-center my-2">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2 ${
                TIMER_PRESETS[timerPreset].isBreak
                  ? 'bg-teal-50 text-teal-800'
                  : 'bg-blue-50 text-[#1E3A8A]'
              }`}
            >
              {TIMER_PRESETS[timerPreset].isBreak ? 'Recovery Break' : 'Deep Focus Session'}
            </span>
            <div className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-slate-900">
              {mins}:{secs}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full max-w-md h-2 bg-slate-100 rounded-full overflow-hidden my-5">
            <div
              className={`h-full transition-all duration-500 ${
                TIMER_PRESETS[timerPreset].isBreak ? 'bg-teal-600' : 'bg-[#1E3A8A]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Subject & Note */}
          <div className="w-full max-w-md grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
              <select
                value={timerSubject}
                onChange={(e) => setTimerSubject(e.target.value as SubjectId | 'revision')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName}
                  </option>
                ))}
                <option value="revision">Revision & Timed Test</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Session Goal</label>
              <input
                type="text"
                value={timerNote}
                onChange={(e) => setTimerNote(e.target.value)}
                placeholder="e.g., 20 Quant percentage Qs"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={isTimerRunning ? pauseTimer : startTimer}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E3A8A]/90"
            >
              {isTimerRunning ? (
                <>
                  <Pause className="w-4 h-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" /> Start Timer
                </>
              )}
            </button>
            <button
              onClick={resetTimer}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            {!TIMER_PRESETS[timerPreset].isBreak && secondsLeft < totalPresetSeconds && (
              <button
                onClick={completeTimerEarly}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-semibold hover:bg-teal-700"
              >
                <CheckCircle2 className="w-4 h-4" /> Complete & Log
              </button>
            )}
          </div>
        </div>

        {/* Manual Study Log Form */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Plus className="w-4 h-4 text-[#1E3A8A]" />
            <h3 className="text-base font-semibold text-slate-900">Log Study Session Manually</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Studied offline or without the timer? Add your completed study block here.
          </p>

          <form onSubmit={handleManualLog} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Subject</label>
              <select
                value={manualSubject}
                onChange={(e) => setManualSubject(e.target.value as SubjectId | 'revision')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value="revision">Revision & Timed Test</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={manualMinutes}
                  onChange={(e) => setManualMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                <input
                  type="date"
                  value={manualDate}
                  onChange={(e) => setManualDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
              <input
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="What did you cover?"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
            </div>
            {formError && <p className="text-xs text-red-600">{formError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E3A8A]/90"
            >
              Add Study Session
            </button>
          </form>
        </div>
      </div>

      {/* Session History */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            <h3 className="text-base font-semibold text-slate-900">
              Logged Study Sessions ({data.studySessions.length})
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Timer total: {formatMinutes(stats.timerMinutes)}
          </span>
        </div>

        {data.studySessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No study sessions logged yet. Start the Pomodoro timer or add a manual session above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold">Subject</th>
                  <th className="px-4 py-3 font-semibold">Duration</th>
                  <th className="px-4 py-3 font-semibold">Notes</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.studySessions.map((s) => {
                  const subjName =
                    s.subjectId === 'revision'
                      ? 'Revision & Test'
                      : SUBJECTS[s.subjectId]?.shortName ?? s.subjectId;
                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.date}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{subjName}</td>
                      <td className="px-4 py-3 font-mono text-teal-700 font-semibold">
                        {formatMinutes(s.durationMinutes)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{s.note}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => deleteStudySession(s.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Delete session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
