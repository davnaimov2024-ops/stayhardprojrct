import React, { useEffect, useState } from 'react';
import { ShieldAlert, Zap, ArrowRight } from 'lucide-react';

export default function SplashIntro({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Имитируем брутальную загрузку системы за 2.5 секунды
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          if (onComplete) onComplete();
          return 100;
        }
        return prev + 4;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white font-mono overflow-hidden select-none">
      {/* Фоновые киберпанк-сетки и свечение */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.15)_0,transparent_70%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#18181b_1px,transparent_1px),linear-gradient(to_bottom,#18181b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />

      {/* Основной контент */}
      <div className="relative z-10 flex flex-col items-center max-w-md w-full px-6 text-center">
        {/* Иконка / Лого */}
        <div className="w-16 h-16 mb-6 rounded-2xl bg-red-500/10 border border-red-500/40 flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.2)] animate-pulse">
          <Zap className="w-8 h-8 text-red-500" />
        </div>

        {/* Заголовок */}
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2 bg-gradient-to-r from-white via-zinc-200 to-red-500 bg-clip-text text-transparent">
          STAY HARD
        </h1>
        <p className="text-xs text-zinc-500 tracking-wider uppercase mb-8">
          System Initializing // No Excuses
        </p>

        {/* Прогресс-бар */}
        <div className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-1 mb-6 shadow-inner">
          <div 
            className="h-2 bg-gradient-to-r from-red-600 to-red-400 rounded transition-all duration-75 shadow-[0_0_15px_rgba(239,68,68,0.5)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Статус загрузки */}
        <div className="flex justify-between w-full text-xs text-zinc-400 mb-8 font-mono">
          <span className="flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
            SECURE_BOOT
          </span>
          <span className="text-red-400 font-bold">{progress}%</span>
        </div>

        {/* Кнопка мгновенного входа */}
        {onComplete && (
          <button
            onClick={onComplete}
            className="w-full py-3.5 px-6 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:shadow-[0_0_30px_rgba(239,68,68,0.6)] flex items-center justify-center gap-2 cursor-pointer group active:scale-[0.98]"
          >
            <span>Вломиться в систему</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        )}
      </div>

      {/* Нижний копирайт */}
      <div className="absolute bottom-6 text-[10px] text-zinc-700 uppercase tracking-widest">
        Discipline > Motivation
      </div>
    </div>
  );
}
