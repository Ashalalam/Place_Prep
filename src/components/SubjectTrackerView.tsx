import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Edit3,
  Plus,
  Search,
  Terminal,
  Trash2,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { SUBJECTS } from '../data/subjects';
import { Priority, RevisionStatus, SubjectId, TopicItem, TopicStatus } from '../types';
import { formatMinutes } from '../utils/dateUtils';
import { EnglishWritingModule } from './EnglishWritingModule';
import { CodingManagerModule } from './CodingManagerModule';
import { TechMcqModule } from './TechMcqModule';

interface SubjectTrackerViewProps {
  subjectId: SubjectId;
}

export const SubjectTrackerView: React.FC<SubjectTrackerViewProps> = ({ subjectId }) => {
  const { data, addTopic, updateTopic, deleteTopic } = useApp();
  const meta = SUBJECTS[subjectId];

  const [subTab, setSubTab] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | TopicStatus>('All');
  const [priorityFilter, setPriorityFilter] = useState<'All' | Priority>('All');
  const [revisionOnly, setRevisionOnly] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSubCategory, setNewSubCategory] = useState(
    subjectId === 'java' ? 'Java' : subjectId === 'core_cs' ? 'OOPS' : ''
  );
  const [newPriority, setNewPriority] = useState<Priority>('High');
  const [newTarget, setNewTarget] = useState(20);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  // Quick pseudocode logger state (for Java & Pseudocode subject)
  const [pseudoTopicId, setPseudoTopicId] = useState<string>('');
  const [pseudoAttemptedAdd, setPseudoAttemptedAdd] = useState<number>(10);
  const [pseudoCorrectAdd, setPseudoCorrectAdd] = useState<number>(0);
  const [pseudoError, setPseudoError] = useState<string>('');

  const subjectTopics = data.topics.filter((t) => t.subjectId === subjectId);

  const subCategories =
    subjectId === 'java'
      ? ['All', 'Java', 'Pseudocode']
      : subjectId === 'core_cs'
      ? ['All', 'OOPS', 'DBMS', 'OS', 'CN', 'Java']
      : [];

  const filteredTopics = subjectTopics.filter((t) => {
    if (subTab !== 'All' && t.subCategory !== subTab) return false;
    if (statusFilter !== 'All' && t.status !== statusFilter) return false;
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (revisionOnly && !t.markedForRevision) return false;
    if (search.trim() && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const completedCount = subjectTopics.filter((t) => t.status === 'Completed').length;
  const totalAttempted = subjectTopics.reduce((acc, t) => acc + t.attempted, 0);
  const totalCorrect = subjectTopics.reduce((acc, t) => acc + t.correct, 0);
  const overallAcc = totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;
  const totalTime = subjectTopics.reduce((acc, t) => acc + t.timeSpentMinutes, 0);
  const revisionFlaggedCount = subjectTopics.filter((t) => t.markedForRevision).length;

  // Pseudocode specific stats
  const pseudocodeTopics = subjectTopics.filter((t) => t.subCategory === 'Pseudocode');
  const pseudoAttempted = pseudocodeTopics.reduce((acc, t) => acc + t.attempted, 0);
  const pseudoCorrect = pseudocodeTopics.reduce((acc, t) => acc + t.correct, 0);
  const pseudoAcc = pseudoAttempted > 0 ? Math.round((pseudoCorrect / pseudoAttempted) * 100) : 0;

  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addTopic({
      subjectId,
      subCategory:
        subjectId === 'java' || subjectId === 'core_cs' ? newSubCategory : undefined,
      name: newName.trim(),
      priority: newPriority,
      status: 'Not Started',
      targetQuestions: Math.max(1, Number(newTarget) || 10),
      attempted: 0,
      correct: 0,
      timeSpentMinutes: 0,
      notes: '',
      revisionStatus: 'None',
      markedForRevision: false,
      isCustom: true,
    });
    setNewName('');
    setShowAddForm(false);
  };

  const handleQuickPseudoLog = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = pseudoTopicId || pseudocodeTopics[0]?.id;
    const topic = pseudocodeTopics.find((t) => t.id === targetId);
    if (!topic) return;
    if (pseudoAttemptedAdd <= 0) {
      setPseudoError('Questions attempted must be > 0.');
      return;
    }
    if (pseudoCorrectAdd < 0 || pseudoCorrectAdd > pseudoAttemptedAdd) {
      setPseudoError('Correct answers must be between 0 and attempted.');
      return;
    }
    setPseudoError('');
    updateTopic(topic.id, {
      attempted: topic.attempted + Number(pseudoAttemptedAdd),
      correct: topic.correct + Number(pseudoCorrectAdd),
      status: topic.status === 'Not Started' ? 'In Progress' : topic.status,
    });
    setPseudoCorrectAdd(0);
  };

  const priorityBadge = (p: Priority) => {
    if (p === 'High') return 'bg-rose-50 text-rose-700 border-rose-200';
    if (p === 'Medium') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  const statusBadge = (s: TopicStatus) => {
    if (s === 'Completed') return 'bg-teal-50 text-teal-800 border-teal-200';
    if (s === 'In Progress') return 'bg-blue-50 text-[#1E3A8A] border-blue-200';
    return 'bg-slate-100 text-slate-600 border-slate-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span
            className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${meta.badgeBg} ${meta.badgeText}`}
          >
            Subject Tracker
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">{meta.name}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{meta.description}</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E3A8A]/90 self-start"
        >
          <Plus className="w-4 h-4" /> Add Custom Topic
        </button>
      </div>

      {/* Subject Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Topics Completed</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900">
            {completedCount} / {subjectTopics.length}
          </div>
          <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600"
              style={{
                width: `${
                  subjectTopics.length > 0
                    ? Math.round((completedCount / subjectTopics.length) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Accuracy</div>
          <div className="mt-1 text-xl font-bold font-mono text-teal-700">{overallAcc}%</div>
          <div className="mt-0.5 text-xs text-slate-500">
            {totalCorrect}/{totalAttempted} correct
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Topic Time Logged</div>
          <div className="mt-1 text-xl font-bold font-mono text-slate-900">
            {formatMinutes(totalTime)}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Manual topic minutes</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Marked for Revision</div>
          <div className="mt-1 text-xl font-bold font-mono text-amber-700">
            {revisionFlaggedCount}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Topics flagged</div>
        </div>
      </div>

      {/* Specialized Module: Pseudocode Quick Logger for Java */}
      {subjectId === 'java' && (
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-700" /> Pseudocode Practice Quick Logger
              </h3>
              <p className="text-xs text-slate-500">
                Pseudocode total: <strong className="font-mono">{pseudoCorrect}</strong> /{' '}
                <strong className="font-mono">{pseudoAttempted}</strong> correct ({pseudoAcc}%
                accuracy)
              </p>
            </div>
          </div>
          <form
            onSubmit={handleQuickPseudoLog}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                Pseudocode Topic
              </label>
              <select
                value={pseudoTopicId || pseudocodeTopics[0]?.id || ''}
                onChange={(e) => setPseudoTopicId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              >
                {pseudocodeTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                + Attempted
              </label>
              <input
                type="number"
                min={1}
                value={pseudoAttemptedAdd}
                onChange={(e) => setPseudoAttemptedAdd(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-600 mb-1">
                + Correct
              </label>
              <input
                type="number"
                min={0}
                value={pseudoCorrectAdd}
                onChange={(e) => setPseudoCorrectAdd(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold hover:bg-[#1E3A8A]/90 h-[32px]"
            >
              Record Pseudocode Set
            </button>
          </form>
          {pseudoError && <p className="text-xs text-red-600 mt-2">{pseudoError}</p>}
        </div>
      )}

      {/* Specialized Modules */}
      {subjectId === 'writing' && <EnglishWritingModule />}
      {subjectId === 'dsa' && <CodingManagerModule />}
      {subjectId === 'core_cs' && <TechMcqModule />}

      {/* Add Custom Topic Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddTopic}
          className="bg-white rounded-xl border border-blue-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Custom Topic Name *
            </label>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="e.g., Boats & Streams / Dynamic Programming"
              className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          {(subjectId === 'java' || subjectId === 'core_cs') && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
              <select
                value={newSubCategory}
                onChange={(e) => setNewSubCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                {subCategories
                  .filter((c) => c !== 'All')
                  .map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as Priority)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Qs</label>
            <input
              type="number"
              min={1}
              value={newTarget}
              onChange={(e) => setNewTarget(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-5 flex justify-end gap-2">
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
              Add Topic
            </button>
          </div>
        </form>
      )}

      {/* Topic List Container */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Sub-tabs & Filters */}
        <div className="p-4 border-b border-slate-200 space-y-3">
          {subCategories.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {subCategories.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSubTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    subTab === tab
                      ? 'bg-[#1E3A8A] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter topics..."
                className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | TopicStatus)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="All">All Statuses</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as 'All' | Priority)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
            >
              <option value="All">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
            <button
              onClick={() => setRevisionOnly(!revisionOnly)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                revisionOnly
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" /> Revision Only
            </button>
          </div>
        </div>

        {/* Topics */}
        {filteredTopics.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No topics match your current filter.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTopics.map((topic: TopicItem) => {
              const acc =
                topic.attempted > 0 ? Math.round((topic.correct / topic.attempted) * 100) : 0;
              const isExpanded = expandedTopicId === topic.id;

              return (
                <div key={topic.id} className="p-4 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-[220px] flex-1">
                      <button
                        onClick={() =>
                          updateTopic(topic.id, {
                            status: topic.status === 'Completed' ? 'In Progress' : 'Completed',
                          })
                        }
                        className={`mt-0.5 p-1 rounded-md border transition-colors ${
                          topic.status === 'Completed'
                            ? 'bg-teal-600 border-teal-600 text-white'
                            : 'bg-white border-slate-300 text-slate-300 hover:border-teal-500'
                        }`}
                        title="Toggle Completed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">{topic.name}</span>
                          {topic.subCategory && (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                              {topic.subCategory}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${priorityBadge(
                              topic.priority
                            )}`}
                          >
                            {topic.priority}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${statusBadge(
                              topic.status
                            )}`}
                          >
                            {topic.status}
                          </span>
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                          <span>
                            Target: <strong className="text-slate-700">{topic.targetQuestions}</strong>
                          </span>
                          <span>
                            Attempted:{' '}
                            <strong className="font-mono text-slate-700">{topic.attempted}</strong>
                          </span>
                          <span>
                            Correct:{' '}
                            <strong className="font-mono text-teal-700">{topic.correct}</strong>
                          </span>
                          <span>
                            Accuracy:{' '}
                            <strong className="font-mono text-slate-800">{acc}%</strong>
                          </span>
                          <span>
                            Time:{' '}
                            <strong className="font-mono text-slate-700">
                              {formatMinutes(topic.timeSpentMinutes)}
                            </strong>
                          </span>
                          {topic.revisionStatus !== 'None' && (
                            <span className="text-amber-700 font-medium">
                              {topic.revisionStatus}
                            </span>
                          )}
                        </div>
                        {topic.notes && (
                          <p className="mt-1 text-xs text-slate-500 italic">{topic.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          updateTopic(topic.id, {
                            markedForRevision: !topic.markedForRevision,
                            revisionStatus: !topic.markedForRevision
                              ? 'Needs Revision'
                              : topic.revisionStatus === 'Needs Revision'
                              ? 'None'
                              : topic.revisionStatus,
                          })
                        }
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                          topic.markedForRevision
                            ? 'bg-amber-50 border-amber-300 text-amber-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        title="Mark for revision"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                        {topic.markedForRevision ? 'Marked' : 'Revise'}
                      </button>

                      <button
                        onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-[#1E3A8A] hover:bg-slate-50"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        {isExpanded ? 'Close' : 'Update'}
                      </button>

                      <button
                        onClick={() => deleteTopic(topic.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        title="Delete topic"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Editor */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-slate-200 bg-slate-50/70 rounded-lg p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Status
                        </label>
                        <select
                          value={topic.status}
                          onChange={(e) =>
                            updateTopic(topic.id, { status: e.target.value as TopicStatus })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Priority
                        </label>
                        <select
                          value={topic.priority}
                          onChange={(e) =>
                            updateTopic(topic.id, { priority: e.target.value as Priority })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Target Qs
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={topic.targetQuestions}
                          onChange={(e) =>
                            updateTopic(topic.id, {
                              targetQuestions: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Attempted
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={topic.attempted}
                          onChange={(e) => {
                            const att = Math.max(0, Number(e.target.value) || 0);
                            updateTopic(topic.id, {
                              attempted: att,
                              correct: Math.min(topic.correct, att),
                            });
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Correct
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={topic.attempted}
                          value={topic.correct}
                          onChange={(e) => {
                            const corr = Math.max(0, Number(e.target.value) || 0);
                            updateTopic(topic.id, {
                              correct: corr,
                              attempted: Math.max(topic.attempted, corr),
                            });
                          }}
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Time Spent (min)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={topic.timeSpentMinutes}
                          onChange={(e) =>
                            updateTopic(topic.id, {
                              timeSpentMinutes: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Revision Status
                        </label>
                        <select
                          value={topic.revisionStatus}
                          onChange={(e) =>
                            updateTopic(topic.id, {
                              revisionStatus: e.target.value as RevisionStatus,
                            })
                          }
                          className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 text-xs"
                        >
                          <option value="None">None</option>
                          <option value="Needs Revision">Needs Revision</option>
                          <option value="Revised">Revised</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-2 lg:col-span-5">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          Personal Notes
                        </label>
                        <input
                          type="text"
                          value={topic.notes}
                          placeholder="Formulas, shortcuts, edge cases, or mistakes to revisit..."
                          onChange={(e) => updateTopic(topic.id, { notes: e.target.value })}
                          className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
