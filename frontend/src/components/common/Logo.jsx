import React, { useState } from 'react';
import { Wallet } from 'lucide-react';

export const Logo = ({ variant = 'default', size = 'default', className = '' }) => {
  const isLight = variant === 'light'; // For dark backgrounds (sidebar, navbar, dark cards)
  const [imageError, setImageError] = useState(false);

  const iconSizes = {
    sm: 'w-7 h-7',
    default: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-lg',
    default: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center gap-2.5 font-bold tracking-tight select-none group ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-xl p-1 transition-transform duration-200 group-hover:scale-105 shadow-sm ${
          isLight
            ? 'bg-white/10 border border-white/20'
            : 'bg-[#0D274D] border border-[#1E4578]'
        }`}
      >
        {!imageError ? (
          <img
            src="/coincraft-logo.png"
            alt="CoinCraft Logo"
            onError={() => setImageError(true)}
            className={`${iconSizes[size] || iconSizes.default} object-contain rounded-lg`}
          />
        ) : (
          <Wallet className={`${iconSizes[size] || iconSizes.default} text-amber-400`} />
        )}
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSizes[size] || textSizes.default} font-extrabold ${
            isLight ? 'text-[#F7FAFF]' : 'text-[#0B1F3A]'
          }`}
        >
          Coin<span className="text-[#D62839]">Craft</span>
        </span>
        <span
          className={`text-[9px] uppercase tracking-wider font-semibold ${
            isLight ? 'text-[#94B4DB]' : 'text-[#475569]'
          }`}
        >
          Banking Simulation
        </span>
      </div>
    </div>
  );
};

export default Logo;
