import React, { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

export default function SplashIntro({ onComplete, onFinish }) {
  const [stage, setStage] = useState(1); // 1 - только логотип/анимация, 2 - появление прогресса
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
    // Через 1.2 секунды показываем шкалу загрузки и кнопку
    const timer = setTimeout(() => {
      setStage(2);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (stage < 2) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          handleDone();
          return 100;
        }
        return prev + 4;
      });
    }, 40);

    return () => clearInterval(interval);
  }, [stage]);

  return (
    <div className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white font-mono select-none transition-opacity duration-500 ${isExiting ? 'opacity-0' : 'opacity-100'}`}>
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full px-6 text-center">
        
        {/* Анимированный логотип с мощным свечением */}
        <div className="relative w-24 h-24 mb-6 flex items-center justify-center transition-all duration-700">
          <div className="absolute inset-0 rounded-2xl bg-red-600/40 animate-ping opacity-75" />
          <div className="absolute inset-0 rounded-2xl bg-red-500/30 blur-2xl animate-pulse" />
          
          <div className="relative z-10 w-20 h-20 rounded-2xl bg-zinc-950 border-2 border-red-500 flex items-center justify-center text-red-500 shadow-[0_0_40px_rgba(239,68,68,0.8)] scale-110">
            <Flame className="size-11 fill-red-600 text-red-500 animate-pulse" />
          </div>
        </div>

        {/* Заголовок */}
        <h1 className="text-3xl font-black tracking-widest uppercase mb-2 text-white animate-fade-in">
          STAY HARD
        </h1>
        <p className="text-[11px] text-zinc-500 tracking-wider uppercase mb-10">
          SYSTEM_BOOT // NO EXCUSES
        </p>

        {/* Шкала загрузки и кнопка появляются только на 2-й стадии */}
        <div className={`w-full transition-all duration-700 transform ${stage === 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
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

          <button
            onClick={handleDone}
            className="w-full py-3 px-6 bg-red-600 hover:bg-red-500 text-white rounded font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_20px_rgba(239,68,68,0.5)] cursor-pointer active:scale-95"
          >
            Вломиться в систему &rarr;
          </button>
        </div>
      </div>

      <div className="absolute bottom-6 text-[10px] text-zinc-700 uppercase tracking-widest">
        Discipline &gt; Motivation
      </div>
    </div>
  );
}
