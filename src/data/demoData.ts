import { LifeOSState } from '../types';
import { addDays, toISODate } from '../utils/dates';

export function createDemoState(): LifeOSState {
  const now = new Date();
  const today = toISODate(now);
  const dMinus1 = toISODate(addDays(now, -1));
  const dMinus2 = toISODate(addDays(now, -2));
  const dMinus3 = toISODate(addDays(now, -3));
  const dMinus4 = toISODate(addDays(now, -4));
  const dMinus5 = toISODate(addDays(now, -5));
  const dPlus1 = toISODate(addDays(now, 1));
  const dPlus2 = toISODate(addDays(now, 2));
  const dPlus4 = toISODate(addDays(now, 4));
  const dPlus6 = toISODate(addDays(now, 6));

  const currentMonthPrefix = today.slice(0, 7);

  return {
    theme: 'dark',
    dailyFocus: 'Завершить ключевые модули дипломного проекта и сохранить ровный ритм без перегрузок.',
    priorities: [
      { id: 'pr-1', text: 'Сверстать интерактивную архитектуру API-сервиса', done: true },
      { id: 'pr-2', text: 'Подготовить конспект по алгоритмам графов к семинару', done: false },
      { id: 'pr-3', text: 'Вечерняя пробежка 5 км и растяжка спины', done: false },
    ],
    tasks: [
      {
        id: 't-1',
        title: 'Сдать лабораторную по распределённым системам',
        description: 'Проверить консенсус Raft на 5 узлах и оформить отчёт в PDF.',
        category: 'Учёба',
        priority: 'Высокий',
        status: 'in_progress',
        deadline: dPlus1,
        createdAt: dMinus3,
      },
      {
        id: 't-2',
        title: 'Релиз v1.2 портфолио-трекера',
        description: 'Оптимизировать таблицу активов и добавить экспорт отчёта.',
        category: 'Проекты',
        priority: 'Высокий',
        status: 'todo',
        deadline: dPlus2,
        createdAt: dMinus2,
      },
      {
        id: 't-3',
        title: 'Подготовить презентацию к защите курса',
        description: 'Собрать 10 слайдов с архитектурой, метриками и выводами.',
        category: 'Учёба',
        priority: 'Средний',
        status: 'todo',
        deadline: dPlus4,
        createdAt: dMinus1,
      },
      {
        id: 't-4',
        title: 'Обновить дизайн-систему пет-проекта',
        description: 'Унифицировать отступы, сетку и состояния форм.',
        category: 'Проекты',
        priority: 'Средний',
        status: 'in_progress',
        deadline: dPlus6,
        createdAt: dMinus4,
      },
      {
        id: 't-5',
        title: 'Записаться на плановый чекап и анализы',
        description: 'Утреннее окно в клинике до 10:00 на следующей неделе.',
        category: 'Здоровье',
        priority: 'Низкий',
        status: 'todo',
        deadline: dPlus4,
        createdAt: dMinus1,
      },
      {
        id: 't-6',
        title: 'Разобрать подписки и продлить домен',
        description: 'Отменить неиспользуемые сервисы и оплатить хостинг на год.',
        category: 'Личное',
        priority: 'Средний',
        status: 'done',
        deadline: today,
        createdAt: dMinus5,
      },
    ],
    habits: [
      {
        id: 'h-1',
        name: 'Кодинг 90 минут (Deep Work)',
        targetDays: 6,
        completedDates: [dMinus4, dMinus3, dMinus2, dMinus1, today],
      },
      {
        id: 'h-2',
        name: 'Английский (30 мин чтения и аудирования)',
        targetDays: 7,
        completedDates: [dMinus3, dMinus2, dMinus1],
      },
      {
        id: 'h-3',
        name: 'Спортзал или пробежка',
        targetDays: 4,
        completedDates: [dMinus4, dMinus2, today],
      },
      {
        id: 'h-4',
        name: 'Чтение перед сном (25 страниц)',
        targetDays: 7,
        completedDates: [dMinus5, dMinus4, dMinus3, dMinus2, dMinus1],
      },
      {
        id: 'h-5',
        name: 'Сон не менее 7.5 часов',
        targetDays: 7,
        completedDates: [dMinus2, dMinus1, today],
      },
    ],
    workouts: [
      {
        id: 'w-1',
        date: today,
        type: 'Силовая',
        durationMin: 65,
        note: 'Базовая тренировка: присед, жим, тяга верхнего блока. Отличное самочувствие.',
      },
      {
        id: 'w-2',
        date: dMinus2,
        type: 'Бег',
        durationMin: 38,
        note: 'Лёгкий темповый бег 6.2 км в парке, пульс держался в зоне 145.',
      },
      {
        id: 'w-3',
        date: dMinus4,
        type: 'Йога',
        durationMin: 30,
        note: 'Восстановительная мобильность грудного отдела и тазобедренных суставов.',
      },
    ],
    notes: [
      {
        id: 'n-1',
        title: 'Архитектура пет-проекта: ключевые принципы',
        folder: 'Конспекты',
        pinned: true,
        updatedAt: now.toISOString(),
        content:
          '## Главный фокус\n- Держать состояние максимально локальным и предсказуемым.\n- Минимум зависимостей, чистые модули и строгая типизация.\n\n> Простота — это не отсутствие функциональности, а отсутствие лишнего шума.',
      },
      {
        id: 'n-2',
        title: 'Список книг и материалов на зиму',
        folder: 'Книги и фильмы',
        pinned: false,
        updatedAt: addDays(now, -1).toISOString(),
        content:
          '1. Мартин Клеппман — Высоконагруженные приложения (главы 7–9)\n2. Дитер Рамс — Десять принципов хорошего дизайна\n3. Фильм: «Социальная дилемма» / пересмотреть «Прибытие»',
      },
      {
        id: 'n-3',
        title: 'Идея: минималистичный трекер чтения статей',
        folder: 'Идеи',
        pinned: false,
        updatedAt: addDays(now, -2).toISOString(),
        content:
          'Сделать расширение, которое сохраняет длинные статьи в чистом виде без рекламы и считает время чтения по неделям.\n\n- Поддержка офлайн-кэша\n- Экспорт заметок в Markdown',
      },
      {
        id: 'n-4',
        title: 'Цитаты о концентрации и мастерстве',
        folder: 'Цитаты',
        pinned: false,
        updatedAt: addDays(now, -4).toISOString(),
        content:
          '> Качество работы прямо пропорционально времени, проведённому в состоянии глубокой неразрывной концентрации.\n\n— Кэл Ньюпорт, «В работу с головой»',
      },
    ],
    transactions: [
      {
        id: 'tx-1',
        type: 'income',
        amount: 145000,
        category: 'Зарплата',
        date: `${currentMonthPrefix}-05`,
        comment: 'Основной доход за месяц',
      },
      {
        id: 'tx-2',
        type: 'income',
        amount: 28000,
        category: 'Проекты',
        date: `${currentMonthPrefix}-11`,
        comment: 'Консультация по фронтенд-архитектуре',
      },
      {
        id: 'tx-3',
        type: 'expense',
        amount: 18400,
        category: 'Еда',
        date: `${currentMonthPrefix}-06`,
        comment: 'Продукты на неделю и спешелти-кофе',
      },
      {
        id: 'tx-4',
        type: 'expense',
        amount: 4200,
        category: 'Подписки',
        date: `${currentMonthPrefix}-08`,
        comment: 'Облако, музыка и рабочие инструменты',
      },
      {
        id: 'tx-5',
        type: 'expense',
        amount: 6500,
        category: 'Транспорт',
        date: `${currentMonthPrefix}-10`,
        comment: 'Проездной и поездки на такси вечером',
      },
      {
        id: 'tx-6',
        type: 'expense',
        amount: 11200,
        category: 'Проекты',
        date: `${currentMonthPrefix}-12`,
        comment: 'Домен, VPS-сервер и шрифтовая лицензия',
      },
      {
        id: 'tx-7',
        type: 'expense',
        amount: 9600,
        category: 'Еда',
        date: today,
        comment: 'Ужин с командой и продукты',
      },
      {
        id: 'tx-8',
        type: 'expense',
        amount: 5400,
        category: 'Другое',
        date: dMinus1,
        comment: 'Книги и абонемент в бассейн',
      },
    ],
    moodByDate: {
      [today]: { mood: 4, energy: 4, note: 'Спокойный продуктивный темп' },
      [dMinus1]: { mood: 5, energy: 4 },
    },
  };
}

export function createEmptyState(theme: 'dark' | 'light' = 'dark'): LifeOSState {
  return {
    theme,
    dailyFocus: 'Мой главный фокус на сегодня',
    priorities: [],
    tasks: [],
    habits: [],
    workouts: [],
    notes: [],
    transactions: [],
    moodByDate: {},
  };
}
