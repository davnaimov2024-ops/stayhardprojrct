import React, { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

export default function SplashIntro({ onComplete, onFinish }) {
  const [isFading, setIsFading] = useState(false);

  const finishIntro = () => {
    setIsFading(true);
    setTimeout(() => {
      if (onComplete) onComplete();
      if (onFinish) onFinish();
    }, 400);
  };

  useEffect(() => {
    // Автоматически закрываем заставку через 2.5 секунды
    const timer = setTimeout(() => {
      finishIntro();
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div 
      onClick={finishIntro}
      className={`fixed inset-0 z-50 bg-black flex flex-col items-center justify-center cursor-pointer select-none transition-opacity duration-400 ${
        isFading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center px-4">
        {/* Анимация пульсации и взрыва свечения */}
        <div className="relative mb-6">
          <div className="absolute inset-0 rounded-full bg-red-600 blur-2xl opacity-75 animate-ping" />
          <div className="relative w-24 h-24 rounded-2xl bg-zinc-950 border-2 border-red-600 flex items-center justify-center text-red-500 shadow-[0_0_50px_rgba(239,68,68,0.9)] animate-pulse">
            <Flame className="size-12 fill-red-600 text-red-500" />
          </div>
        </div>

        {/* Название с жестким шрифтом */}
        <h1 className="font-display text-4xl sm:text-5xl uppercase tracking-widest text-white mb-2 animate-bounce">
          STAY<span className="text-red-600">HARD</span>
        </h1>
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          BREAK YOUR LIMITS // NO EXCUSES
        </p>
      </div>
    </div>
  );
}
