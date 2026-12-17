import React, { useState } from 'react';
import {
  Activity,
  BookOpen,
  CheckSquare,
  LayoutDashboard,
  Moon,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react';
import { FinanceView } from './components/FinanceView';
import { HabitsView } from './components/HabitsView';
import { NotesView } from './components/NotesView';
import { SettingsView } from './components/SettingsView';
import { TasksView } from './components/TasksView';
import { TodayView } from './components/TodayView';
import { useLifeOSStore } from './hooks/useLifeOSStore';
import { TabId } from './types';

const NAV_ITEMS: {
  id: TabId;
  label: string;
  mobileLabel: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'today',
    label: 'Обзор дня',
    mobileLabel: 'Сегодня',
    title: 'Обзор дня',
    icon: LayoutDashboard,
  },
  {
    id: 'tasks',
    label: 'Задачи и проекты',
    mobileLabel: 'Задачи',
    title: 'Задачи и проекты',
    icon: CheckSquare,
  },
  {
    id: 'habits',
    label: 'Привычки и здоровье',
    mobileLabel: 'Привычки',
    title: 'Привычки и здоровье',
    icon: Activity,
  },
  {
    id: 'notes',
    label: 'Заметки',
    mobileLabel: 'Заметки',
    title: 'База знаний и заметки',
    icon: BookOpen,
  },
  {
    id: 'finance',
    label: 'Финансы',
    mobileLabel: 'Финансы',
    title: 'Финансы и бюджет',
    icon: Wallet,
  },
  {
    id: 'settings',
    label: 'Настройки',
    mobileLabel: 'Настройки',
    title: 'Настройки и данные',
    icon: Settings,
  },
];

export default function App() {
  const { state, setState, resetToDemo, clearAllData, importState } =
    useLifeOSStore();
  const [activeTab, setActiveTab] = useState<TabId>('today');

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0D0F14] text-[#0F172A] dark:text-[#F1F5F9] flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 md:sticky md:top-0 md:h-screen bg-white dark:bg-[#161A23] border-r border-[#E2E8F0] dark:border-[#252B3B]">
        <div className="h-14 px-5 flex items-center border-b border-[#E2E8F0] dark:border-[#252B3B]">
          <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] whitespace-nowrap">
            LifeOS
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#6366F1]/12 text-[#6366F1] dark:bg-[#6366F1]/18 dark:text-[#818CF8]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#E2E8F0] dark:border-[#252B3B]">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {state.theme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
              <span>{state.theme === 'dark' ? 'Тёмная тема' : 'Светлая тема'}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        {/* Top Bar */}
        <header className="h-14 px-4 sm:px-6 lg:px-8 bg-white dark:bg-[#161A23] md:bg-transparent md:dark:bg-transparent border-b border-[#E2E8F0] dark:border-[#252B3B] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="md:hidden font-display text-base font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] shrink-0">
              LifeOS
            </span>
            <span className="md:hidden text-[#94A3B8]" aria-hidden="true">
              /
            </span>
            <h1 className="text-sm sm:text-base font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
              {currentNav.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="md:hidden p-2 rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1D222E] transition-colors shrink-0"
            aria-label="Переключить тему"
          >
            {state.theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {activeTab === 'today' && (
            <TodayView
              state={state}
              setState={setState}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'tasks' && (
            <TasksView state={state} setState={setState} />
          )}
          {activeTab === 'habits' && (
            <HabitsView state={state} setState={setState} />
          )}
          {activeTab === 'notes' && (
            <NotesView state={state} setState={setState} />
          )}
          {activeTab === 'finance' && (
            <FinanceView state={state} setState={setState} />
          )}
          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              setTheme={(theme) => setState((prev) => ({ ...prev, theme }))}
              onImport={importState}
              onResetDemo={resetToDemo}
              onClearAll={clearAllData}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-40 h-14 bg-white/95 dark:bg-[#161A23]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#252B3B] grid grid-cols-6"
        aria-label="Мобильная навигация"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors ${
                active
                  ? 'text-[#6366F1]'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="text-[10px] font-medium truncate max-w-full">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
