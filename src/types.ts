export type TabId = 'today' | 'tasks' | 'habits' | 'notes' | 'finance' | 'settings';

export type ThemeMode = 'dark' | 'light';

export type TaskCategory = 'Учёба' | 'Проекты' | 'Личное' | 'Здоровье';
export type TaskPriority = 'Высокий' | 'Средний' | 'Низкий';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface PriorityItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  deadline: string; // YYYY-MM-DD
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  targetDays: number;
  completedDates: string[]; // array of YYYY-MM-DD
}

export type WorkoutType = 'Силовая' | 'Бег' | 'Йога' | 'Велосипед' | 'Плавание' | 'Растяжка';

export interface WorkoutLog {
  id: string;
  date: string; // YYYY-MM-DD
  type: WorkoutType;
  durationMin: number;
  note: string;
}

export type NoteFolder = 'Идеи' | 'Конспекты' | 'Цитаты' | 'Книги и фильмы';

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: NoteFolder;
  pinned: boolean;
  updatedAt: string; // ISO string
}

export type TransactionType = 'expense' | 'income';
export type TransactionCategory =
  | 'Еда'
  | 'Транспорт'
  | 'Подписки'
  | 'Проекты'
  | 'Зарплата'
  | 'Другое';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  date: string; // YYYY-MM-DD
  comment: string;
}

export interface MoodEntry {
  mood: number; // 1-5
  energy: number; // 1-5
  note?: string;
}

export interface LifeOSState {
  theme: ThemeMode;
  dailyFocus: string;
  priorities: PriorityItem[];
  tasks: Task[];
  habits: Habit[];
  workouts: WorkoutLog[];
  notes: Note[];
  transactions: Transaction[];
  moodByDate: Record<string, MoodEntry>;
}
