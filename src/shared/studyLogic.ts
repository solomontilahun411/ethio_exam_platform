export interface StreakDay {
  date: string;
  label: string;
  active: boolean;
}

export interface StudyStreakSummary {
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  activeDaysLast7: StreakDay[];
}

export interface DailyGoalProgress {
  target: number;
  completed: number;
  percent: number;
  goalMet: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDayKey(isoOrDate: string | Date): string | null {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function addUtcDays(dayKey: string, deltaDays: number): string {
  const ms = Date.parse(`${dayKey}T00:00:00.000Z`);
  return new Date(ms + deltaDays * DAY_MS).toISOString().slice(0, 10);
}

function getShortWeekday(dayKey: string): string {
  const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const d = new Date(`${dayKey}T00:00:00.000Z`);
  return names[d.getUTCDay()];
}

/**
 * Computes current study streak, longest historical streak, and last-7-day activity calendar.
 */
export function computeStudyStreak(
  activityTimestampsIso: string[],
  nowIso: string = new Date().toISOString(),
): StudyStreakSummary {
  const todayKey = toUtcDayKey(nowIso) ?? new Date().toISOString().slice(0, 10);
  const uniqueDays = new Set<string>();
  for (const ts of activityTimestampsIso) {
    const key = toUtcDayKey(ts);
    if (key && key <= todayKey) {
      uniqueDays.add(key);
    }
  }

  const studiedToday = uniqueDays.has(todayKey);

  // Current streak counts backwards from today if active today, else from yesterday.
  let currentStreak = 0;
  let cursor = studiedToday ? todayKey : addUtcDays(todayKey, -1);
  while (uniqueDays.has(cursor)) {
    currentStreak += 1;
    cursor = addUtcDays(cursor, -1);
  }

  // Longest consecutive streak across all recorded days.
  const sortedDays = Array.from(uniqueDays).sort();
  let longestStreak = 0;
  let run = 0;
  let prevDay: string | null = null;
  for (const day of sortedDays) {
    if (prevDay && addUtcDays(prevDay, 1) === day) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDay = day;
  }

  const activeDaysLast7: StreakDay[] = [];
  for (let offset = -6; offset <= 0; offset++) {
    const key = addUtcDays(todayKey, offset);
    activeDaysLast7.push({
      date: key,
      label: getShortWeekday(key),
      active: uniqueDays.has(key),
    });
  }

  return {
    currentStreak,
    longestStreak,
    studiedToday,
    activeDaysLast7,
  };
}

/**
 * Computes clamped progress percentage toward a student's daily question goal.
 */
export function computeDailyGoalProgress(
  questionsToday: number,
  dailyGoal: number,
): DailyGoalProgress {
  const target = Math.max(1, Math.min(200, Math.floor(dailyGoal || 10)));
  const completed = Math.max(0, Math.floor(questionsToday || 0));
  const percent = Math.min(100, Math.round((completed / target) * 100));
  return {
    target,
    completed,
    percent,
    goalMet: completed >= target,
  };
}
