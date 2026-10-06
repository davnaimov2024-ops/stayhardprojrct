import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';

export default function SplashIntro({ onComplete }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Пытаемся запустить видео при монтировании
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch((error) => {
        console.log("Autoplay with sound prevented:", error);
      });
    }
  }, []);

  const handleToggleAudio = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted;
      setIsMuted(videoRef.current.muted);
      setHasInteracted(true);
    }
  };

  const handleVideoEnd = () => {
    if (onComplete) {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black overflow-hidden">
      <video
        ref={videoRef}
        src="/intro.mp4"
        className="absolute inset-0 w-full h-full object-cover"
        autoPlay
        playsInline
        muted={isMuted}
        onEnded={handleVideoEnd}
      />

      {/* Затемнение по краям для атмосферы */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

      {/* Верхняя панель управления: Звук и Пропуск */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
        {/* Кнопка включения/выключения звука */}
        <button
          onClick={handleToggleAudio}
          className="flex items-center gap-2 px-3 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-red-500/50 text-zinc-300 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg"
          title={isMuted ? "Включить звук" : "Выключить звук"}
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

        {/* Кнопка пропуска */}
        {onComplete && (
          <button
            onClick={onComplete}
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
