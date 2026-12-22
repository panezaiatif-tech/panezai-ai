import React, { useState } from 'react';

export interface PanezaiLogoProps {
  variant?: 'full' | 'icon' | 'mark' | 'badge' | 'official' | 'splash' | 'appIcon';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  animated?: boolean;
  className?: string;
  subtitle?: boolean;
  showAnniversaryBadge?: boolean;
}

export default function PanezaiLogo({
  variant = 'full',
  size = 'md',
  animated = true,
  className = '',
  subtitle = true,
  showAnniversaryBadge = true
}: PanezaiLogoProps) {
  const [imageError, setImageError] = useState(false);

  // Dimensions map for different display contexts
  const sizeMap = {
    xs: { icon: 26, text: 'text-xs', sub: 'text-[7px]', badge: 'text-[7px] px-1 py-0.2', gap: 'gap-1.5' },
    sm: { icon: 34, text: 'text-sm', sub: 'text-[8.5px]', badge: 'text-[8px] px-1.5 py-0.5', gap: 'gap-2' },
    md: { icon: 44, text: 'text-base', sub: 'text-[9.5px]', badge: 'text-[9px] px-2 py-0.5', gap: 'gap-2.5' },
    lg: { icon: 58, text: 'text-xl', sub: 'text-xs', badge: 'text-[10px] px-2.5 py-0.5', gap: 'gap-3' },
    xl: { icon: 80, text: 'text-2xl', sub: 'text-sm', badge: 'text-xs px-3 py-1', gap: 'gap-3.5' },
    '2xl': { icon: 110, text: 'text-4xl', sub: 'text-base', badge: 'text-sm px-4 py-1.5', gap: 'gap-4' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const iconPx = currentSize.icon;

  // 2027 Anniversary Futuristic AI Emblem with Golden Luxury Ring & Ambient Glow
  const Emblem = (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      {/* Ambient Multi-Layer Glow (Purple, Electric Blue & Luxury Gold) */}
      {animated && (
        <>
          <div 
            className="absolute rounded-full bg-gradient-to-tr from-[#7138FF] via-[#FFD700] to-[#00CFFF] blur-md opacity-70 pointer-events-none -z-10 animate-pulse"
            style={{ 
              width: iconPx * 1.25, 
              height: iconPx * 1.25, 
              left: -iconPx * 0.125, 
              top: -iconPx * 0.125 
            }}
          />
          <div 
            className="absolute rounded-full bg-[#FFD700] blur-xl opacity-30 pointer-events-none -z-10"
            style={{ 
              width: iconPx * 1.4, 
              height: iconPx * 1.4, 
              left: -iconPx * 0.2, 
              top: -iconPx * 0.2 
            }}
          />
        </>
      )}

      {/* Futuristic Emblem Container with 2027 Luxury Golden Anniversary Ring */}
      <div 
        className="relative rounded-2xl p-[2px] bg-gradient-to-br from-[#FFD700] via-[#7138FF] to-[#00CFFF] shadow-xl shadow-purple-950/60 transition-transform duration-300 hover:scale-105 select-none"
        style={{ width: `${iconPx}px`, height: `${iconPx}px` }}
      >
        <div className="w-full h-full rounded-[14px] bg-[#0c0818] overflow-hidden flex items-center justify-center relative border border-[#FFD700]/40">
          {!imageError ? (
            <img
              src="/panezai-logo.png"
              alt="PANEZAI AI 2027 Anniversary Emblem"
              onError={() => setImageError(true)}
              className="w-full h-full object-contain p-1 rounded-xl select-none"
              loading="eager"
            />
          ) : (
            /* High-Fidelity 2027 AI Neural Vector Core */
            <svg
              width="100%"
              height="100%"
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="select-none"
            >
              <defs>
                <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF3B0" />
                  <stop offset="40%" stopColor="#FFD700" />
                  <stop offset="70%" stopColor="#B8860B" />
                  <stop offset="100%" stopColor="#FFD700" />
                </linearGradient>
                <linearGradient id="aiCore" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7138FF" />
                  <stop offset="60%" stopColor="#00CFFF" />
                  <stop offset="100%" stopColor="#B44AFF" />
                </linearGradient>
              </defs>

              {/* Deep midnight backdrop with neural grid */}
              <rect width="120" height="120" rx="24" fill="#0c0818" />

              {/* Luxury Golden Anniversary Ring */}
              <circle cx="60" cy="60" r="48" stroke="url(#goldRing)" strokeWidth="3" strokeDasharray="6 3" />
              <circle cx="60" cy="60" r="44" stroke="#7138FF" strokeWidth="1.5" opacity="0.6" />

              {/* Neural Monogram P and AI Sparks */}
              <path d="M36 28 H50 V92 H36 Z" fill="#ffffff" />
              <path 
                d="M50 28 C68 20 90 24 94 42 C98 56 86 68 70 70 C58 72 50 72 50 72" 
                stroke="url(#aiCore)" 
                strokeWidth="8" 
                strokeLinecap="round" 
                fill="none" 
              />

              {/* Neural Synapse Nodes */}
              <circle cx="60" cy="60" r="5" fill="#FFD700" />
              <circle cx="78" cy="42" r="4.5" fill="#00CFFF" />
              <circle cx="92" cy="50" r="3.5" fill="#FFFFFF" />
              <circle cx="43" cy="86" r="4" fill="#7138FF" />

              {/* 2027 Star Burst */}
              <path d="M60 12 L62 20 L70 22 L62 24 L60 32 L58 24 L50 22 L58 20 Z" fill="#FFD700" />
            </svg>
          )}

          {/* Tiny 2027 Gold Corner Crest */}
          <div className="absolute bottom-0 right-0 px-1 py-0.2 bg-gradient-to-r from-[#FFD700] to-[#FFA500] rounded-tl-md text-[7px] font-black text-slate-950 tracking-tighter select-none shadow-sm">
            2027
          </div>
        </div>
      </div>
    </div>
  );

  // Return emblem only when requested
  if (variant === 'icon' || variant === 'mark' || variant === 'appIcon') {
    return Emblem;
  }

  // Official Full Art Poster Display
  if (variant === 'official' || variant === 'splash') {
    return (
      <div className={`relative flex flex-col items-center justify-center p-6 rounded-3xl bg-[#0e0920]/90 border border-[#FFD700]/40 backdrop-blur-2xl shadow-2xl shadow-purple-950/80 overflow-hidden text-center ${className}`}>
        {animated && (
          <div className="absolute -inset-10 bg-gradient-to-tr from-[#7138FF]/40 via-[#FFD700]/20 to-[#00CFFF]/30 blur-3xl pointer-events-none -z-10 animate-pulse" />
        )}
        
        <div className="relative group cursor-pointer mb-2">
          {Emblem}
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl sm:text-3xl font-black tracking-tight text-white font-sans">
              PANEZAI
            </span>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase tracking-wider bg-gradient-to-r from-[#7138FF] via-[#00CFFF] to-[#FFD700] text-slate-950 shadow-md border border-white/40">
              AI
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#FFD700]/20 via-purple-900/60 to-[#00CFFF]/20 border border-[#FFD700]/50 text-amber-300 text-xs font-black tracking-widest uppercase">
            <span>✨ 2027 ANNIVERSARY EDITION ✨</span>
          </div>

          <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed pt-1">
            NEW YEAR. NEW IDEAS. NEW INTELLIGENCE.
          </p>
        </div>
      </div>
    );
  }

  // Modern compact badge format
  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#0c0818]/90 border border-[#FFD700]/50 backdrop-blur-md shadow-lg shadow-purple-950/50 select-none ${className}`}>
        {Emblem}
        <div className="flex items-center gap-1.5">
          <span className="font-black text-xs tracking-wider text-white">
            PANEZAI AI
          </span>
          <span className="px-1.5 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-slate-950 font-mono shadow-sm">
            2027
          </span>
        </div>
      </div>
    );
  }

  // Full Brand Logo with 2027 Anniversary Edition Subtitle
  return (
    <div className={`flex items-center ${currentSize.gap} select-none ${className}`}>
      {Emblem}
      
      <div className="flex flex-col justify-center leading-tight">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className={`font-black tracking-tight text-white ${currentSize.text} font-sans drop-shadow-sm`}>
            PANEZAI
          </span>
          <span className="px-1.5 sm:px-2 py-0.5 rounded-md sm:rounded-lg text-[9px] sm:text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-[#7138FF] via-[#8c52ff] to-[#00CFFF] text-white shadow-md shadow-purple-600/40 border border-white/20">
            AI
          </span>

          {showAnniversaryBadge && (
            <span className={`${currentSize.badge} font-black uppercase tracking-wider bg-gradient-to-r from-[#FFD700] to-[#FFA500] text-slate-950 rounded-md shadow-sm font-mono flex items-center gap-1`}>
              <span>2027</span>
            </span>
          )}
        </div>
        
        {subtitle && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className={`${currentSize.sub} font-black tracking-[0.2em] bg-gradient-to-r from-[#FFD700] via-[#ffffff] to-[#00CFFF] bg-clip-text text-transparent uppercase`}>
              2027 ANNIVERSARY EDITION
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFD700] animate-ping" />
          </div>
        )}
      </div>
    </div>
  );
}
