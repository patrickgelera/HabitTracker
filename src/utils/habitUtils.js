import { format, isToday, parseISO, differenceInDays, subDays } from 'date-fns';
import { DAYS } from '../constants/habits';

export const getTodayKey = () => format(new Date(), 'yyyy-MM-dd');

export const isHabitDueToday = (habit) => {
  const today = new Date().getDay(); // 0=Sun ... 6=Sat
  if (habit.frequency === 'daily') return true;
  if (habit.frequency === 'weekdays') return today >= 1 && today <= 5;
  if (habit.frequency === 'weekends') return today === 0 || today === 6;
  if (habit.frequency === 'custom') return habit.customDays?.includes(today);
  return true;
};

export const isHabitCompletedToday = (habitId, completions) => {
  const key = getTodayKey();
  return completions[key]?.includes(habitId) ?? false;
};

export const toggleCompletion = (habitId, completions) => {
  const key = getTodayKey();
  const todayCompletions = completions[key] ? [...completions[key]] : [];
  const idx = todayCompletions.indexOf(habitId);
  if (idx >= 0) {
    todayCompletions.splice(idx, 1);
  } else {
    todayCompletions.push(habitId);
  }
  return { ...completions, [key]: todayCompletions };
};

export const calculateStreak = (habitId, completions) => {
  let streak = 0;
  let date = new Date();

  // If not completed today, start checking from yesterday
  const todayKey = getTodayKey();
  const completedToday = completions[todayKey]?.includes(habitId);
  if (!completedToday) {
    date = subDays(date, 1);
  }

  while (true) {
    const key = format(date, 'yyyy-MM-dd');
    if (completions[key]?.includes(habitId)) {
      streak++;
      date = subDays(date, 1);
    } else {
      break;
    }
  }

  return streak;
};

export const getWeeklyProgress = (habitId, completions) => {
  const progress = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const key = format(date, 'yyyy-MM-dd');
    progress.push({
      date: format(date, 'EEE'),
      completed: completions[key]?.includes(habitId) ?? false,
    });
  }
  return progress;
};

export const getTodayCompletionRate = (habits, completions) => {
  const dueToday = habits.filter(isHabitDueToday);
  if (dueToday.length === 0) return 0;
  const completed = dueToday.filter((h) => isHabitCompletedToday(h.id, completions));
  return Math.round((completed.length / dueToday.length) * 100);
};
