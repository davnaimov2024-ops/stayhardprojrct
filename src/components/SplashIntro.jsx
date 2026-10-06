import React from 'react';

export default function SplashIntro({ onComplete }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden">
      <video
        src="/intro.mp4"
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        playsInline
        muted
        onEnded={onComplete}
      />

      {/* Кнопка пропуска в углу, чтобы не ждать конца */}
      {onComplete && (
        <button
          onClick={onComplete}
          className="absolute top-6 right-6 z-10 px-4 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg cursor-pointer"
        >
          Skip Intro
        </button>
      )}
    </div>
  );
}
