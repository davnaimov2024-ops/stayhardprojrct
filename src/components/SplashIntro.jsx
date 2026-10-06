import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';

export default function SplashIntro({ onComplete }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.log("Autoplay prevented:", error);
      });
    }
  }, []);

  // Обработчик первого клика по любому месту экрана — включает звук и разгоняет видео
  const handleScreenClick = () => {
    if (!hasInteracted && videoRef.current) {
      videoRef.current.muted = false;
      setIsMuted(false);
      setHasInteracted(true);
      // Перезапускаем воспроизведение со звуком, если нужно
      videoRef.current.play().catch(e => console.log(e));
    }
  };

  const handleToggleAudio = (e) => {
    e.stopPropagation(); // чтобы клик не уходил в экран
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
      setHasInteracted(true);
    }
  };

  return (
    <div 
      onClick={handleScreenClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden cursor-pointer"
    >
      <video
        ref={videoRef}
        src="/intro.mp4"
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        playsInline
        muted={isMuted}
        onEnded={onComplete}
      />

      {/* Затемнение по краям */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

      {/* Подсказка для пользователя при первом запуске */}
      {isMuted && !hasInteracted && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="px-6 py-3 bg-black/80 border border-red-500/50 rounded-xl backdrop-blur-md text-red-400 font-mono text-sm tracking-widest uppercase animate-pulse shadow-[0_0_20px_rgba(239,68,68,0.3)]">
            [ Кликни в любом месте, чтобы включить звук ]
          </div>
        </div>
      )}

      {/* Верхняя панель управления */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
        <button
          onClick={handleToggleAudio}
          className="flex items-center gap-2 px-3 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-red-500/50 text-zinc-300 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-red-400" />
              <span>Звук выкл</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-green-400 animate-pulse" />
              <span>Звук вкл</span>
            </>
          )}
        </button>

        {onComplete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
