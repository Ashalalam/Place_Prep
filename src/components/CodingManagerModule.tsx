import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Code2,
  ExternalLink,
  Library,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { PREPINSTA_BANK, PrepInstaTemplate } from '../data/codingBank';
import { CodingProblem, Difficulty } from '../types';
import { getTodayLocalIso } from '../utils/dateUtils';

const DSA_TOPIC_OPTIONS = [
  'Number programs',
  'Arrays',
  'Strings',
  'Searching',
  'Sorting',
  'HashMaps',
  'Frequency counting',
  'Two pointers',
  'Recursion',
  'Stack',
  'Queue',
  'Basic complexity analysis',
  'Other',
];

export const CodingManagerModule: React.FC = () => {
  const { data, addCodingProblem, updateCodingProblem, deleteCodingProblem } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [showPrepInstaModal, setShowPrepInstaModal] = useState(false);
  const [bankFilter, setBankFilter] = useState<'All' | 'PrepInsta Top 100' | 'PrepInsta Top 150'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSolved, setFilterSolved] = useState<'all' | 'solved' | 'unsolved'>('all');

  // Form state
  const [name, setName] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceCollection, setSourceCollection] = useState<
    'PrepInsta Top 100' | 'PrepInsta Top 150' | 'Custom'
  >('PrepInsta Top 100');
  const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
  const [topic, setTopic] = useState('Arrays');
  const [dateAttempted, setDateAttempted] = useState(data.selectedDate || getTodayLocalIso());
  const [solved, setSolved] = useState(false);
  const [timeTakenMinutes, setTimeTakenMinutes] = useState(20);
  const [attempts, setAttempts] = useState(1);
  const [approach, setApproach] = useState('');
  const [revisionRequired, setRevisionRequired] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const solvedCount = data.codingProblems.filter((p) => p.solved).length;
  const revisionCount = data.codingProblems.filter((p) => p.revisionRequired).length;

  const filteredProblems = data.codingProblems.filter((p) => {
    if (filterSolved === 'solved' && !p.solved) return false;
    if (filterSolved === 'unsolved' && p.solved) return false;
    if (
      searchQuery.trim() &&
      !p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !p.topic.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCodingProblem({
      name: name.trim(),
      sourceUrl: sourceUrl.trim(),
      sourceCollection,
      difficulty,
      topic,
      dateAttempted,
      solved,
      timeTakenMinutes: Math.max(0, Number(timeTakenMinutes) || 0),
      attempts: Math.max(1, Number(attempts) || 1),
      approach: approach.trim(),
      revisionRequired,
    });
    setName('');
    setSourceUrl('');
    setApproach('');
    setSolved(false);
    setRevisionRequired(false);
    setShowAddForm(false);
  };

  const handleAddFromBank = (item: PrepInstaTemplate) => {
    addCodingProblem({
      name: item.name,
      sourceUrl: item.sourceUrl,
      sourceCollection: item.sourceCollection,
      difficulty: item.difficulty,
      topic: item.topic,
      dateAttempted: data.selectedDate || getTodayLocalIso(),
      solved: false,
      timeTakenMinutes: 0,
      attempts: 0,
      approach: '',
      revisionRequired: false,
    });
  };

  const isAlreadyAdded = (probName: string) =>
    data.codingProblems.some((p) => p.name.toLowerCase() === probName.toLowerCase());

  const diffBadge = (d: Difficulty) => {
    if (d === 'Easy') return 'bg-emerald-50 text-emerald-700';
    if (d === 'Medium') return 'bg-amber-50 text-amber-700';
    return 'bg-rose-50 text-rose-700';
  };

  return (
    <div className="space-y-4">
      {/* Header & Summary */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              <Code2 className="w-4 h-4 text-emerald-700" /> Coding Problem Manager
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Solved: <strong className="text-teal-700">{solvedCount}</strong> /{' '}
              {data.codingProblems.length} logged &middot; Revision flagged:{' '}
              <strong className="text-amber-700">{revisionCount}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowPrepInstaModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Library className="w-3.5 h-3.5 text-[#1E3A8A]" />
              PrepInsta Top 100 / 150 Bank
            </button>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#1E3A8A]/90"
            >
              <Plus className="w-3.5 h-3.5" /> Add Coding Problem
            </button>
          </div>
        </div>

        {/* Add Problem Form */}
        {showAddForm && (
          <form
            onSubmit={handleSubmit}
            className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Problem Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Longest Substring Without Repeating Characters"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Source Set</label>
              <select
                value={sourceCollection}
                onChange={(e) =>
                  setSourceCollection(
                    e.target.value as 'PrepInsta Top 100' | 'PrepInsta Top 150' | 'Custom'
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
              >
                <option value="PrepInsta Top 100">PrepInsta Top 100</option>
                <option value="PrepInsta Top 150">PrepInsta Top 150</option>
                <option value="Custom">Custom / LeetCode / GFG</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Topic</label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
              >
                {DSA_TOPIC_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Source URL</label>
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Date Attempted
              </label>
              <input
                type="date"
                value={dateAttempted}
                onChange={(e) => setDateAttempted(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Time (m)</label>
                <input
                  type="number"
                  min={0}
                  value={timeTakenMinutes}
                  onChange={(e) => setTimeTakenMinutes(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Attempts</label>
                <input
                  type="number"
                  min={0}
                  value={attempts}
                  onChange={(e) => setAttempts(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Personal Approach / Complexity
              </label>
              <input
                type="text"
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
                placeholder="e.g., Sliding window + HashSet O(n) time, O(k) space"
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
            <div className="flex items-center gap-4 pt-4">
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={solved}
                  onChange={(e) => setSolved(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600"
                />
                Solved
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={revisionRequired}
                  onChange={(e) => setRevisionRequired(e.target.checked)}
                  className="rounded border-slate-300 text-amber-600"
                />
                Revise
              </label>
            </div>
            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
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
                Save Problem
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search logged problems..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-sm"
            />
          </div>
          <div className="flex gap-1.5">
            {(['all', 'solved', 'unsolved'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterSolved(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                  filterSolved === status
                    ? 'bg-[#1E3A8A] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Problem List */}
      {filteredProblems.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-8 text-center">
          <Code2 className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No coding problems logged yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Add problems manually or pick from the PrepInsta Top 100 &amp; Top 150 bank.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredProblems.map((prob: CodingProblem) => {
            const isEditing = editingId === prob.id;
            return (
              <div
                key={prob.id}
                className="bg-white rounded-xl border border-slate-200 p-4 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => updateCodingProblem(prob.id, { solved: !prob.solved })}
                      className={`mt-0.5 p-1 rounded-md border ${
                        prob.solved
                          ? 'bg-teal-600 border-teal-600 text-white'
                          : 'bg-white border-slate-300 text-slate-300 hover:border-teal-500'
                      }`}
                      title={prob.solved ? 'Mark unsolved' : 'Mark solved'}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{prob.name}</span>
                        {prob.sourceUrl && (
                          <a
                            href={prob.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#1E3A8A] hover:underline inline-flex items-center gap-0.5 text-xs"
                          >
                            Link <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${diffBadge(
                            prob.difficulty
                          )}`}
                        >
                          {prob.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                          {prob.topic}
                        </span>
                        {prob.sourceCollection && (
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1E3A8A] font-medium">
                            {prob.sourceCollection}
                          </span>
                        )}
                        <span className="text-slate-500 font-mono">
                          {prob.dateAttempted} &middot; {prob.timeTakenMinutes}m &middot;{' '}
                          {prob.attempts} att.
                        </span>
                      </div>
                      {prob.approach && (
                        <p className="mt-1.5 text-xs text-slate-600">
                          <strong>Approach:</strong> {prob.approach}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        updateCodingProblem(prob.id, {
                          revisionRequired: !prob.revisionRequired,
                        })
                      }
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                        prob.revisionRequired
                          ? 'bg-amber-50 border-amber-300 text-amber-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className="w-3 h-3" />
                      {prob.revisionRequired ? 'Revise' : 'Flag'}
                    </button>
                    <button
                      onClick={() => setEditingId(isEditing ? null : prob.id)}
                      className="text-xs font-medium text-[#1E3A8A] hover:underline px-1.5"
                    >
                      {isEditing ? 'Done' : 'Edit'}
                    </button>
                    <button
                      onClick={() => deleteCodingProblem(prob.id)}
                      className="text-slate-400 hover:text-red-600 p-1"
                      title="Delete problem"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Time Taken (min)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={prob.timeTakenMinutes}
                        onChange={(e) =>
                          updateCodingProblem(prob.id, {
                            timeTakenMinutes: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Attempts
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={prob.attempts}
                        onChange={(e) =>
                          updateCodingProblem(prob.id, {
                            attempts: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-medium text-slate-600 mb-1">
                        Approach Notes
                      </label>
                      <input
                        type="text"
                        value={prob.approach}
                        onChange={(e) =>
                          updateCodingProblem(prob.id, { approach: e.target.value })
                        }
                        className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* PrepInsta Bank Modal */}
      {showPrepInstaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  PrepInsta Top 100 &amp; Top 150 Problem Bank
                </h3>
                <p className="text-xs text-slate-500">
                  Click Add to import any problem into your personal coding tracker (starts unsolved).
                </p>
              </div>
              <button
                onClick={() => setShowPrepInstaModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-slate-100 flex gap-2">
              {(['All', 'PrepInsta Top 100', 'PrepInsta Top 150'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setBankFilter(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                    bankFilter === tab
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
              {PREPINSTA_BANK.filter(
                (item) => bankFilter === 'All' || item.sourceCollection === bankFilter
              ).map((item) => {
                const added = isAlreadyAdded(item.name);
                return (
                  <div
                    key={item.name}
                    className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50 rounded-lg"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">{item.name}</div>
                      <div className="flex items-center gap-2 mt-1 text-xs">
                        <span className={`px-2 py-0.5 rounded font-medium ${diffBadge(item.difficulty)}`}>
                          {item.difficulty}
                        </span>
                        <span className="text-slate-600">{item.topic}</span>
                        <span className="text-[#1E3A8A] font-medium">{item.sourceCollection}</span>
                      </div>
                    </div>
                    <button
                      disabled={added}
                      onClick={() => handleAddFromBank(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                        added
                          ? 'bg-teal-50 text-teal-700 cursor-default'
                          : 'bg-[#1E3A8A] text-white hover:bg-[#1E3A8A]/90'
                      }`}
                    >
                      {added ? 'Added' : '+ Add'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
