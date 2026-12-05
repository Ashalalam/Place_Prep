import React from 'react';
import { Award, Info } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { computeCompanyReadiness } from '../utils/metrics';

export const PlacementReadinessView: React.FC = () => {
  const { data } = useApp();

  const companies = ['TCS', 'Deloitte', 'Infosys'] as const;
  const reports = companies.map((c) => computeCompanyReadiness(data, c));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Placement Readiness</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Company-specific readiness derived strictly from your logged topic completion, coding
          problems, and mock test scores.
        </p>
      </div>

      {/* Transparency Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-700">
        <Info className="w-5 h-5 text-[#1E3A8A] shrink-0 mt-0.5" />
        <div>
          <strong className="text-slate-900">Measured Progress vs. Estimated Index:</strong> Every
          card below separates <em>Measured Facts</em> (exact syllabus counts, coding solved, and
          mock test averages) from the <em>Estimated Readiness Index</em>, which is calculated as:{' '}
          <span className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-blue-200">
            55% Weighted Topic Completion + 20% Coding Solved vs Target + 25% Company Mock Avg
          </span>
          .
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {reports.map((rep) => (
          <div
            key={rep.company}
            className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col"
          >
            <div className="p-5 border-b border-slate-200 bg-slate-50/60">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#1E3A8A]">
                    {rep.examDateLabel}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-0.5">{rep.title}</h3>
                </div>
                <Award className="w-6 h-6 text-[#1E3A8A]" />
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    Estimated Readiness Index
                  </span>
                  <span className="text-2xl font-bold font-mono text-teal-700">
                    {rep.estimatedReadinessPct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 transition-all duration-300"
                    style={{ width: `${rep.estimatedReadinessPct}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4 flex-1">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Measured Inputs (Actual Data)
                </h4>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Syllabus Topics</div>
                    <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                      {rep.measuredTopicsDone}/{rep.measuredTopicsTotal} (
                      {rep.measuredTopicCompletionPct}%)
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Coding Solved</div>
                    <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                      {rep.measuredCodingSolved} / {rep.measuredCodingTarget} target
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">{rep.company} Mock Avg</div>
                    <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                      {rep.measuredMockAvgPct !== null
                        ? `${rep.measuredMockAvgPct}% (${rep.measuredMocksCount} mocks)`
                        : 'No mocks yet'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Mock Accuracy</div>
                    <div className="font-mono font-bold text-slate-900 text-sm mt-0.5">
                      {rep.measuredMockAccuracyPct !== null
                        ? `${rep.measuredMockAccuracyPct}%`
                        : '—'}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Subject Weight Breakdown
                </h4>
                <div className="space-y-2.5">
                  {rep.subjectBreakdown.map((sb) => (
                    <div key={sb.subjectId}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium text-slate-700">
                          {sb.label}{' '}
                          <span className="text-slate-400">
                            ({Math.round(sb.weight * 100)}%)
                          </span>
                        </span>
                        <span className="font-mono text-slate-700">
                          {sb.completed}/{sb.total} ({sb.pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1E3A8A]"
                          style={{ width: `${sb.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
