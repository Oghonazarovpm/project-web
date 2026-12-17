import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Settings2 } from 'lucide-react';

type TimerMode = 'focus' | 'break';

function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);
      gain.gain.setValueAtTime(0.08, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.12 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.5);
    });
  } catch {
    // Ignore audio context blocks
  }
}

export const PomodoroWidget: React.FC = () => {
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  const [mode, setMode] = useState<TimerMode>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const intervalRef = useRef<number | null>(null);

  const totalSeconds = (mode === 'focus' ? focusMinutes : breakMinutes) * 60;
  const progress = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  useEffect(() => {
    if (!isRunning) {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playCompletionChime();
          if (mode === 'focus') {
            setCompletedSessions((c) => c + 1);
            setMode('break');
            return breakMinutes * 60;
          } else {
            setMode('focus');
            return focusMinutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, focusMinutes, breakMinutes]);

  const switchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setSecondsLeft((nextMode === 'focus' ? focusMinutes : breakMinutes) * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft((mode === 'focus' ? focusMinutes : breakMinutes) * 60);
  };

  const applyPreset = (f: number, b: number) => {
    setIsRunning(false);
    setFocusMinutes(f);
    setBreakMinutes(b);
    setSecondsLeft((mode === 'focus' ? f : b) * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="bg-white dark:bg-[#161A23] border border-[#E2E8F0] dark:border-[#252B3B] rounded-xl p-5 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            Таймер фокуса
          </h2>
          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            Сессий сегодня: <span className="font-mono tabular-nums">{completedSessions}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F5F9] dark:bg-[#0D0F14] rounded-lg border border-[#E2E8F0] dark:border-[#252B3B]">
          <button
            type="button"
            onClick={() => switchMode('focus')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'focus'
                ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Фокус
          </button>
          <button
            type="button"
            onClick={() => switchMode('break')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              mode === 'break'
                ? 'bg-white dark:bg-[#161A23] text-[#0F172A] dark:text-[#F1F5F9] shadow-xs'
                : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
            }`}
          >
            Перерыв
          </button>
        </div>
      </div>

      <div className="my-5">
        <div className="flex items-baseline justify-between">
          <div className="text-4xl font-semibold tracking-tight font-mono tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
            {mins}:{secs}
          </div>
          <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono tabular-nums">
            {focusMinutes} / {breakMinutes} мин
          </span>
        </div>

        <div className="mt-3 h-1.5 w-full bg-[#F1F5F9] dark:bg-[#0D0F14] rounded-full overflow-hidden">
          <div
            className={`h-full transition-[width] duration-300 ${
              mode === 'focus' ? 'bg-[#6366F1]' : 'bg-[#10B981]'
            }`}
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>
      </div>

      {showCustom && (
        <div className="mb-4 pt-3 border-t border-[#E2E8F0] dark:border-[#252B3B] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset(25, 5)}
              className="px-2 py-1 rounded-md border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#6366F1] transition-colors whitespace-nowrap"
            >
              25 / 5
            </button>
            <button
              type="button"
              onClick={() => applyPreset(50, 10)}
              className="px-2 py-1 rounded-md border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#6366F1] transition-colors whitespace-nowrap"
            >
              50 / 10
            </button>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-[#64748B] dark:text-[#94A3B8]">
              <span>Фокус</span>
              <input
                type="number"
                min={1}
                max={120}
                value={focusMinutes}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(120, Number(e.target.value) || 25));
                  applyPreset(val, breakMinutes);
                }}
                className="w-12 px-1.5 py-0.5 rounded bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono tabular-nums text-center"
              />
            </label>
            <label className="flex items-center gap-1 text-[#64748B] dark:text-[#94A3B8]">
              <span>Отдых</span>
              <input
                type="number"
                min={1}
                max={60}
                value={breakMinutes}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(60, Number(e.target.value) || 5));
                  applyPreset(focusMinutes, val);
                }}
                className="w-12 px-1.5 py-0.5 rounded bg-[#F8FAFC] dark:bg-[#0D0F14] border border-[#E2E8F0] dark:border-[#252B3B] text-[#0F172A] dark:text-[#F1F5F9] font-mono tabular-nums text-center"
              />
            </label>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#6366F1] hover:bg-[#5558E6] text-white transition-colors whitespace-nowrap shrink-0"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isRunning ? 'Пауза' : 'Старт'}</span>
          </button>
          <button
            type="button"
            onClick={resetTimer}
            className="p-2 rounded-lg border border-[#E2E8F0] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1D222E] transition-colors"
            title="Сбросить таймер"
            aria-label="Сбросить таймер"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowCustom((s) => !s)}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs transition-colors whitespace-nowrap shrink-0 ${
            showCustom
              ? 'bg-[#F1F5F9] dark:bg-[#1D222E] text-[#0F172A] dark:text-[#F1F5F9]'
              : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
          }`}
        >
          <Settings2 className="w-3.5 h-3.5" />
          <span>Настроить</span>
        </button>
      </div>
    </section>
  );
};
