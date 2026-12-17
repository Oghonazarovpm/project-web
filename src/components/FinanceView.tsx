import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import {
  LifeOSState,
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types';
import { formatCurrency, formatRussianDate, getTodayISO } from '../utils/dates';
import { ExpenseChart } from './ExpenseChart';
import { Modal } from './Modal';

interface FinanceViewProps {
  state: LifeOSState;
  setState: React.Dispatch<React.SetStateAction<LifeOSState>>;
}

const ALL_CATEGORIES: TransactionCategory[] = [
  'Еда',
  'Транспорт',
  'Подписки',
  'Проекты',
  'Зарплата',
  'Другое',
];

export const FinanceView: React.FC<FinanceViewProps> = ({ state, setState }) => {
  const todayIso = getTodayISO();
  const [selectedMonth, setSelectedMonth] = useState(todayIso.slice(0, 7));
  const [categoryFilter, setCategoryFilter] = useState<'Все' | TransactionCategory>('Все');
  const [modalOpen, setModalOpen] = useState(false);

  // Form
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState<TransactionCategory>('Еда');
  const [txDate, setTxDate] = useState(todayIso);
  const [txComment, setTxComment] = useState('');

  const monthTransactions = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.date.startsWith(selectedMonth))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, selectedMonth]);

  const filteredTransactions = useMemo(() => {
    if (categoryFilter === 'Все') return monthTransactions;
    return monthTransactions.filter((tx) => tx.category === categoryFilter);
  }, [monthTransactions, categoryFilter]);

  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    const byCategory = new Map<string, number>();

    for (const tx of monthTransactions) {
      if (tx.type === 'income') {
        income += tx.amount;
      } else {
        expense += tx.amount;
        byCategory.set(tx.category, (byCategory.get(tx.category) ?? 0) + tx.amount);
      }
    }

    const breakdown = Array.from(byCategory.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    return {
      income,
      expense,
      balance: income - expense,
      breakdown,
    };
  }, [monthTransactions]);

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(txAmount);
    if (!numeric || numeric <= 0) return;

    const item: Transaction = {
      id: `tx-${Date.now()}`,
      type: txType,
      amount: Math.round(numeric),
      category: txCategory,
      date: txDate || todayIso,
      comment: txComment.trim() || txCategory,
    };

    setState((prev) => ({
      ...prev,
      transactions: [item, ...prev.transactions],
    }));

    setTxAmount('');
    setTxComment('');
    setModalOpen(false);
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  };

  return (
    <div className="space-y-6 animate-panel">
      {/* Top Controls + Monthly Totals */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            Период:
          </label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-lg bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono focus:outline-none focus:border-[#6366F1]"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setTxDate(todayIso);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Добавить операцию</span>
        </button>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5">
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
            Баланс за месяц
          </span>
          <div
            className={`mt-2 text-2xl font-semibold font-mono tabular-nums ${
              summary.balance >= 0
                ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                : 'text-[#EF4444]'
            }`}
          >
            {formatCurrency(summary.balance)}
          </div>
        </div>

        <div className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5">
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Доходы</span>
          <div className="mt-2 text-2xl font-semibold font-mono tabular-nums text-[#10B981]">
            +{formatCurrency(summary.income)}
          </div>
        </div>

        <div className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5">
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Расходы</span>
          <div className="mt-2 text-2xl font-semibold font-mono tabular-nums text-[#EF4444]">
            −{formatCurrency(summary.expense)}
          </div>
        </div>
      </div>

      {/* Chart + Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] mb-4">
            Расходы по категориям
          </h2>
          <ExpenseChart data={summary.breakdown} theme={state.theme} />

          {summary.breakdown.length > 0 && (
            <div className="mt-4 pt-4 border-t border-[#E2E8F0] dark:border-[#252B3B] space-y-2">
              {summary.breakdown.map((item) => {
                const pct =
                  summary.expense > 0
                    ? Math.round((item.amount / summary.expense) * 100)
                    : 0;
                return (
                  <div
                    key={item.category}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="text-[#0F172A] dark:text-[#F1F5F9]">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-2 font-mono tabular-nums">
                      <span className="text-[#64748B] dark:text-[#94A3B8]">{pct}%</span>
                      <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              История операций
            </h2>
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'Все' | TransactionCategory)
              }
              className="px-2.5 py-1.5 text-xs rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
            >
              <option value="Все">Все категории</option>
              {ALL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {filteredTransactions.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
              Нет операций за этот период.
            </p>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-[#252B3B]">
              {filteredTransactions.map((tx) => {
                const isIncome = tx.type === 'income';
                return (
                  <div
                    key={tx.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`p-2 rounded-lg shrink-0 ${
                          isIncome
                            ? 'bg-[#10B981]/10 text-[#10B981]'
                            : 'bg-[#F1F5F9] dark:bg-[#0D0F14] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {isIncome ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] truncate">
                          {tx.comment}
                        </p>
                        <div className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                          <span>{tx.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatRussianDate(tx.date)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-sm font-mono tabular-nums font-medium ${
                          isIncome
                            ? 'text-[#10B981]'
                            : 'text-[#0F172A] dark:text-[#F1F5F9]'
                        }`}
                      >
                        {isIncome ? '+' : '−'}
                        {formatCurrency(tx.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1.5 rounded-md text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                        aria-label="Удалить операцию"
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
      </div>

      {/* Add Transaction Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Новая финансовая операция"
      >
        <form onSubmit={addTransaction} className="space-y-4">
          <div className="grid grid-cols-2 gap-2 p-1 bg-[#F1F5F9] dark:bg-[#0D0F14] rounded-lg border border-[#E2E8F0] dark:border-[#252B3B]">
            <button
              type="button"
              onClick={() => {
                setTxType('expense');
                if (txCategory === 'Зарплата') setTxCategory('Еда');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                txType === 'expense'
                  ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              Расход
            </button>
            <button
              type="button"
              onClick={() => {
                setTxType('income');
                setTxCategory('Зарплата');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors ${
                txType === 'income'
                  ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8]'
              }`}
            >
              Доход
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Сумма (₽)
              </label>
              <input
                type="number"
                min={1}
                required
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="1500"
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono tabular-nums focus:outline-none focus:border-[#6366F1]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
                Категория
              </label>
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value as TransactionCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Дата
            </label>
            <input
              type="date"
              required
              value={txDate}
              onChange={(e) => setTxDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#64748B] dark:text-[#94A3B8] mb-1.5">
              Комментарий
            </label>
            <input
              type="text"
              value={txComment}
              onChange={(e) => setTxComment(e.target.value)}
              placeholder="Назначение платежа или заметка..."
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#6366F1]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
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
