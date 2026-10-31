import React, { useState } from 'react';

export interface PanezaiLogoProps {
  variant?: 'full' | 'icon' | 'mark' | 'badge' | 'official';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  animated?: boolean;
  className?: string;
  subtitle?: boolean;
}

export default function PanezaiLogo({
  variant = 'full',
  size = 'md',
  animated = true,
  className = '',
  subtitle = true
}: PanezaiLogoProps) {
  const [imageError, setImageError] = useState(false);

  // Dimensions map for different display contexts
  const sizeMap = {
    xs: { icon: 24, text: 'text-xs', sub: 'text-[8px]', gap: 'gap-2' },
    sm: { icon: 32, text: 'text-sm', sub: 'text-[9px]', gap: 'gap-2.5' },
    md: { icon: 42, text: 'text-base', sub: 'text-[10px]', gap: 'gap-3' },
    lg: { icon: 56, text: 'text-xl', sub: 'text-xs', gap: 'gap-3.5' },
    xl: { icon: 76, text: 'text-3xl', sub: 'text-sm', gap: 'gap-4' },
    '2xl': { icon: 104, text: 'text-4xl', sub: 'text-base', gap: 'gap-5' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const iconPx = currentSize.icon;

  // Official Logo Emblem using the user's authentic Chat Panezai artwork
  const Emblem = (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      {/* Ambient purple/fuchsia backlight glow */}
      {animated && (
        <div 
          className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-600/60 via-fuchsia-600/40 to-indigo-600/50 blur-md pointer-events-none -z-10 transition-opacity duration-300 group-hover:opacity-100 opacity-80"
          style={{ 
            width: iconPx * 1.15, 
            height: iconPx * 1.15, 
            left: -iconPx * 0.075, 
            top: -iconPx * 0.075 
          }}
        />
      )}

      {!imageError ? (
        <img
          src="/panezai-logo.png"
          alt="PANEZAI AI Logo"
          onError={() => setImageError(true)}
          className="rounded-xl object-contain shadow-md shadow-purple-950/50 transition-transform duration-300 hover:scale-105 select-none"
          style={{ 
            width: `${iconPx}px`, 
            height: `${iconPx}px`,
            maxWidth: 'none'
          }}
          loading="eager"
        />
      ) : (
        /* Fallback SVG with high fidelity monogram */
        <svg
          width={iconPx}
          height={iconPx}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rounded-xl transition-transform duration-300 hover:scale-105 select-none shadow-md"
        >
          <rect width="120" height="120" rx="28" fill="#0b0416" stroke="#a855f7" strokeWidth="4" />
          <path d="M34 26 H44 V94 H34 Z" fill="#ffffff" />
          <path d="M44 26 C58 20 80 22 90 34 C99 44 95 62 82 70 C70 76 54 74 44 72" stroke="#e879f9" strokeWidth="7" strokeLinecap="round" fill="none" />
          <circle cx="62" cy="28" r="5" fill="#ffffff" />
          <circle cx="86" cy="40" r="5" fill="#ffffff" />
          <circle cx="78" cy="66" r="4" fill="#c084fc" />
          <circle cx="39" cy="90" r="4.5" fill="#a855f7" />
          <path d="M90 12 Q90 25 103 25 Q90 25 90 38 Q90 25 77 25 Q90 25 90 12 Z" fill="#ffffff" />
        </svg>
      )}
    </div>
  );

  // Return emblem only when requested
  if (variant === 'icon' || variant === 'mark') {
    return Emblem;
  }

  // Official Full Art Poster Display
  if (variant === 'official') {
    return (
      <div className={`relative flex flex-col items-center justify-center p-4 rounded-3xl bg-slate-950/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl shadow-purple-950/60 overflow-hidden text-center ${className}`}>
        {animated && (
          <div className="absolute -inset-10 bg-gradient-to-tr from-purple-600/30 via-fuchsia-600/20 to-transparent blur-3xl pointer-events-none -z-10" />
        )}
        <div className="relative group cursor-pointer">
          <img
            src="/panezai-logo.png"
            alt="PANEZAI AI Official Crest"
            className="w-48 h-48 sm:w-56 sm:h-56 object-contain rounded-2xl shadow-2xl transition duration-500 group-hover:scale-105"
          />
        </div>
        <div className="mt-4 space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/50 border border-purple-400/40 text-purple-200 text-xs font-bold uppercase tracking-wider">
            Official Emblem
          </div>
          <p className="text-xs text-slate-400 max-w-xs mt-1">
            CHAT PANEZAI — Your Next-Generation Multimodal AI Platform
          </p>
        </div>
      </div>
    );
  }

  // Modern compact badge format
  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-black/85 border border-purple-500/40 backdrop-blur-md shadow-lg shadow-purple-950/40 select-none ${className}`}>
        {Emblem}
        <div className="flex items-center gap-1.5">
          <span className="font-black text-xs tracking-wider text-white">
            PANEZAI
          </span>
          <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-sm">
            AI
          </span>
        </div>
      </div>
    );
  }

  // Full Brand Logo with Refined Typography
  return (
    <div className={`flex items-center ${currentSize.gap} select-none ${className}`}>
      {Emblem}
      
      <div className="flex flex-col justify-center leading-tight">
        <div className="flex items-center gap-2">
          <span className={`font-black tracking-tight text-slate-900 dark:text-white ${currentSize.text} font-sans`}>
            PANEZAI
          </span>
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 text-white shadow-md shadow-purple-600/30 border border-white/20">
            AI
          </span>
        </div>
        
        {subtitle && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`${currentSize.sub} font-extrabold tracking-[0.22em] text-purple-400/90 uppercase`}>
              Think • Create • Learn
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400 animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}
