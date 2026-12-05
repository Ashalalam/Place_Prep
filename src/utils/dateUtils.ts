import {
  DELOITTE_EXAM_DATE,
  PREP_END_DATE,
  PREP_START_DATE,
  TCS_EXAM_DATE,
  TOTAL_PREP_DAYS,
} from '../data/schedule';

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatIsoDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(iso: string): string {
  const dt = parseIsoDate(iso);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function diffDays(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split('-').map(Number);
  const [y2, m2, d2] = toIso.split('-').map(Number);
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / (1000 * 60 * 60 * 24));
}

export function getPrepDayNumber(selectedDate: string): {
  dayNumber: number | null;
  statusLabel: string;
  clampedDay: number;
} {
  const delta = diffDays(PREP_START_DATE, selectedDate) + 1;
  if (delta < 1) {
    const daysUntilStart = 1 - delta;
    return {
      dayNumber: null,
      statusLabel: `Pre-Prep (${daysUntilStart}d before Day 1)`,
      clampedDay: 1,
    };
  }
  if (delta > TOTAL_PREP_DAYS) {
    if (selectedDate === TCS_EXAM_DATE) {
      return { dayNumber: null, statusLabel: 'TCS NQT Exam Day', clampedDay: 25 };
    }
    if (selectedDate === '2027-01-01') {
      return { dayNumber: null, statusLabel: 'Deloitte Final Revision', clampedDay: 25 };
    }
    if (selectedDate === DELOITTE_EXAM_DATE) {
      return { dayNumber: null, statusLabel: 'Deloitte NLA Exam Day', clampedDay: 25 };
    }
    return { dayNumber: null, statusLabel: 'Post-Preparation Phase', clampedDay: 25 };
  }
  return {
    dayNumber: delta,
    statusLabel: `Day ${delta} of ${TOTAL_PREP_DAYS}`,
    clampedDay: delta,
  };
}

export function getCountdownLabel(fromIso: string, targetIso: string): string {
  const days = diffDays(fromIso, targetIso);
  if (days > 1) return `${days} days left`;
  if (days === 1) return 'Tomorrow (1 day left)';
  if (days === 0) return 'Exam Day Today';
  return `${Math.abs(days)}d ago`;
}

export function getTodayLocalIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDefaultSelectedDate(): string {
  const today = getTodayLocalIso();
  if (today >= PREP_START_DATE && today <= PREP_END_DATE) {
    return today;
  }
  // If before Dec 6, 2026 (like Dec 5, 2026) or after, default to Dec 6, 2026 or today?
  // Prompt: "Use December 6, 2026 as the scheduled preparation start and correctly calculate the day number from the selected date."
  // Defaulting to today if within Dec 6 - Dec 30, otherwise Dec 6, 2026 makes Day 1 immediately visible and testable, while letting the user pick any date (including Dec 5, Dec 6..30, Dec 31, Jan 1-2).
  if (today < PREP_START_DATE) {
    return PREP_START_DATE;
  }
  return PREP_END_DATE;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

export function formatMinutes(totalMins: number): string {
  if (totalMins <= 0) return '0m';
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}
