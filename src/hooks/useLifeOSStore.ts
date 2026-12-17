import { useEffect, useState } from 'react';
import { createDemoState, createEmptyState } from '../data/demoData';
import { LifeOSState } from '../types';

const STORAGE_KEY = 'lifeos_dashboard_state_v1';

function loadInitialState(): LifeOSState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDemoState();
    }
    const parsed = JSON.parse(raw) as Partial<LifeOSState>;
    if (!parsed || typeof parsed !== 'object') {
      return createDemoState();
    }
    const fallback = createEmptyState(parsed.theme === 'light' ? 'light' : 'dark');
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      dailyFocus: typeof parsed.dailyFocus === 'string' ? parsed.dailyFocus : fallback.dailyFocus,
      priorities: Array.isArray(parsed.priorities) ? parsed.priorities : fallback.priorities,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : fallback.workouts,
      notes: Array.isArray(parsed.notes) ? parsed.notes : fallback.notes,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fallback.transactions,
      moodByDate:
        parsed.moodByDate && typeof parsed.moodByDate === 'object' ? parsed.moodByDate : {},
    };
  } catch {
    return createDemoState();
  }
}

export function useLifeOSStore() {
  const [state, setState] = useState<LifeOSState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const resetToDemo = () => {
    setState((prev) => ({
      ...createDemoState(),
      theme: prev.theme,
    }));
  };

  const clearAllData = () => {
    setState((prev) => createEmptyState(prev.theme));
  };

  const importState = (incoming: LifeOSState) => {
    setState(incoming);
  };

  return {
    state,
    setState,
    resetToDemo,
    clearAllData,
    importState,
  };
}
