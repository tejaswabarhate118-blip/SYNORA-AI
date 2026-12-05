import React from 'react';

export const LoadingLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; text?: string }> = ({
  size = 'md',
  text = 'Loading SYNORA AI...'
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-14 h-14',
    lg: 'w-20 h-20',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative flex items-center justify-center">
        {/* Glowing pulsing aura */}
        <div
          className={`${sizeMap[size]} rounded-2xl bg-[#A7F432] opacity-30 animate-ping absolute`}
        />
        <div
          className={`${sizeMap[size]} rounded-2xl bg-gradient-to-tr from-[#0F1F16] via-[#162C20] to-[#234431] border border-[#A7F432]/60 shadow-xl shadow-[#A7F432]/10 flex items-center justify-center relative transform hover:scale-105 transition-all`}
        >
          <span className="font-extrabold text-[#A7F432] text-xl tracking-tighter">₹</span>
        </div>
      </div>
      {text && (
        <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 dark:text-gray-400 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
};
