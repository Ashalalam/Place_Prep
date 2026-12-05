import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Calculator,
  CalendarDays,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Pause,
  PenTool,
  Play,
  Puzzle,
  Terminal,
  Timer,
  X,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { PageView } from '../types';
import { formatIsoDate, getPrepDayNumber } from '../utils/dateUtils';
import { computeDashboardStats } from '../utils/metrics';

interface LayoutProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  children: React.ReactNode;
}

interface NavItem {
  id: PageView;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const Layout: React.FC<LayoutProps> = ({ currentPage, onNavigate, children }) => {
  const {
    data,
    setSelectedDate,
    secondsLeft,
    isTimerRunning,
    startTimer,
    pauseTimer,
    exportJson,
    acknowledgeBackupReminder,
    backupBannerDismissed,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const stats = computeDashboardStats(data);
  const { statusLabel } = getPrepDayNumber(data.selectedDate);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const mainNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard Home', icon: LayoutDashboard },
    { id: 'schedule', label: '25-Day Schedule', icon: CalendarDays },
    { id: 'timer', label: 'Study Timer', icon: Timer },
  ];

  const subjectNav: NavItem[] = [
    { id: 'subject_quant', label: 'Quant + DI', icon: Calculator },
    { id: 'subject_reasoning', label: 'Logical Reasoning', icon: Puzzle },
    { id: 'subject_verbal', label: 'Verbal Ability', icon: MessageSquareText },
    { id: 'subject_writing', label: 'English Writing', icon: PenTool },
    { id: 'subject_java', label: 'Java & Pseudocode', icon: Terminal },
    { id: 'subject_dsa', label: 'DSA & Coding', icon: Code2 },
    { id: 'subject_core_cs', label: 'Core CS + MCQs', icon: Cpu },
  ];

  const reviewNav: NavItem[] = [
    { id: 'mocks', label: 'Mock Test Manager', icon: FileSpreadsheet },
    {
      id: 'mistakes',
      label: 'Mistake Notebook',
      icon: BookOpen,
      badge: stats.unresolvedMistakes > 0 ? stats.unresolvedMistakes : undefined,
    },
    { id: 'readiness', label: 'Placement Readiness', icon: Award },
    { id: 'data', label: 'Data & Backup', icon: Database },
  ];

  const handleNav = (id: PageView) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="mb-5">
      <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {title}
      </div>
      <div className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-[#1E3A8A] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`ml-2 px-1.5 py-0.5 text-[11px] font-semibold rounded-full ${
                    active ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );

  const showBackupReminder = data.changesSinceBackup >= 10 && !backupBannerDismissed;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-4 py-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#1E3A8A] flex items-center justify-center text-white shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900">PLACEMENT HQ</h1>
              <p className="text-[11px] text-slate-500 leading-tight">25-Day Sprint Tracker</p>
            </div>
          </div>
          <p className="mt-2.5 text-[11px] text-slate-500 italic leading-snug">
            "Your preparation. Your progress. Your placement journey."
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {renderNavSection('Workspace', mainNav)}
          {renderNavSection('7 Subject Trackers', subjectNav)}
          {renderNavSection('Performance & Data', reviewNav)}
        </nav>

        <div className="p-3 border-t border-slate-200 bg-slate-50/70">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
            <span className="font-medium">Overall Progress</span>
            <span className="font-mono font-semibold text-teal-700">
              {stats.overallCompletionPct}%
            </span>
          </div>
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-600 transition-all duration-300"
              style={{ width: `${stats.overallCompletionPct}%` }}
            />
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500 flex justify-between">
            <span>{stats.topicsCompleted}/{stats.totalTopics} topics</span>
            <span>{stats.totalStudyHours}h studied</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl z-10">
            <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1E3A8A] flex items-center justify-center text-white">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">PLACEMENT HQ</div>
                  <div className="text-[11px] text-slate-500">Dec 6 – Dec 30, 2026</div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {renderNavSection('Workspace', mainNav)}
              {renderNavSection('7 Subject Trackers', subjectNav)}
              {renderNavSection('Performance & Data', reviewNav)}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#1E3A8A]/10 text-[#1E3A8A]">
                    {statusLabel}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 hidden sm:inline">
                    {formatIsoDate(data.selectedDate)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Date selector */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                <CalendarDays className="w-4 h-4 text-slate-500" />
                <label htmlFor="active-date-input" className="sr-only">
                  Selected Preparation Date
                </label>
                <input
                  id="active-date-input"
                  type="date"
                  value={data.selectedDate}
                  min="2026-12-01"
                  max="2027-01-05"
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="bg-transparent text-xs sm:text-sm font-medium text-slate-700 focus:outline-none"
                />
              </div>

              {/* Mini Timer Control */}
              <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                <Clock className="w-4 h-4 text-[#1E3A8A]" />
                <button
                  onClick={() => handleNav('timer')}
                  className="font-mono text-xs sm:text-sm font-semibold text-slate-800 hover:text-[#1E3A8A]"
                  title="Open Study Timer"
                >
                  {mins}:{secs}
                </button>
                <button
                  onClick={isTimerRunning ? pauseTimer : startTimer}
                  className="p-1 rounded bg-[#1E3A8A] text-white hover:bg-[#1E3A8A]/90 transition-colors"
                  aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
                  title={isTimerRunning ? 'Pause timer' : 'Start timer'}
                >
                  {isTimerRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Backup Reminder Banner */}
        {showBackupReminder && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-2.5">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-amber-900">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  You have made <strong>{data.changesSinceBackup}</strong> updates since your last
                  backup. Export a JSON backup to keep your preparation log safe.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={exportJson}
                  className="px-3 py-1 rounded-md bg-amber-700 text-white font-medium hover:bg-amber-800 text-xs"
                >
                  Export JSON Now
                </button>
                <button
                  onClick={acknowledgeBackupReminder}
                  className="px-2 py-1 rounded-md text-amber-800 hover:bg-amber-100 text-xs"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main View */}
        <main className="flex-1 px-4 sm:px-6 py-6 pb-20 lg:pb-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>

        {/* Mobile Bottom Quick Nav */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-20 flex justify-around py-1.5 px-1">
          {[
            { id: 'dashboard' as PageView, label: 'Home', icon: LayoutDashboard },
            { id: 'schedule' as PageView, label: 'Schedule', icon: CalendarDays },
            { id: 'subject_dsa' as PageView, label: 'Coding', icon: Code2 },
            { id: 'mocks' as PageView, label: 'Mocks', icon: FileSpreadsheet },
            { id: 'timer' as PageView, label: 'Timer', icon: Timer },
          ].map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium ${
                  active ? 'text-[#1E3A8A]' : 'text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-medium text-slate-500"
          >
            <ChevronRight className="w-4 h-4" />
            <span>More</span>
          </button>
        </nav>
      </div>
    </div>
  );
};
