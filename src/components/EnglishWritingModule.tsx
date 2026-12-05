import React, { useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  CheckCircle2,
  Edit3,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { WritingExercise } from '../types';

export const EnglishWritingModule: React.FC = () => {
  const { data, updateWritingExercise, addWritingExercise, deleteWritingExercise } = useApp();
  const [selectedId, setSelectedId] = useState<string>(data.writingExercises[0]?.id ?? '');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Formal email writing');
  const [newPrompt, setNewPrompt] = useState('');
  const [newWordTarget, setNewWordTarget] = useState(150);
  const [savedToast, setSavedToast] = useState(false);

  const activeExercise: WritingExercise | undefined =
    data.writingExercises.find((w) => w.id === selectedId) ?? data.writingExercises[0];

  const completedCount = data.writingExercises.filter((w) => w.completed).length;
  const improvementList = data.writingExercises.filter((w) => w.needsImprovement);

  const countWords = (text: string) => {
    const trimmed = text.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newPrompt.trim()) return;
    addWritingExercise({
      title: newTitle.trim(),
      category: newCategory,
      prompt: newPrompt.trim(),
      content: '',
      feedback: '',
      needsImprovement: false,
      completed: false,
      wordCountTarget: Math.max(30, Number(newWordTarget) || 100),
      timeSpentMinutes: 0,
    });
    setNewTitle('');
    setNewPrompt('');
    setShowAddForm(false);
  };

  const handleManualSave = () => {
    if (!activeExercise) return;
    updateWritingExercise(activeExercise.id, { content: activeExercise.content });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  };

  return (
    <div className="space-y-5">
      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Writing Exercises Completed</div>
          <div className="mt-1 text-xl font-bold font-mono text-teal-700">
            {completedCount} / {data.writingExercises.length}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Needing Improvement</div>
          <div className="mt-1 text-xl font-bold font-mono text-amber-700">
            {improvementList.length}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Custom Exercise</div>
            <div className="text-xs text-slate-600 mt-0.5">Add new email or essay prompt</div>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <div className="sm:col-span-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">New Writing Exercise</h4>
            <button type="button" onClick={() => setShowAddForm(false)}>
              <X className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Client Follow-up Email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
              >
                <option>Formal email writing</option>
                <option>Professional email replies</option>
                <option>Essay writing</option>
                <option>Short paragraphs</option>
                <option>Passage summarization</option>
                <option>Sentence reconstruction</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Word Target</label>
              <input
                type="number"
                min={30}
                value={newWordTarget}
                onChange={(e) => setNewWordTarget(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-sm"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Prompt *</label>
            <textarea
              required
              rows={2}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Enter writing prompt instructions..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold"
            >
              Create Exercise
            </button>
          </div>
        </form>
      )}

      {/* Editor Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Exercise Selector */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70">
            <h3 className="text-sm font-semibold text-slate-900">Writing Exercises</h3>
          </div>
          <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
            {data.writingExercises.map((ex) => {
              const active = activeExercise?.id === ex.id;
              return (
                <button
                  key={ex.id}
                  onClick={() => setSelectedId(ex.id)}
                  className={`w-full text-left p-3.5 transition-colors ${
                    active ? 'bg-blue-50/80 border-l-4 border-l-[#1E3A8A]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
                      {ex.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {ex.needsImprovement && (
                        <span title="Needs improvement">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        </span>
                      )}
                      {ex.completed && (
                        <span title="Completed">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">{ex.title}</div>
                  <div className="mt-1 text-xs text-slate-500">
                    {countWords(ex.content)} / {ex.wordCountTarget} words
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Writing Editor */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-5">
          {!activeExercise ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Select or add a writing exercise to start drafting.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="inline-block px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[11px] font-semibold">
                    {activeExercise.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-1">
                    {activeExercise.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      updateWritingExercise(activeExercise.id, {
                        completed: !activeExercise.completed,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      activeExercise.completed
                        ? 'bg-teal-50 border-teal-300 text-teal-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeExercise.completed ? 'Completed' : 'Mark Completed'}
                  </button>
                  <button
                    onClick={() =>
                      updateWritingExercise(activeExercise.id, {
                        needsImprovement: !activeExercise.needsImprovement,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                      activeExercise.needsImprovement
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {activeExercise.needsImprovement ? 'Needs Improvement' : 'Flag Improvement'}
                  </button>
                  <button
                    onClick={() => deleteWritingExercise(activeExercise.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                    title="Delete exercise"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700">
                <strong className="text-slate-900">Prompt: </strong>
                {activeExercise.prompt}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Edit3 className="w-3.5 h-3.5" /> Your Response Draft
                  </label>
                  <span className="text-xs font-mono text-slate-500">
                    {countWords(activeExercise.content)} / {activeExercise.wordCountTarget} words
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={activeExercise.content}
                  onChange={(e) =>
                    updateWritingExercise(activeExercise.id, { content: e.target.value })
                  }
                  placeholder="Write your formal email, essay, or summary here... All edits auto-save to LocalStorage."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/20 focus:border-[#1E3A8A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Feedback & Self-Review Notes
                  </label>
                  <input
                    type="text"
                    value={activeExercise.feedback}
                    onChange={(e) =>
                      updateWritingExercise(activeExercise.id, { feedback: e.target.value })
                    }
                    placeholder="Grammar fixes, tone improvements, vocabulary notes..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Spent (min)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={activeExercise.timeSpentMinutes}
                    onChange={(e) =>
                      updateWritingExercise(activeExercise.id, {
                        timeSpentMinutes: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400">
                  {activeExercise.lastEdited
                    ? `Last saved: ${new Date(activeExercise.lastEdited).toLocaleTimeString()}`
                    : 'Not yet edited'}
                </span>
                <button
                  onClick={handleManualSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#1E3A8A]/90"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savedToast ? 'Saved!' : 'Save Draft'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
