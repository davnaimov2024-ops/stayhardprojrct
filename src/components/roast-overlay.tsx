import React, { useRef, useEffect } from 'react';

export default function SplashIntro({ onFinish, onComplete }) {
  const videoRef = useRef(null);

  const handleEnd = () => {
    if (onComplete) onComplete();
    if (onFinish) onFinish();
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Пытаемся запустить видео программно (нужно для автоплея в некоторых браузерах)
    video.play().catch(() => {
      // Если браузер заблокировал автоплей без звука, пробуем выключить звук и запустить снова
      video.muted = true;
      video.play().catch(() => {
        // Если совсем не получилось — сразу пропускаем заставку
        handleEnd();
      });
    });
  }, []);

  return (
    <div 
      className="fixed inset-0 z-50 bg-black flex items-center justify-center overflow-hidden cursor-pointer"
      onClick={handleEnd} // Клик в любом месте пропускает заставку
    >
      <video
        ref={videoRef}
        src="/intro.mp4" // Убедись, что видеофайл лежит в публичной папке или подключен по правильной ссылке
        className="w-full h-full object-cover"
        playsInline
        muted
        autoPlay
        onEnded={handleEnd}
        onError={handleEnd}
      />
    </div>
  );
}
