import React, { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

export default function SplashIntro({ onComplete, onFinish }) {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const handleDone = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onComplete) onComplete();
      if (onFinish) onFinish();
    }, 500);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          handleDone();
          return 100;
        }
        return prev + 2;
      });
    }, 40);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white font-mono select-none transition-opacity duration-500 ${isExiting ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6 text-center">
        
        {/* Анимированный логотип с пульсирующим огненным свечением */}
        <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
          {/* Фоновые расходящиеся волны свечения */}
          <div className="absolute inset-0 rounded-2xl bg-red-600/30 animate-ping opacity-75" />
          <div className="absolute inset-0 rounded-2xl bg-red-500/20 blur-xl animate-pulse" />
          
          {/* Сама иконка логотипа */}
          <div className="relative z-10 w-16 h-16 rounded-2xl bg-zinc-950 border-2 border-red-500 flex items-center justify-center text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.7)]">
            <Flame className="size-9 fill-red-600 text-red-500 animate-pulse" />
          </div>
        </div>

        {/* Заголовок */}
        <h1 className="text-2xl font-black tracking-widest uppercase mb-1 text-white">
          STAY HARD
        </h1>
        <p className="text-[11px] text-zinc-500 tracking-wider uppercase mb-8">
          SYSTEM_BOOT // NO EXCUSES
        </p>

        {/* Шкала загрузки */}
        <div className="w-full bg-zinc-900 border border-zinc-800 rounded p-1 mb-4">
          <div 
            className="h-2 bg-red-600 rounded transition-all duration-75 shadow-[0_0_15px_rgba(239,68,68,0.7)]"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between w-full text-[11px] text-zinc-400 mb-8">
          <span>INITIALIZING</span>
          <span className="text-red-500 font-bold">{progress}%</span>
        </div>

        {/* Кнопка пропуска */}
        <button
          onClick={handleDone}
          className="w-full py-3 px-6 bg-red-600 hover:bg-red-500 text-white rounded font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)] cursor-pointer active:scale-95"
        >
          Вломиться в систему &rarr;
        </button>
      </div>

      <div className="absolute bottom-6 text-[10px] text-zinc-700 uppercase tracking-widest">
        Discipline &gt; Motivation
      </div>
    </div>
  );
}
