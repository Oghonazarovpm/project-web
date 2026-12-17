import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { LifeOSState, ThemeMode } from '../types';
import { getTodayISO } from '../utils/dates';
import { Modal } from './Modal';

interface SettingsViewProps {
  state: LifeOSState;
  setTheme: (theme: ThemeMode) => void;
  onImport: (next: LifeOSState) => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  setTheme,
  onImport,
  onResetDemo,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmAction, setConfirmAction] = useState<'demo' | 'clear' | null>(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'success',
      message: 'Резервная копия успешно сохранена в JSON-файл.',
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<LifeOSState>;
        if (
          !parsed ||
          typeof parsed !== 'object' ||
          !Array.isArray(parsed.tasks) ||
          !Array.isArray(parsed.habits)
        ) {
          setFeedback({
            type: 'error',
            message: 'Файл не соответствует формату резервной копии LifeOS.',
          });
          return;
        }
        onImport({
          theme: parsed.theme === 'light' ? 'light' : 'dark',
          dailyFocus:
            typeof parsed.dailyFocus === 'string'
              ? parsed.dailyFocus
              : state.dailyFocus,
          priorities: Array.isArray(parsed.priorities) ? parsed.priorities : [],
          tasks: parsed.tasks,
          habits: parsed.habits,
          workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
          notes: Array.isArray(parsed.notes) ? parsed.notes : [],
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
          moodByDate:
            parsed.moodByDate && typeof parsed.moodByDate === 'object'
              ? parsed.moodByDate
              : {},
        });
        setFeedback({
          type: 'success',
          message: 'Данные успешно восстановлены из файла.',
        });
      } catch {
        setFeedback({
          type: 'error',
          message: 'Не удалось прочитать JSON-файл. Проверьте корректность файла.',
        });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const executeConfirmedAction = () => {
    if (confirmAction === 'demo') {
      onResetDemo();
      setFeedback({
        type: 'success',
        message: 'Демонстрационные данные восстановлены.',
      });
    } else if (confirmAction === 'clear') {
      onClearAll();
      setFeedback({
        type: 'success',
        message: 'Все данные очищены.',
      });
    }
    setConfirmAction(null);
  };

  return (
    <div className="max-w-3xl space-y-6 animate-panel">
      {feedback && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm ${
            feedback.type === 'success'
              ? 'bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]'
              : 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#EF4444]'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline underline-offset-2"
          >
            Скрыть
          </button>
        </div>
      )}

      {/* Appearance */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          Оформление
        </h2>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
          Выберите предпочитаемую цветовую тему интерфейса
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              state.theme === 'dark'
                ? 'border-[#6366F1] bg-[#6366F1]/8'
                : 'border-[#E2E8F0] dark:border-[#252B3B] hover:border-[#94A3B8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#0D0F14] text-[#F1F5F9] border border-[#252B3B]">
                <Moon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  Тёмная тема
                </div>
                <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Глубокий графит для фокуса
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-[#6366F1]">
              {state.theme === 'dark' ? 'Активна' : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-between p-4 rounded-xl border text-left transition-colors ${
              state.theme === 'light'
                ? 'border-[#6366F1] bg-[#6366F1]/8'
                : 'border-[#E2E8F0] dark:border-[#252B3B] hover:border-[#94A3B8]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                <Sun className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  Светлая тема
                </div>
                <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Чистая дневная палитра
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-[#6366F1]">
              {state.theme === 'light' ? 'Активна' : ''}
            </span>
          </button>
        </div>
      </section>

      {/* Data Backup */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          Резервное копирование
        </h2>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
          Все данные сохраняются локально в вашем браузере. Вы можете выгрузить полную копию в JSON или восстановить её на другом устройстве.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Экспорт в JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E] transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Импорт из JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="mt-5 pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8]">Задач</span>
            <div className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {state.tasks.length}
            </div>
          </div>
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8]">Привычек</span>
            <div className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {state.habits.length}
            </div>
          </div>
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8]">Заметок</span>
            <div className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {state.notes.length}
            </div>
          </div>
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8]">Операций</span>
            <div className="mt-0.5 text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              {state.transactions.length}
            </div>
          </div>
        </div>
      </section>

      {/* Reset & Clear */}
      <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-6">
        <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
          Управление данными
        </h2>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
          Восстановление стартового набора примеров или полная очистка рабочего пространства.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('demo')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Сбросить до демо-данных</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Очистить всё</span>
          </button>
        </div>
      </section>

      <Modal
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === 'demo'
            ? 'Сбросить до демо-данных?'
            : 'Очистить все данные?'
        }
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          {confirmAction === 'demo'
            ? 'Текущие задачи, привычки, заметки и финансовые записи будут заменены стартовым набором примеров.'
            : 'Все ваши задачи, приоритеты, привычки, тренировки, заметки и финансы будут удалены без возможности восстановления.'}
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmAction(null)}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#94A3B8]"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={executeConfirmedAction}
            className={`px-4 py-2 rounded-lg text-xs font-medium text-white transition-colors ${
              confirmAction === 'clear'
                ? 'bg-[#EF4444] hover:bg-[#DC2626]'
                : 'bg-[#6366F1] hover:bg-[#5558E6]'
            }`}
          >
            Подтвердить
          </button>
        </div>
      </Modal>
    </div>
  );
};
