import React, { useEffect, useRef } from 'react';
import {
  ArcElement,
  Chart,
  DoughnutController,
  Legend,
  Tooltip,
} from 'chart.js';
import { ThemeMode } from '../types';
import { formatCurrency } from '../utils/dates';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

interface ExpenseChartProps {
  data: { category: string; amount: number }[];
  theme: ThemeMode;
}

const CHART_COLORS = [
  '#6366F1', // Indigo
  '#10B981', // Emerald
  '#F59E0B', // Amber
  '#3B82F6', // Blue
  '#EC4899', // Rose/Pink
  '#8B5CF6', // Violet
];

export const ExpenseChart: React.FC<ExpenseChartProps> = ({ data, theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartRef = useRef<Chart<'doughnut'> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    if (data.length === 0) return;

    const isDark = theme === 'dark';
    const textColor = isDark ? '#CBD5E1' : '#334155';
    const borderColor = isDark ? '#161A23' : '#FFFFFF';

    chartRef.current = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: data.map((d) => d.category),
        datasets: [
          {
            data: data.map((d) => d.amount),
            backgroundColor: data.map((_, idx) => CHART_COLORS[idx % CHART_COLORS.length]),
            borderColor,
            borderWidth: 2,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: textColor,
              boxWidth: 10,
              boxHeight: 10,
              padding: 14,
              font: {
                family: 'Manrope, sans-serif',
                size: 12,
              },
            },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const value = Number(ctx.raw) || 0;
                return ` ${ctx.label}: ${formatCurrency(value)}`;
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [data, theme]);

  if (data.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-xs text-[#64748B] dark:text-[#94A3B8]">
        Нет расходов за выбранный месяц для построения диаграммы
      </div>
    );
  }

  return (
    <div className="relative h-64 w-full">
      <canvas ref={canvasRef} />
    </div>
  );
};
