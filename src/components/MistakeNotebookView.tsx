import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { SUBJECTS, SUBJECT_LIST } from '../data/subjects';
import { MistakeEntry, SubjectId } from '../types';
import { getTodayLocalIso } from '../utils/dateUtils';

export const MistakeNotebookView: React.FC = () => {
  const { data, addMistake, updateMistake, deleteMistake, toggleMistakeResolved } = useApp();

  const [filterStatus, setFilterStatus] = useState<'all' | 'unresolved' | 'resolved'>('all');
  const [filterSubject, setFilterSubject] = useState<'all' | SubjectId>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [questionOrTopic, setQuestionOrTopic] = useState('');
  const [subjectId, setSubjectId] = useState<SubjectId>('quant');
  const [whatWentWrong, setWhatWentWrong] = useState('');
  const [correctConcept, setCorrectConcept] = useState('');
  const [revisionDate, setRevisionDate] = useState(data.selectedDate || getTodayLocalIso());
  const [resolved, setResolved] = useState(false);

  const resetForm = () => {
    setQuestionOrTopic('');
    setSubjectId('quant');
    setWhatWentWrong('');
    setCorrectConcept('');
    setRevisionDate(data.selectedDate || getTodayLocalIso());
    setResolved(false);
    setEditingId(null);
  };

  const handleEdit = (m: MistakeEntry) => {
    setEditingId(m.id);
    setQuestionOrTopic(m.questionOrTopic);
    setSubjectId(m.subjectId);
    setWhatWentWrong(m.whatWentWrong);
    setCorrectConcept(m.correctConcept);
    setRevisionDate(m.revisionDate);
    setResolved(m.resolved);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionOrTopic.trim() || !whatWentWrong.trim() || !correctConcept.trim()) return;

    if (editingId) {
      updateMistake(editingId, {
        questionOrTopic: questionOrTopic.trim(),
        subjectId,
        whatWentWrong: whatWentWrong.trim(),
        correctConcept: correctConcept.trim(),
        revisionDate,
        resolved,
      });
    } else {
      addMistake({
        questionOrTopic: questionOrTopic.trim(),
        subjectId,
        whatWentWrong: whatWentWrong.trim(),
        correctConcept: correctConcept.trim(),
        revisionDate,
        resolved,
      });
    }
    resetForm();
    setShowForm(false);
  };

  const filtered = data.mistakes.filter((m) => {
    if (filterStatus === 'unresolved' && m.resolved) return false;
    if (filterStatus === 'resolved' && !m.resolved) return false;
    if (filterSubject !== 'all' && m.subjectId !== filterSubject) return false;
    return true;
  });

  const unresolvedCount = data.mistakes.filter((m) => !m.resolved).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Revision &amp; Mistake Notebook
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Capture mistakes from practice sets &amp; mocks. Unresolved entries appear on your
            Dashboard Home.
          </p>
        </div>
        <button
          onClick={() => {
            if (showForm) {
              resetForm();
              setShowForm(false);
            } else {
              resetForm();
              setShowForm(true);
            }
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E3A8A]/90 self-start"
        >
          <Plus className="w-4 h-4" />
          {showForm ? 'Close Form' : 'Log Mistake'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Total Logged</div>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900">
            {data.mistakes.length}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-amber-200 p-4">
          <div className="text-xs font-medium text-amber-800">Unresolved (Active Revision)</div>
          <div className="mt-1 text-2xl font-bold font-mono text-amber-700">{unresolvedCount}</div>
        </div>
        <div className="bg-white rounded-xl border border-teal-200 p-4">
          <div className="text-xs font-medium text-teal-800">Resolved</div>
          <div className="mt-1 text-2xl font-bold font-mono text-teal-700">
            {data.mistakes.length - unresolvedCount}
          </div>
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-3"
        >
          <h3 className="text-base font-semibold text-slate-900">
            {editingId ? 'Edit Mistake Entry' : 'Add Mistake Entry'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Question or Topic *
              </label>
              <input
                type="text"
                required
                value={questionOrTopic}
                onChange={(e) => setQuestionOrTopic(e.target.value)}
                placeholder="e.g., Conditional Probability / SQL Left Join NULL filter"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value as SubjectId)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.shortName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                What Went Wrong *
              </label>
              <textarea
                required
                rows={3}
                value={whatWentWrong}
                onChange={(e) => setWhatWentWrong(e.target.value)}
                placeholder="Describe the conceptual gap, careless error, or edge case missed..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Correct Concept / Fix *
              </label>
              <textarea
                required
                rows={3}
                value={correctConcept}
                onChange={(e) => setCorrectConcept(e.target.value)}
                placeholder="Write the exact rule, formula, or pattern to remember..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Target Revision Date
                </label>
                <input
                  type="date"
                  value={revisionDate}
                  onChange={(e) => setRevisionDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 mt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={resolved}
                  onChange={(e) => setResolved(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600"
                />
                Mark Resolved
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="px-4 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold"
              >
                {editingId ? 'Save Changes' : 'Save Entry'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(['all', 'unresolved', 'resolved'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize ${
                filterStatus === st
                  ? 'bg-[#1E3A8A] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value as 'all' | SubjectId)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="all">All Subjects</option>
          {SUBJECT_LIST.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No mistake entries found</p>
          <p className="text-xs text-slate-500 mt-1">
            Whenever you get a question wrong in practice or mocks, log it here for targeted
            revision.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const subj = SUBJECTS[m.subjectId];
            return (
              <div
                key={m.id}
                className={`bg-white rounded-xl border p-4 ${
                  m.resolved ? 'border-slate-200 opacity-85' : 'border-amber-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${subj.badgeBg} ${subj.badgeText}`}
                    >
                      {subj.shortName}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        m.resolved ? 'bg-teal-50 text-teal-800' : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {m.resolved ? 'Resolved' : 'Unresolved'}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      Revise by: {m.revisionDate || 'Not set'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleMistakeResolved(m.id)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold border ${
                        m.resolved
                          ? 'bg-teal-50 border-teal-200 text-teal-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {m.resolved ? 'Resolved' : 'Mark Resolved'}
                    </button>
                    <button
                      onClick={() => handleEdit(m)}
                      className="p-1 text-slate-500 hover:text-[#1E3A8A]"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => deleteMistake(m.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h4 className="mt-2 text-sm font-bold text-slate-900">{m.questionOrTopic}</h4>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-2.5 rounded-lg bg-rose-50/60 border border-rose-100 text-slate-700">
                    <div className="font-semibold text-rose-800 mb-0.5">What Went Wrong</div>
                    {m.whatWentWrong}
                  </div>
                  <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100 text-slate-700">
                    <div className="font-semibold text-teal-800 mb-0.5">Correct Concept</div>
                    {m.correctConcept}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
