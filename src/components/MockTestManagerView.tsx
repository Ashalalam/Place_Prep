import React, { useState } from 'react';
import { Edit3, FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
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
import { CompanyTarget, MockTest } from '../types';
import { getTodayLocalIso } from '../utils/dateUtils';
import { getMockScoreSeries } from '../utils/metrics';

export const MockTestManagerView: React.FC = () => {
  const { data, addMockTest, updateMockTest, deleteMockTest } = useApp();

  const [companyFilter, setCompanyFilter] = useState<'All' | CompanyTarget>('All');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [company, setCompany] = useState<CompanyTarget>('TCS');
  const [testDate, setTestDate] = useState(data.selectedDate || getTodayLocalIso());
  const [section, setSection] = useState('Full Mock');
  const [totalQuestions, setTotalQuestions] = useState(65);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [incorrectAnswers, setIncorrectAnswers] = useState(0);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(65);
  const [timeTakenMinutes, setTimeTakenMinutes] = useState(90);
  const [weakTopics, setWeakTopics] = useState('');
  const [improvementNotes, setImprovementNotes] = useState('');
  const [error, setError] = useState('');

  const unattempted = Math.max(0, totalQuestions - correctAnswers - incorrectAnswers);
  const attempted = correctAnswers + incorrectAnswers;
  const computedAccuracy =
    attempted > 0 ? Number(((correctAnswers / attempted) * 100).toFixed(1)) : 0;

  const resetForm = () => {
    setCompany('TCS');
    setTestDate(data.selectedDate || getTodayLocalIso());
    setSection('Full Mock');
    setTotalQuestions(65);
    setCorrectAnswers(0);
    setIncorrectAnswers(0);
    setScore(0);
    setMaxScore(65);
    setTimeTakenMinutes(90);
    setWeakTopics('');
    setImprovementNotes('');
    setEditingId(null);
    setError('');
  };

  const handleEditClick = (m: MockTest) => {
    setEditingId(m.id);
    setCompany(m.company);
    setTestDate(m.testDate);
    setSection(m.section);
    setTotalQuestions(m.totalQuestions);
    setCorrectAnswers(m.correctAnswers);
    setIncorrectAnswers(m.incorrectAnswers);
    setScore(m.score);
    setMaxScore(m.maxScore);
    setTimeTakenMinutes(m.timeTakenMinutes);
    setWeakTopics(m.weakTopics);
    setImprovementNotes(m.improvementNotes);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalQuestions <= 0 || maxScore <= 0) {
      setError('Total questions and max score must be greater than 0.');
      return;
    }
    if (correctAnswers + incorrectAnswers > totalQuestions) {
      setError('Correct + Incorrect answers cannot exceed Total Questions.');
      return;
    }
    if (score < 0 || score > maxScore) {
      setError('Score must be between 0 and Max Score.');
      return;
    }
    setError('');

    const payload: Omit<MockTest, 'id'> = {
      company,
      testDate,
      section: section.trim() || 'Full Mock',
      totalQuestions: Number(totalQuestions),
      correctAnswers: Number(correctAnswers),
      incorrectAnswers: Number(incorrectAnswers),
      unattempted,
      score: Number(score),
      maxScore: Number(maxScore),
      accuracy: computedAccuracy,
      timeTakenMinutes: Math.max(1, Number(timeTakenMinutes) || 1),
      weakTopics: weakTopics.trim(),
      improvementNotes: improvementNotes.trim(),
    };

    if (editingId) {
      updateMockTest(editingId, payload);
    } else {
      addMockTest(payload);
    }
    resetForm();
    setShowForm(false);
  };

  const filteredMocks = data.mockTests.filter(
    (m) => companyFilter === 'All' || m.company === companyFilter
  );

  const chartSeries = getMockScoreSeries({
    ...data,
    mockTests: filteredMocks,
  });

  const avgScorePct =
    filteredMocks.length > 0
      ? Math.round(
          filteredMocks.reduce(
            (acc, m) => acc + (m.maxScore > 0 ? (m.score / m.maxScore) * 100 : 0),
            0
          ) / filteredMocks.length
        )
      : 0;

  const avgAccuracy =
    filteredMocks.length > 0
      ? Math.round(filteredMocks.reduce((acc, m) => acc + m.accuracy, 0) / filteredMocks.length)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Mock Test Manager</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Track TCS NQT, Deloitte NLA, Infosys, and custom timed simulations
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
          {showForm ? 'Close Form' : 'Record Mock Test'}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Mocks Completed</div>
          <div className="mt-1 text-2xl font-bold font-mono text-slate-900">
            {filteredMocks.length}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Average Score</div>
          <div className="mt-1 text-2xl font-bold font-mono text-[#1E3A8A]">{avgScorePct}%</div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Average Accuracy</div>
          <div className="mt-1 text-2xl font-bold font-mono text-teal-700">{avgAccuracy}%</div>
        </div>
      </div>

      {/* Add / Edit Mock Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-slate-200 p-5 space-y-4"
        >
          <h3 className="text-base font-semibold text-slate-900">
            {editingId ? 'Edit Mock Test Record' : 'Log New Mock Test'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Company</label>
              <select
                value={company}
                onChange={(e) => setCompany(e.target.value as CompanyTarget)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="TCS">TCS</option>
                <option value="Deloitte">Deloitte</option>
                <option value="Infosys">Infosys</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Test Date</label>
              <input
                type="date"
                value={testDate}
                onChange={(e) => setTestDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Section *</label>
              <input
                type="text"
                required
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g., Full NQT / Numerical + Reasoning / Coding"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Total Questions
              </label>
              <input
                type="number"
                min={1}
                value={totalQuestions}
                onChange={(e) => setTotalQuestions(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Correct Answers
              </label>
              <input
                type="number"
                min={0}
                value={correctAnswers}
                onChange={(e) => {
                  const val = Math.max(0, Number(e.target.value) || 0);
                  setCorrectAnswers(val);
                  setScore(val);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Incorrect Answers
              </label>
              <input
                type="number"
                min={0}
                value={incorrectAnswers}
                onChange={(e) => setIncorrectAnswers(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Unattempted (Auto)
              </label>
              <input
                type="number"
                readOnly
                value={unattempted}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Score</label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={score}
                onChange={(e) => setScore(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Max Score</label>
              <input
                type="number"
                min={1}
                value={maxScore}
                onChange={(e) => setMaxScore(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Accuracy % (Auto)
              </label>
              <input
                type="text"
                readOnly
                value={`${computedAccuracy}%`}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono text-teal-700 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Time Taken (min)
              </label>
              <input
                type="number"
                min={1}
                value={timeTakenMinutes}
                onChange={(e) => setTimeTakenMinutes(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Weak Topics</label>
              <input
                type="text"
                value={weakTopics}
                onChange={(e) => setWeakTopics(e.target.value)}
                placeholder="e.g., Probability, Seating Arrangements, SQL Joins"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Improvement Notes
              </label>
              <input
                type="text"
                value={improvementNotes}
                onChange={(e) => setImprovementNotes(e.target.value)}
                placeholder="e.g., Spent too long on DI table #2; skip and return later"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#1E3A8A] text-white text-xs font-semibold"
            >
              {editingId ? 'Save Changes' : 'Save Mock Test'}
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(['All', 'TCS', 'Deloitte', 'Infosys', 'Custom'] as const).map((comp) => (
          <button
            key={comp}
            onClick={() => setCompanyFilter(comp)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              companyFilter === comp
                ? 'bg-[#1E3A8A] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {comp}
          </button>
        ))}
      </div>

      {/* Charts */}
      {chartSeries.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-slate-900">Mock Score Trend (%)</h3>
            <p className="text-xs text-slate-500 mb-3">Chronological score percentage</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="scorePct"
                    name="Score %"
                    stroke="#1E3A8A"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-slate-900">Mock Accuracy Comparison (%)</h3>
            <p className="text-xs text-slate-500 mb-3">Accuracy percentage per test</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748B' }} unit="%" />
                  <Tooltip />
                  <Bar dataKey="accuracy" name="Accuracy %" fill="#0D9488" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Mock Test Records */}
      {filteredMocks.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center">
          <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">No mock tests recorded yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Click "Record Mock Test" above to log your scores, accuracy, and weak topics.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Company & Date</th>
                  <th className="px-4 py-3 font-semibold">Section</th>
                  <th className="px-4 py-3 font-semibold">Breakdown (C/I/U)</th>
                  <th className="px-4 py-3 font-semibold">Score</th>
                  <th className="px-4 py-3 font-semibold">Accuracy</th>
                  <th className="px-4 py-3 font-semibold">Weak Topics & Notes</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMocks.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-[#1E3A8A] text-xs font-semibold">
                        {m.company}
                      </span>
                      <div className="text-xs font-mono text-slate-500 mt-1">{m.testDate}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {m.section}
                      <div className="text-xs text-slate-400">{m.timeTakenMinutes} min</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      <span className="text-teal-700 font-semibold">{m.correctAnswers}</span> /{' '}
                      <span className="text-rose-600 font-semibold">{m.incorrectAnswers}</span> /{' '}
                      <span>{m.unattempted}</span>
                      <div className="text-[11px] text-slate-400">of {m.totalQuestions} Qs</div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-slate-900">
                      {m.score}/{m.maxScore}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-teal-700">
                      {m.accuracy}%
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">
                      {m.weakTopics && (
                        <div>
                          <strong className="text-slate-800">Weak:</strong> {m.weakTopics}
                        </div>
                      )}
                      {m.improvementNotes && (
                        <div className="text-slate-500 mt-0.5">{m.improvementNotes}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleEditClick(m)}
                          className="p-1 text-slate-500 hover:text-[#1E3A8A]"
                          title="Edit mock"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteMockTest(m.id)}
                          className="p-1 text-slate-400 hover:text-red-600"
                          title="Delete mock"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
