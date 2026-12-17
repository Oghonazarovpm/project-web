export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

/**
 * Returns the 7 days (Mon..Sun) of the current week.
 */
export function getCurrentWeekDays(): { iso: string; shortLabel: string; dayNum: number; isToday: boolean }[] {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = addDays(now, diffToMonday);
  const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
  const todayIso = toISODate(now);

  return labels.map((shortLabel, idx) => {
    const date = addDays(monday, idx);
    const iso = toISODate(date);
    return {
      iso,
      shortLabel,
      dayNum: date.getDate(),
      isToday: iso === todayIso,
    };
  });
}

/**
 * Calculates current streak (consecutive days ending today or yesterday).
 */
export function calculateStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  const set = new Set(completedDates);
  const today = new Date();
  const todayIso = toISODate(today);
  const yesterdayIso = toISODate(addDays(today, -1));

  let cursor: Date;
  if (set.has(todayIso)) {
    cursor = today;
  } else if (set.has(yesterdayIso)) {
    cursor = addDays(today, -1);
  } else {
    return 0;
  }

  let streak = 0;
  while (set.has(toISODate(cursor))) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function formatRussianDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const date = new Date(y, m - 1, d);
  const todayIso = getTodayISO();
  const tomorrowIso = toISODate(addDays(new Date(), 1));
  const yesterdayIso = toISODate(addDays(new Date(), -1));

  if (iso === todayIso) return 'Сегодня';
  if (iso === tomorrowIso) return 'Завтра';
  if (iso === yesterdayIso) return 'Вчера';

  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getGreeting(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Доброе утро';
  if (hour >= 12 && hour < 18) return 'Добрый день';
  if (hour >= 18 && hour < 23) return 'Добрый вечер';
  return 'Доброй ночи';
}
