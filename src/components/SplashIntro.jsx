import React, { useState, useEffect, useRef } from 'react';

export default function SplashIntro({ onFinish }) {
  const videoRef = useRef(null);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Обработка окончания видео
  const handleVideoEnded = () => {
    setIsFadingOut(true);
    // Даем время на плавное затухание (opacity transition) перед полным удалением компонента
    setTimeout(() => {
      onFinish(); // Переключает состояние в App.jsx на показ экрана регистрации
    }, 500); // 500мс под анимацию исчезновения
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black transition-opacity duration-500 ${
        isFadingOut ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <video
        ref={videoRef}
        src="/path-to-your-video/Fist_breaking_metal_chains.mp4" // Укажи путь к своему скачанному видеофайлу в проекте
        autoPlay
        muted
        playsInline
        className="w-full h-full object-cover"
        onEnded={handleVideoEnded}
      />
      
      {/* Кнопка пропуска (на случай, если пользователь не хочет смотреть интро во второй раз) */}
      <button
        onClick={handleVideoEnded}
        className="absolute bottom-8 right-8 text-xs font-mono text-zinc-600 hover:text-zinc-400 uppercase tracking-widest transition-colors"
      >
        SKIP INTRO &gt;&gt;
      </button>
    </div>
  );
}
