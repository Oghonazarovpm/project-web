import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Edit2,
  Kanban,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  LifeOSState,
  Task,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '../types';
import { formatRussianDate, getTodayISO } from '../utils/dates';
import { Modal } from './Modal';

interface TasksViewProps {
  state: LifeOSState;
  setState: React.Dispatch<React.SetStateAction<LifeOSState>>;
}

const CATEGORIES: ('Все' | TaskCategory)[] = [
  'Все',
  'Учёба',
  'Проекты',
  'Личное',
  'Здоровье',
];

const TASK_CATEGORIES: TaskCategory[] = ['Учёба', 'Проекты', 'Личное', 'Здоровье'];
const PRIORITIES: TaskPriority[] = ['Высокий', 'Средний', 'Низкий'];

const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'todo', label: 'К выполнению' },
  { id: 'in_progress', label: 'В процессе' },
  { id: 'done', label: 'Готово' },
];

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  Высокий: 'text-[#EF4444]',
  Средний: 'text-[#F59E0B]',
  Низкий: 'text-[#64748B] dark:text-[#94A3B8]',
};

export const TasksView: React.FC<TasksViewProps> = ({ state, setState }) => {
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [categoryFilter, setCategoryFilter] = useState<'Все' | TaskCategory>('Все');
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState<TaskCategory>('Проекты');
  const [formPriority, setFormPriority] = useState<TaskPriority>('Средний');
  const [formDeadline, setFormDeadline] = useState(getTodayISO());
  const [formStatus, setFormStatus] = useState<TaskStatus>('todo');

  const todayIso = getTodayISO();

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (categoryFilter !== 'Все' && t.category !== categoryFilter) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.tasks, categoryFilter, searchQuery]);

  const openCreateModal = (initialStatus: TaskStatus = 'todo') => {
    setEditingTask(null);
    setFormTitle('');
    setFormDesc('');
    setFormCategory(categoryFilter === 'Все' ? 'Проекты' : categoryFilter);
    setFormPriority('Средний');
    setFormDeadline(getTodayISO());
    setFormStatus(initialStatus);
    setModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDesc(task.description);
    setFormCategory(task.category);
    setFormPriority(task.priority);
    setFormDeadline(task.deadline);
    setFormStatus(task.status);
    setModalOpen(true);
  };

  const saveTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    if (!title) return;

    if (editingTask) {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === editingTask.id
            ? {
                ...t,
                title,
                description: formDesc.trim(),
                category: formCategory,
                priority: formPriority,
                deadline: formDeadline,
                status: formStatus,
              }
            : t
        ),
      }));
    } else {
      const created: Task = {
        id: `t-${Date.now()}`,
        title,
        description: formDesc.trim(),
        category: formCategory,
        priority: formPriority,
        status: formStatus,
        deadline: formDeadline,
        createdAt: getTodayISO(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [created, ...prev.tasks],
      }));
    }
    setModalOpen(false);
  };

  const updateTaskStatus = (id: string, nextStatus: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)),
    }));
  };

  const cycleTaskStatus = (task: Task) => {
    const next: TaskStatus =
      task.status === 'todo'
        ? 'in_progress'
        : task.status === 'in_progress'
        ? 'done'
        : 'todo';
    updateTaskStatus(task.id, next);
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  };

  const statusLabel = (status: TaskStatus) => {
    if (status === 'todo') return 'К выполнению';
    if (status === 'in_progress') return 'В процессе';
    return 'Готово';
  };

  return (
    <div className="space-y-6 animate-panel">
      {/* Toolbar */}
      <div className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск задач по названию или описанию..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] dark:placeholder-[#64748B] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#0D0F14] rounded-lg border border-[#E2E8F0] dark:border-[#252B3B]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Список</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'kanban'
                    ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Канбан</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => openCreateModal('todo')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Новая задача</span>
            </button>
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#6366F1]/12 text-[#6366F1] dark:bg-[#6366F1]/20 dark:text-[#818CF8]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* View Content */}
      {viewMode === 'list' ? (
        <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                Задач по выбранным критериям не найдено.
              </p>
              <button
                type="button"
                onClick={() => openCreateModal('todo')}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] text-white hover:bg-[#5558E6] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Создать задачу</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
              {filteredTasks.map((task) => {
                const isDone = task.status === 'done';
                const isOverdue = !isDone && task.deadline && task.deadline < todayIso;
                return (
                  <div
                    key={task.id}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E]/60 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() =>
                          updateTaskStatus(task.id, isDone ? 'todo' : 'done')
                        }
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          isDone
                            ? 'bg-[#10B981] border-[#10B981] text-white'
                            : 'border-[#CBD5E1] dark:border-[#334155] hover:border-[#6366F1]'
                        }`}
                        aria-label={isDone ? 'Вернуть в работу' : 'Отметить выполненной'}
                      >
                        {isDone && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium ${
                            isDone
                              ? 'line-through text-[#94A3B8] dark:text-[#64748B]'
                              : 'text-[#0F172A] dark:text-[#F1F5F9]'
                          }`}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 line-clamp-1">
                            {task.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                          <span>{task.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className={PRIORITY_COLOR[task.priority]}>
                            {task.priority} приоритет
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums ${
                              isOverdue ? 'text-[#EF4444] font-medium' : ''
                            }`}
                          >
                            {task.deadline ? formatRussianDate(task.deadline) : 'Без срока'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 shrink-0 pl-8 sm:pl-0">
                      <button
                        type="button"
                        onClick={() => cycleTaskStatus(task)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap ${
                          task.status === 'done'
                            ? 'border-[#10B981]/30 text-[#10B981] bg-[#10B981]/8'
                            : task.status === 'in_progress'
                            ? 'border-[#6366F1]/30 text-[#6366F1] bg-[#6366F1]/8'
                            : 'border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                        title="Нажмите, чтобы переключить статус"
                      >
                        {statusLabel(task.status)}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditModal(task)}
                        className="p-1.5 rounded-md text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] transition-colors"
                        aria-label="Редактировать задачу"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        className="p-1.5 rounded-md text-[#64748B] dark:text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                        aria-label="Удалить задачу"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        /* Kanban View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            const isDragOver = dragOverColumn === col.id;
            return (
              <section
                key={col.id}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverColumn(col.id);
                }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverColumn(null);
                  if (draggedTaskId) {
                    updateTaskStatus(draggedTaskId, col.id);
                    setDraggedTaskId(null);
                  }
                }}
                className={`bg-white dark:bg-[#161A23] border rounded-xl p-4 transition-colors min-h-[260px] ${
                  isDragOver
                    ? 'border-[#6366F1] bg-[#6366F1]/5'
                    : 'border-[#E2E8F0] dark:border-[#252B3B]'
                }`}
              >
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E2E8F0] dark:border-[#252B3B]">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      {col.label}
                    </h3>
                    <span className="text-xs font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateModal(col.id)}
                    className="p-1 rounded-md text-[#64748B] dark:text-[#94A3B8] hover:text-[#6366F1] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] transition-colors"
                    aria-label={`Добавить задачу в "${col.label}"`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {colTasks.length === 0 ? (
                    <p className="py-8 text-center text-xs text-[#94A3B8] dark:text-[#64748B]">
                      Перетащите задачу сюда или создайте новую
                    </p>
                  ) : (
                    colTasks.map((task) => {
                      const nextStatus: TaskStatus =
                        col.id === 'todo'
                          ? 'in_progress'
                          : col.id === 'in_progress'
                          ? 'done'
                          : 'todo';
                      const isOverdue =
                        task.status !== 'done' && task.deadline && task.deadline < todayIso;

                      return (
                        <article
                          key={task.id}
                          draggable
                          onDragStart={() => setDraggedTaskId(task.id)}
                          onDragEnd={() => {
                            setDraggedTaskId(null);
                            setDragOverColumn(null);
                          }}
                          className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] hover:border-[#6366F1]/50 cursor-grab active:cursor-grabbing transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4
                              className={`text-sm font-medium leading-snug ${
                                task.status === 'done'
                                  ? 'line-through text-[#94A3B8] dark:text-[#64748B]'
                                  : 'text-[#0F172A] dark:text-[#F1F5F9]'
                              }`}
                            >
                              {task.title}
                            </h4>
                          </div>

                          {task.description && (
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1.5 line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          <div className="mt-3 pt-2.5 border-t border-[#E2E8F0] dark:border-[#252B3B] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] min-w-0 truncate">
                              <span>{task.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className={PRIORITY_COLOR[task.priority]}>
                                {task.priority}
                              </span>
                              {task.deadline && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span
                                    className={`font-mono tabular-nums ${
                                      isOverdue ? 'text-[#EF4444]' : ''
                                    }`}
                                  >
                                    {formatRussianDate(task.deadline)}
                                  </span>
                                </>
                              )}
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => updateTaskStatus(task.id, nextStatus)}
                                className="p-1 rounded text-[#64748B] hover:text-[#6366F1] transition-colors"
                                title={`Переместить в «${statusLabel(nextStatus)}»`}
                                aria-label={`Переместить в ${statusLabel(nextStatus)}`}
                              >
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(task)}
                                className="p-1 rounded text-[#64748B] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
                                aria-label="Редактировать"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTask(task.id)}
                                className="p-1 rounded text-[#64748B] hover:text-[#EF4444] transition-colors"
                                aria-label="Удалить"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Task Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Редактировать задачу' : 'Новая задача'}
      >
        <form onSubmit={saveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Название
            </label>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="Например: Завершить модуль аналитики"
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Описание
            </label>
            <textarea
              rows={3}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Детали, ссылки или критерии готовности..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Категория
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as TaskCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
              >
                {TASK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Приоритет
              </label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Дедлайн
              </label>
              <input
                type="date"
                value={formDeadline}
                onChange={(e) => setFormDeadline(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono focus:outline-none focus:border-[#6366F1]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Статус
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as TaskStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors"
            >
              {editingTask ? 'Сохранить изменения' : 'Создать задачу'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
