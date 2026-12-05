import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useApp } from '../store/AppContext';

export const DataManagementView: React.FC = () => {
  const {
    data,
    exportJson,
    importJson,
    exportProgressCsv,
    exportMocksCsv,
    resetAllData,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const res = importJson(content);
      if (res.ok) {
        setImportStatus({
          type: 'success',
          message: 'Backup imported successfully. All trackers and progress restored.',
        });
      } else {
        setImportStatus({ type: 'error', message: res.error });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') return;
    resetAllData();
    setShowResetConfirm(false);
    setResetConfirmText('');
    setImportStatus({
      type: 'success',
      message: 'All progress reset to initial zeroed 25-day preparation state.',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Data &amp; Backup</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Everything is stored locally in your browser&apos;s LocalStorage. Export regular backups
          before clearing browser data.
        </p>
      </div>

      {/* Backup Status Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Backup Status
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-900">
            {data.lastBackupAt
              ? `Last JSON backup: ${new Date(data.lastBackupAt).toLocaleString()}`
              : 'No JSON backup exported yet'}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">
            Changes since last backup: <strong className="font-mono">{data.changesSinceBackup}</strong>
          </div>
        </div>
        <button
          onClick={exportJson}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] text-white text-sm font-semibold hover:bg-[#1E3A8A]/90"
        >
          <Download className="w-4 h-4" /> Export Full JSON Backup
        </button>
      </div>

      {importStatus && (
        <div
          className={`rounded-xl border p-4 flex items-center gap-2.5 text-sm ${
            importStatus.type === 'success'
              ? 'bg-teal-50 border-teal-200 text-teal-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          {importStatus.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" />
          )}
          <span>{importStatus.message}</span>
        </div>
      )}

      {/* Import / Export Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* JSON Import */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#1E3A8A]" /> Import JSON Backup
          </h3>
          <p className="text-xs text-slate-500">
            Restore a previously exported <code className="bg-slate-100 px-1 rounded">.json</code>{' '}
            backup file. This replaces your current LocalStorage state after validation.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Upload className="w-4 h-4" /> Choose Backup File (.json)
          </button>
        </div>

        {/* CSV Exports */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-teal-700" /> Export Spreadsheets (CSV)
          </h3>
          <p className="text-xs text-slate-500">
            Download clean CSV reports for Excel or Google Sheets covering all 7 subject trackers or
            your mock test history.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={exportProgressCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Topic Progress CSV
            </button>
            <button
              onClick={exportMocksCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" /> Mock Test Scores CSV
            </button>
          </div>
        </div>
      </div>

      {/* Danger Zone: Reset */}
      <div className="bg-white rounded-xl border border-rose-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-rose-900 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-rose-600" /> Reset All Progress
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Restores the preloaded 25-day schedule and subject topics with all completion values
              back to zero. Export a JSON backup first if you want to save your history.
            </p>
          </div>
          {!showResetConfirm && (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-4 py-2 rounded-lg border border-rose-300 text-rose-700 text-xs font-semibold hover:bg-rose-50"
            >
              Reset Data...
            </button>
          )}
        </div>

        {showResetConfirm && (
          <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 space-y-3">
            <p className="text-xs font-medium text-rose-900">
              Type <strong>RESET</strong> below to confirm clearing all completed tasks, topic
              scores, coding logs, mocks, mistakes, and timer sessions.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={resetConfirmText}
                onChange={(e) => setResetConfirmText(e.target.value)}
                placeholder="Type RESET"
                className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-sm"
              />
              <button
                disabled={resetConfirmText.trim().toUpperCase() !== 'RESET'}
                onClick={handleReset}
                className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold disabled:opacity-40"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => {
                  setShowResetConfirm(false);
                  setResetConfirmText('');
                }}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-white"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
