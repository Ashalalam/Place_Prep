import React, { useState } from 'react';
import { Cpu, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getTodayLocalIso } from '../utils/dateUtils';

const SUB_SUBJECTS = ['OOPS', 'DBMS', 'OS', 'CN', 'Java'] as const;

export const TechMcqModule: React.FC = () => {
  const { data, addTechMcqSession, deleteTechMcqSession } = useApp();

  const [subSubject, setSubSubject] = useState<(typeof SUB_SUBJECTS)[number]>('OOPS');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(data.selectedDate || getTodayLocalIso());
  const [totalQuestions, setTotalQuestions] = useState(20);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [timeTakenMinutes, setTimeTakenMinutes] = useState(20);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const totalMcqs = data.techMcqSessions.reduce((acc, s) => acc + s.totalQuestions, 0);
  const totalCorrect = data.techMcqSessions.reduce((acc, s) => acc + s.correctAnswers, 0);
  const avgAcc = totalMcqs > 0 ? Math.round((totalCorrect / totalMcqs) * 100) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalQuestions <= 0) {
      setError('Total questions must be greater than 0.');
      return;
    }
    if (correctAnswers < 0 || correctAnswers > totalQuestions) {
      setError('Correct answers must be between 0 and total questions.');
      return;
    }
    setError('');
    addTechMcqSession({
      subSubject,
      topic: topic.trim() || `${subSubject} Mixed Practice`,
      date,
      totalQuestions: Number(totalQuestions),
      correctAnswers: Number(correctAnswers),
      timeTakenMinutes: Math.max(1, Number(timeTakenMinutes) || 1),
      notes: notes.trim(),
    });
    setTopic('');
    setNotes('');
    setCorrectAnswers(0);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#1E3A8A]" /> Technical MCQ Attempt Tracker
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Logged rounds: <strong>{data.techMcqSessions.length}</strong> &middot; Total MCQs:{' '}
            <strong className="font-mono">{totalMcqs}</strong> &middot; Overall Accuracy:{' '}
            <strong className="font-mono text-teal-700">{avgAcc}%</strong>
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Subject</label>
          <select
            value={subSubject}
            onChange={(e) => setSubSubject(e.target.value as (typeof SUB_SUBJECTS)[number])}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          >
            {SUB_SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Topic / Set</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g., DBMS Normalization & Joins"
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Attempted</label>
          <input
            type="number"
            min={1}
            value={totalQuestions}
            onChange={(e) => setTotalQuestions(Number(e.target.value))}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Correct</label>
          <input
            type="number"
            min={0}
            value={correctAnswers}
            onChange={(e) => setCorrectAnswers(Number(e.target.value))}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[11px] font-medium text-slate-600 mb-1">Time (min)</label>
          <input
            type="number"
            min={1}
            value={timeTakenMinutes}
            onChange={(e) => setTimeTakenMinutes(Number(e.target.value))}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2 lg:col-span-4">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Weak areas or tricky concepts noted..."
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1 rounded-md bg-[#1E3A8A] text-white text-xs font-semibold px-3 py-1.5 hover:bg-[#1E3A8A]/90"
        >
          <Plus className="w-3.5 h-3.5" /> Log MCQ Set
        </button>
        {error && <p className="sm:col-span-2 lg:col-span-6 text-xs text-red-600">{error}</p>}
      </form>

      {data.techMcqSessions.length === 0 ? (
        <div className="text-center py-4 text-xs text-slate-500">
          No MCQ practice sets logged yet. Record your first Core CS MCQ session above.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="px-3 py-2 font-semibold">Date</th>
                <th className="px-3 py-2 font-semibold">Subject</th>
                <th className="px-3 py-2 font-semibold">Topic</th>
                <th className="px-3 py-2 font-semibold">Score</th>
                <th className="px-3 py-2 font-semibold">Accuracy</th>
                <th className="px-3 py-2 font-semibold">Time</th>
                <th className="px-3 py-2 text-right font-semibold">Del</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.techMcqSessions.map((s) => {
                const acc =
                  s.totalQuestions > 0 ? Math.round((s.correctAnswers / s.totalQuestions) * 100) : 0;
                return (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono text-slate-600">{s.date}</td>
                    <td className="px-3 py-2 font-semibold text-slate-800">{s.subSubject}</td>
                    <td className="px-3 py-2 text-slate-700">
                      {s.topic}
                      {s.notes && <div className="text-[11px] text-slate-400">{s.notes}</div>}
                    </td>
                    <td className="px-3 py-2 font-mono">
                      {s.correctAnswers}/{s.totalQuestions}
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-teal-700">{acc}%</td>
                    <td className="px-3 py-2 font-mono text-slate-600">{s.timeTakenMinutes}m</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => deleteTechMcqSession(s.id)}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
