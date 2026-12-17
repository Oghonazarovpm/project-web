import React, { useState } from 'react';
import { Check, Dumbbell, Flame, Plus, Trash2 } from 'lucide-react';
import { Habit, LifeOSState, WorkoutLog, WorkoutType } from '../types';
import {
  calculateStreak,
  formatRussianDate,
  getCurrentWeekDays,
  getTodayISO,
} from '../utils/dates';
import { Modal } from './Modal';

interface HabitsViewProps {
  state: LifeOSState;
  setState: React.Dispatch<React.SetStateAction<LifeOSState>>;
}

const WORKOUT_TYPES: WorkoutType[] = [
  'Силовая',
  'Бег',
  'Йога',
  'Велосипед',
  'Плавание',
  'Растяжка',
];

export const HabitsView: React.FC<HabitsViewProps> = ({ state, setState }) => {
  const [newHabitName, setNewHabitName] = useState('');
  const [workoutModalOpen, setWorkoutModalOpen] = useState(false);
  const [wDate, setWDate] = useState(getTodayISO());
  const [wType, setWType] = useState<WorkoutType>('Силовая');
  const [wDuration, setWDuration] = useState('45');
  const [wNote, setWNote] = useState('');

  const weekDays = getCurrentWeekDays();
  const todayIso = getTodayISO();

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newHabitName.trim();
    if (!name) return;
    const habit: Habit = {
      id: `h-${Date.now()}`,
      name,
      targetDays: 7,
      completedDates: [],
    };
    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, habit],
    }));
    setNewHabitName('');
  };

  const toggleHabitDay = (habitId: string, dateIso: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateIso);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateIso)
            : [...h.completedDates, dateIso],
        };
      }),
    }));
  };

  const deleteHabit = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== habitId),
    }));
  };

  const addWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    const entry: WorkoutLog = {
      id: `w-${Date.now()}`,
      date: wDate || todayIso,
      type: wType,
      durationMin: Math.max(5, Number(wDuration) || 30),
      note: wNote.trim(),
    };
    setState((prev) => ({
      ...prev,
      workouts: [entry, ...prev.workouts].sort((a, b) => b.date.localeCompare(a.date)),
    }));
    setWNote('');
    setWorkoutModalOpen(false);
  };

  const deleteWorkout = (id: string) => {
    setState((prev) => ({
      ...prev,
      workouts: prev.workouts.filter((w) => w.id !== id),
    }));
  };

  const totalWeeklyChecks = state.habits.reduce((acc, h) => {
    return acc + weekDays.filter((d) => h.completedDates.includes(d.iso)).length;
  }, 0);
  const maxWeeklyChecks = state.habits.length * 7;
  const weeklyRate =
    maxWeeklyChecks > 0 ? Math.round((totalWeeklyChecks / maxWeeklyChecks) * 100) : 0;

  return (
    <div className="space-y-6 animate-panel">
      {/* Weekly Habits Matrix */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Трекер привычек за неделю
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Недельное выполнение: <span className="font-mono tabular-nums text-[#10B981] font-medium">{weeklyRate}%</span>
            </p>
          </div>

          <form onSubmit={addHabit} className="flex gap-2">
            <input
              type="text"
              value={newHabitName}
              onChange={(e) => setNewHabitName(e.target.value)}
              placeholder="Новая привычка..."
              className="w-full sm:w-56 px-3 py-1.5 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
            <button
              type="submit"
              disabled={!newHabitName.trim()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-40 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Добавить</span>
            </button>
          </form>
        </div>

        {state.habits.length === 0 ? (
          <p className="py-8 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            Добавьте первую ежедневную привычку выше, чтобы отслеживать серию дней.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] dark:border-[#252B3B] text-left">
                  <th className="pb-3 pr-4 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Привычка
                  </th>
                  {weekDays.map((day) => (
                    <th
                      key={day.iso}
                      className="pb-3 px-1.5 text-center text-xs font-medium w-12"
                    >
                      <div
                        className={
                          day.isToday
                            ? 'text-[#6366F1] font-semibold'
                            : 'text-[#64748B] dark:text-[#94A3B8]'
                        }
                      >
                        {day.shortLabel}
                      </div>
                      <div
                        className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                          day.isToday
                            ? 'text-[#6366F1]'
                            : 'text-[#94A3B8] dark:text-[#64748B]'
                        }`}
                      >
                        {day.dayNum}
                      </div>
                    </th>
                  ))}
                  <th className="pb-3 pl-4 text-right text-xs font-medium text-[#64748B] dark:text-[#94A3B8] w-24">
                    Серия
                  </th>
                  <th className="pb-3 w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
                {state.habits.map((habit) => {
                  const streak = calculateStreak(habit.completedDates);
                  return (
                    <tr
                      key={habit.id}
                      className="hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E]/40 transition-colors"
                    >
                      <td className="py-3.5 pr-4 text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {habit.name}
                      </td>
                      {weekDays.map((day) => {
                        const checked = habit.completedDates.includes(day.iso);
                        return (
                          <td key={day.iso} className="py-3.5 px-1.5 text-center">
                            <button
                              type="button"
                              onClick={() => toggleHabitDay(habit.id, day.iso)}
                              aria-label={`${habit.name} — ${day.shortLabel}`}
                              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center border transition-all duration-150 ${
                                checked
                                  ? 'bg-[#10B981] border-[#10B981] text-white'
                                  : day.isToday
                                  ? 'border-[#6366F1]/60 bg-[#6366F1]/5 hover:border-[#6366F1]'
                                  : 'border-[#E2E8F0] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0D0F14] hover:border-[#94A3B8]'
                              }`}
                            >
                              {checked && <Check className="w-4 h-4 stroke-[2.5]" />}
                            </button>
                          </td>
                        );
                      })}
                      <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-end gap-1 text-xs font-mono tabular-nums font-medium ${
                            streak > 0
                              ? 'text-[#10B981]'
                              : 'text-[#64748B] dark:text-[#94A3B8]'
                          }`}
                        >
                          <Flame className="w-3.5 h-3.5" />
                          <span>{streak} дн.</span>
                        </span>
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteHabit(habit.id)}
                          className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                          aria-label="Удалить привычку"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Workout Mini-Log */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Журнал тренировок
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Всего записей: <span className="font-mono tabular-nums">{state.workouts.length}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setWDate(todayIso);
              setWorkoutModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Записать тренировку</span>
          </button>
        </div>

        {state.workouts.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
            Записей о тренировках пока нет.
          </p>
        ) : (
          <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
            {state.workouts.map((w) => (
              <div
                key={w.id}
                className="py-3.5 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 p-2 rounded-lg bg-[#F1F5F9] dark:bg-[#0D0F14] text-[#6366F1] shrink-0">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {w.type}
                      </span>
                      <span className="text-[#94A3B8]" aria-hidden="true">·</span>
                      <span className="text-xs font-mono tabular-nums text-[#10B981]">
                        {w.durationMin} мин
                      </span>
                      <span className="text-[#94A3B8]" aria-hidden="true">·</span>
                      <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                        {formatRussianDate(w.date)}
                      </span>
                    </div>
                    {w.note && (
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1 leading-relaxed">
                        {w.note}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteWorkout(w.id)}
                  className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors shrink-0"
                  aria-label="Удалить тренировку"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={workoutModalOpen}
        onClose={() => setWorkoutModalOpen(false)}
        title="Новая тренировка"
      >
        <form onSubmit={addWorkout} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Дата
              </label>
              <input
                type="date"
                required
                value={wDate}
                onChange={(e) => setWDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono focus:outline-none focus:border-[#6366F1]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Длительность (мин)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                required
                value={wDuration}
                onChange={(e) => setWDuration(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono tabular-nums focus:outline-none focus:border-[#6366F1]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Тип тренировки
            </label>
            <select
              value={wType}
              onChange={(e) => setWType(e.target.value as WorkoutType)}
              className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
            >
              {WORKOUT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Заметка
            </label>
            <textarea
              rows={3}
              value={wNote}
              onChange={(e) => setWNote(e.target.value)}
              placeholder="Упражнения, дистанция, пульс или ощущения..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B]">
            <button
              type="button"
              onClick={() => setWorkoutModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#94A3B8]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors"
            >
              Сохранить
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
