import React from 'react';

export interface BrandLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  variant?: 'horizontal' | 'vertical' | 'hero' | 'badge';
  showText?: boolean;
  showStatusDots?: boolean;
  subtitle?: string;
  className?: string;
  glow?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  variant = 'horizontal',
  showText = true,
  showStatusDots = true,
  subtitle,
  className = '',
  glow = true
}) => {
  const iconDimensions = {
    xs: 'w-7 h-7 rounded-lg',
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-10 h-10 rounded-2xl',
    lg: 'w-12 h-12 rounded-2xl',
    xl: 'w-16 h-16 rounded-3xl',
    '2xl': 'w-24 h-24 rounded-3xl'
  };

  const textSizes = {
    xs: 'text-xs',
    sm: 'text-sm sm:text-base',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
    xl: 'text-2xl sm:text-3xl',
    '2xl': 'text-3xl sm:text-4xl'
  };

  const isVertical = variant === 'vertical' || variant === 'hero';

  return (
    <div
      className={`flex select-none transition-all duration-300 ${
        isVertical ? 'flex-col items-center text-center gap-3' : 'items-center gap-3'
      } ${className}`}
    >
      {/* Modern Gradient Icon Badge with Perpetual Calendar Geometry & Status Sinks */}
      <div
        className={`relative ${iconDimensions[size]} bg-gradient-to-br from-indigo-600 via-indigo-700 to-slate-900 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 ring-1 ring-white/20 dark:ring-indigo-400/20 shrink-0 group overflow-hidden ${
          glow ? 'hover:shadow-indigo-500/40 hover:scale-105' : ''
        }`}
      >
        {/* Ambient glow accent inside */}
        <div className="absolute -top-3 -right-3 w-10 h-10 bg-indigo-400/30 rounded-full blur-md group-hover:scale-125 transition duration-500" />
        <div className="absolute -bottom-3 -left-3 w-10 h-10 bg-purple-500/25 rounded-full blur-md" />

        {/* Sophisticated Perpetual Calendar Geometric Vector Icon with HP Monogram */}
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-3/5 h-3/5 text-white transform group-hover:scale-105 transition-transform duration-300 relative z-10"
        >
          {/* Calendar top ring anchors */}
          <rect x="8" y="3" width="2.5" height="5" rx="1.25" fill="#A5B4FC" />
          <rect x="21.5" y="3" width="2.5" height="5" rx="1.25" fill="#A5B4FC" />

          {/* Calendar Frame */}
          <rect
            x="4"
            y="5.5"
            width="24"
            height="21.5"
            rx="5"
            className="fill-indigo-950/50 stroke-white/90"
            strokeWidth="1.8"
          />

          {/* Header Divider line */}
          <path d="M4 11.5H28" stroke="white" strokeWidth="1.2" strokeOpacity="0.5" />

          {/* Synchronized 4 Status Color Grid Nodes (Purple, Amber, Green, Rose) */}
          <circle cx="8" cy="14.5" r="1.3" className="fill-purple-400" />
          <circle cx="13.3" cy="14.5" r="1.3" className="fill-amber-400" />
          <circle cx="18.6" cy="14.5" r="1.3" className="fill-emerald-400" />
          <circle cx="24" cy="14.5" r="1.3" className="fill-rose-400" />

          {/* Stylized "HP" Monogram */}
          {/* Letter H */}
          <path
            d="M8.5 18V24M14 18V24M8.5 21H14"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Letter P */}
          <path
            d="M17.5 18V24M17.5 18H21C22.4 18 23.5 18.8 23.5 20.1C23.5 21.4 22.4 22.2 21 22.2H17.5"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className={`flex flex-col ${isVertical ? 'items-center text-center' : 'items-start'} min-w-0`}>
          <div className="flex items-center gap-1.5 leading-none">
            <h1 className={`font-black tracking-tight text-slate-900 dark:text-white truncate ${textSizes[size]}`}>
              Agenda <span className="text-indigo-600 dark:text-indigo-400">HP</span>
              <span className="hidden sm:inline"> • Calendário Perpétuo</span>
            </h1>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0 animate-pulse hidden sm:inline-block" />
          </div>

          {/* Optional Synchronized Status Legend Dots in Hero/Vertical View */}
          {showStatusDots && (variant === 'hero' || size === 'xl' || size === '2xl') && (
            <div className="flex items-center gap-2 mt-2 px-2.5 py-1 bg-slate-100 dark:bg-slate-800/80 rounded-full border border-slate-200/80 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-500" />
                <span>Pendente</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span>Em Andamento</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Concluído</span>
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span>Cancelado</span>
              </span>
            </div>
          )}

          {subtitle && (
            <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-tight truncate hidden xs:block sm:block max-w-[200px] sm:max-w-none">
              {subtitle}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
