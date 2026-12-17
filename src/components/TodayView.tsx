import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { LifeOSState, TabId } from '../types';
import { formatRussianDate, getGreeting, getTodayISO } from '../utils/dates';
import { PomodoroWidget } from './PomodoroWidget';

interface TodayViewProps {
  state: LifeOSState;
  setState: React.Dispatch<React.SetStateAction<LifeOSState>>;
  onNavigate: (tab: TabId) => void;
}

const MOOD_LABELS = ['Тяжело', 'Усталость', 'Спокойно', 'Хорошо', 'Отлично'];
const ENERGY_LABELS = ['Истощён', 'Низкая', 'Средняя', 'Бодро', 'На пике'];

export const TodayView: React.FC<TodayViewProps> = ({ state, setState, onNavigate }) => {
  const [now, setNow] = useState(() => new Date());
  const [editingFocus, setEditingFocus] = useState(false);
  const [focusDraft, setFocusDraft] = useState(state.dailyFocus);
  const [newPriorityText, setNewPriorityText] = useState('');

  useEffect(() => {
    setFocusDraft(state.dailyFocus);
  }, [state.dailyFocus]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000 * 30);
    return () => window.clearInterval(id);
  }, []);

  const todayIso = getTodayISO();
  const formattedDate = now.toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const formattedTime = now.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const saveFocus = () => {
    const trimmed = focusDraft.trim();
    setState((prev) => ({
      ...prev,
      dailyFocus: trimmed || 'Сохранять спокойный фокус и завершать начатое.',
    }));
    setEditingFocus(false);
  };

  const addPriority = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newPriorityText.trim();
    if (!text || state.priorities.length >= 3) return;
    setState((prev) => ({
      ...prev,
      priorities: [
        ...prev.priorities,
        { id: `pr-${Date.now()}`, text, done: false },
      ],
    }));
    setNewPriorityText('');
  };

  const togglePriority = (id: string) => {
    setState((prev) => ({
      ...prev,
      priorities: prev.priorities.map((p) =>
        p.id === id ? { ...p, done: !p.done } : p
      ),
    }));
  };

  const deletePriority = (id: string) => {
    setState((prev) => ({
      ...prev,
      priorities: prev.priorities.filter((p) => p.id !== id),
    }));
  };

  // Habits progress for today
  const totalHabits = state.habits.length;
  const completedHabitsToday = state.habits.filter((h) =>
    h.completedDates.includes(todayIso)
  ).length;
  const habitPct = totalHabits > 0 ? Math.round((completedHabitsToday / totalHabits) * 100) : 0;

  const toggleHabitToday = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(todayIso);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== todayIso)
            : [...h.completedDates, todayIso],
        };
      }),
    }));
  };

  // Upcoming deadlines from Учёба и Проекты
  const upcomingDeadlines = state.tasks
    .filter(
      (t) =>
        t.status !== 'done' &&
        (t.category === 'Учёба' || t.category === 'Проекты')
    )
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'))
    .slice(0, 4);

  const toggleTaskDone = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, status: t.status === 'done' ? 'todo' : 'done' } : t
      ),
    }));
  };

  // Today's mood & energy
  const todayMood = state.moodByDate[todayIso] ?? { mood: 0, energy: 0, note: '' };

  const updateMood = (patch: Partial<{ mood: number; energy: number; note: string }>) => {
    setState((prev) => {
      const current = prev.moodByDate[todayIso] ?? { mood: 0, energy: 0, note: '' };
      return {
        ...prev,
        moodByDate: {
          ...prev.moodByDate,
          [todayIso]: { ...current, ...patch },
        },
      };
    });
  };

  const prioritiesDoneCount = state.priorities.filter((p) => p.done).length;
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (habitPct / 100) * ringCircumference;

  return (
    <div className="space-y-6 animate-panel">
      {/* Greeting & Editable Daily Focus */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
            {getGreeting(now.getHours())}
          </h1>
          <div className="flex items-center gap-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
            <span className="capitalize">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-[#0F172A] dark:text-[#F1F5F9] font-medium">
              {formattedTime}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B]">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              Фокус дня
            </span>
            {!editingFocus && (
              <button
                type="button"
                onClick={() => setEditingFocus(true)}
                className="inline-flex items-center gap-1 text-xs text-[#6366F1] hover:text-[#5558E6] transition-colors whitespace-nowrap"
              >
                <Edit3 className="w-3 h-3" />
                <span>Изменить</span>
              </button>
            )}
          </div>

          {editingFocus ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveFocus();
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={focusDraft}
                onChange={(e) => setFocusDraft(e.target.value)}
                onBlur={saveFocus}
                autoFocus
                placeholder="Сформулируйте главный фокус на сегодня..."
                className="flex-1 px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#6366F1] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] text-white hover:bg-[#5558E6] transition-colors whitespace-nowrap shrink-0"
              >
                Сохранить
              </button>
            </form>
          ) : (
            <p
              onClick={() => setEditingFocus(true)}
              className="text-base text-[#0F172A] dark:text-[#F1F5F9] leading-relaxed cursor-pointer hover:text-[#6366F1] dark:hover:text-[#818CF8] transition-colors"
              title="Нажмите, чтобы отредактировать фокус дня"
            >
              «{state.dailyFocus}»
            </p>
          )}
        </div>
      </section>

      {/* Main 3 Priorities */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Главные 3 приоритета на сегодня
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Ключевые результаты, которые сделают день успешным
            </p>
          </div>
          <span className="text-sm font-mono tabular-nums font-medium text-[#6366F1]">
            {prioritiesDoneCount} / {Math.max(state.priorities.length, 3)}
          </span>
        </div>

        <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
          {state.priorities.length === 0 ? (
            <p className="py-4 text-sm text-[#64748B] dark:text-[#94A3B8]">
              Пока нет приоритетов. Добавьте до трёх главных задач ниже.
            </p>
          ) : (
            state.priorities.map((item, idx) => (
              <div
                key={item.id}
                className="py-3 flex items-center justify-between gap-3 group"
              >
                <button
                  type="button"
                  onClick={() => togglePriority(item.id)}
                  className="flex items-center gap-3 flex-1 text-left min-w-0"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all duration-150 ${
                      item.done
                        ? 'bg-[#10B981] border-[#10B981] text-white'
                        : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#6366F1]'
                    }`}
                  >
                    {item.done && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8] shrink-0">
                    0{idx + 1}
                  </span>
                  <span
                    className={`text-sm truncate transition-colors ${
                      item.done
                        ? 'line-through text-[#94A3B8] dark:text-[#64748B]'
                        : 'text-[#0F172A] dark:text-[#F1F5F9]'
                    }`}
                  >
                    {item.text}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => deletePriority(item.id)}
                  className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors opacity-80 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
                  aria-label="Удалить приоритет"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {state.priorities.length < 3 && (
          <form onSubmit={addPriority} className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B] flex gap-2">
            <input
              type="text"
              value={newPriorityText}
              onChange={(e) => setNewPriorityText(e.target.value)}
              placeholder={`Добавить приоритет (${state.priorities.length}/3)...`}
              className="flex-1 px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
            <button
              type="submit"
              disabled={!newPriorityText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] disabled:opacity-40 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Добавить</span>
            </button>
          </form>
        )}
      </section>

      {/* 4 Summary Widgets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Widget 1: Habits Progress Today */}
        <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                  <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      className="text-[#F1F5F9] dark:text-[#252B3B]"
                    />
                    <circle
                      cx="28"
                      cy="28"
                      r={ringRadius}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      className="transition-all duration-300"
                    />
                  </svg>
                  <span className="absolute text-xs font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                    {habitPct}%
                  </span>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                    Привычки за сегодня
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 font-mono tabular-nums">
                    Выполнено {completedHabitsToday} из {totalHabits}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('habits')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-[#5558E6] whitespace-nowrap shrink-0"
              >
                <span>Трекер</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 h-1.5 w-full bg-[#F1F5F9] dark:bg-[#0D0F14] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${habitPct}%` }}
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B] space-y-2">
            {state.habits.length === 0 ? (
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Нет активных привычек. Создайте первую во вкладке «Привычки».
              </p>
            ) : (
              state.habits.slice(0, 5).map((h) => {
                const done = h.completedDates.includes(todayIso);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHabitToday(h.id)}
                    className="w-full flex items-center justify-between gap-3 py-1 text-left group"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                          done
                            ? 'bg-[#10B981] border-[#10B981] text-white'
                            : 'border-[#CBD5E1] dark:border-[#334155] group-hover:border-[#6366F1]'
                        }`}
                      >
                        {done && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-xs truncate ${
                          done
                            ? 'text-[#64748B] dark:text-[#94A3B8] line-through'
                            : 'text-[#0F172A] dark:text-[#F1F5F9]'
                        }`}
                      >
                        {h.name}
                      </span>
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Widget 2: Upcoming Deadlines */}
        <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Ближайшие дедлайны
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                  Учёба и проекты
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-[#5558E6] whitespace-nowrap shrink-0"
              >
                <span>Все задачи</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                  Все учебные и проектные задачи закрыты
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
                {upcomingDeadlines.map((task) => {
                  const isOverdue = task.deadline && task.deadline < todayIso;
                  return (
                    <div
                      key={task.id}
                      className="py-2.5 flex items-start justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        className="flex items-start gap-2.5 text-left min-w-0 flex-1 group"
                      >
                        <span className="mt-0.5 w-4 h-4 rounded border border-[#CBD5E1] dark:border-[#334155] group-hover:border-[#10B981] shrink-0 flex items-center justify-center transition-colors" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                            {task.title}
                          </p>
                          <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                            <span>{task.category}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                task.priority === 'Высокий'
                                  ? 'text-[#EF4444]'
                                  : task.priority === 'Средний'
                                  ? 'text-[#F59E0B]'
                                  : ''
                              }
                            >
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      </button>

                      <span
                        className={`text-xs font-mono tabular-nums whitespace-nowrap shrink-0 ${
                          isOverdue
                            ? 'text-[#EF4444] font-medium'
                            : 'text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {formatRussianDate(task.deadline) || 'Без срока'}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Widget 3: Pomodoro Timer */}
        <PomodoroWidget />

        {/* Widget 4: Mood & Energy Tracker */}
        <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                  Настроение и энергия
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                  Самочувствие за сегодня
                </p>
              </div>
              {todayMood.mood > 0 && todayMood.energy > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#10B981]">
                  {todayMood.mood}/5 · {todayMood.energy}/5
                </span>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#64748B] dark:text-[#94A3B8]">Настроение</span>
                  <span className="text-[#0F172A] dark:text-[#F1F5F9] font-medium">
                    {todayMood.mood ? MOOD_LABELS[todayMood.mood - 1] : 'Не выбрано'}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => {
                    const active = todayMood.mood === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateMood({ mood: val })}
                        className={`py-2 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors ${
                          active
                            ? 'bg-[#6366F1] border-[#6366F1] text-white'
                            : 'bg-[#F8FAFC] dark:bg-[#0D0F14] border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#6366F1]/50'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#64748B] dark:text-[#94A3B8]">Уровень энергии</span>
                  <span className="text-[#0F172A] dark:text-[#F1F5F9] font-medium">
                    {todayMood.energy ? ENERGY_LABELS[todayMood.energy - 1] : 'Не выбрано'}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => {
                    const active = todayMood.energy === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateMood({ energy: val })}
                        className={`py-2 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors ${
                          active
                            ? 'bg-[#10B981] border-[#10B981] text-white'
                            : 'bg-[#F8FAFC] dark:bg-[#0D0F14] border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:border-[#10B981]/50'
                        }`}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B]">
            <input
              type="text"
              value={todayMood.note ?? ''}
              onChange={(e) => updateMood({ note: e.target.value })}
              placeholder="Короткая заметка о состоянии..."
              className="w-full px-3 py-2 text-xs rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
