import React, { useState, useRef } from 'react';
import { Volume2, VolumeX, SkipForward } from 'lucide-react';

export default function SplashIntro({ onComplete }) {
  const videoRef = useRef(null);
  const [isMuted, setIsMuted] = useState(true);

  const handleToggleAudio = () => {
    if (videoRef.current) {
      const nextMutedState = !videoRef.current.muted;
      videoRef.current.muted = nextMutedState;
      setIsMuted(nextMutedState);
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
        onEnded={onComplete}
      />

      {/* Затемнение по краям для атмосферы */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

      {/* Верхняя панель управления */}
      <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
        <button
          onClick={handleToggleAudio}
          className="flex items-center gap-2 px-3 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-red-500/50 text-zinc-300 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg cursor-pointer"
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
            onClick={onComplete}
            className="flex items-center gap-1.5 px-4 py-2 bg-black/60 hover:bg-black/80 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white rounded-lg backdrop-blur-md transition-all text-xs uppercase tracking-wider font-mono shadow-lg cursor-pointer"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
