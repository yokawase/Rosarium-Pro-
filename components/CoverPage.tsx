
import React, { useEffect, useState } from 'react';
import { Flower } from 'lucide-react';

interface CoverPageProps {
  onFadeComplete: () => void;
}

export const CoverPage: React.FC<CoverPageProps> = ({ onFadeComplete }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    // 3秒後にフェードアウトを開始
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    // フェードアウト完了後にコンポーネントをアンマウント
    const cleanup = setTimeout(() => {
      setShouldRender(false);
      onFadeComplete();
    }, 4000);

    return () => {
      clearTimeout(timer);
      clearTimeout(cleanup);
    };
  }, [onFadeComplete]);

  if (!shouldRender) return null;

  return (
    <div 
      className={`fixed inset-0 z-[2000] bg-[#FFFDE7] flex items-center justify-center transition-opacity duration-1000 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      style={{ backgroundImage: 'radial-gradient(circle at center, #FFFDF0 0%, #FFFDE7 100%)' }}
    >
      {/* Decorative Vines (Background) */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0,0 Q50,20 100,0 T100,100 Q50,80 0,100 T0,0" fill="none" stroke="#4CAF50" strokeWidth="0.5" />
        </svg>
      </div>

      <div className="relative flex flex-col items-center animate-fade-in text-center px-6">
        {/* The Golden Arch and Blue Rose */}
        <div className="relative mb-12">
          <div className="w-48 h-64 border-2 border-[#B8860B] rounded-t-full flex items-center justify-center relative overflow-hidden bg-white/40 shadow-[0_0_40px_rgba(184,134,11,0.1)]">
            <div className="absolute inset-0 border-[6px] border-white/50 rounded-t-full"></div>
            <div className="relative z-10 animate-pulse-slow">
              <Flower size={80} className="text-[#2563EB]" strokeWidth={1.2} />
              <div className="w-1 h-20 bg-[#4CAF50] mx-auto mt-[-10px] rounded-full"></div>
              <div className="flex justify-center gap-4 mt-[-15px]">
                <div className="w-4 h-6 bg-[#4CAF50] rounded-full rotate-[-45deg]"></div>
                <div className="w-4 h-6 bg-[#4CAF50] rounded-full rotate-[45deg]"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Branding Typography */}
        <h1 className="text-4xl md:text-5xl font-serif tracking-[0.2em] text-[#B8860B] font-bold mb-2">
          SOMNIUM ROSARII
        </h1>
        <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#B8860B] to-transparent mb-4"></div>
        <p className="text-xs tracking-[0.5em] text-gray-400 uppercase font-serif">
          The Infinite Garden Log
        </p>

        {/* Loading Indicator */}
        <div className="mt-16 flex gap-1">
          <div className="w-1 h-1 bg-[#B8860B] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1 h-1 bg-[#B8860B] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1 h-1 bg-[#B8860B] rounded-full animate-bounce"></div>
        </div>
      </div>

      <style>{`
        .animate-pulse-slow {
          animation: pulse-slow 4s ease-in-out infinite;
        }
        @keyframes pulse-slow {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0px rgba(37, 99, 235, 0)); }
          50% { transform: scale(1.05); filter: drop-shadow(0 0 15px rgba(37, 99, 235, 0.3)); }
        }
      `}</style>
    </div>
  );
};
