import React from 'react';

export interface PanezaiChatLogoProps {
  variant?: 'full' | 'icon' | 'badge';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
  subtitle?: string;
}

export default function PanezaiChatLogo({
  variant = 'icon',
  size = 'md',
  animated = true,
  className = '',
  subtitle = 'Snaps & Messages'
}: PanezaiChatLogoProps) {
  const sizeMap = {
    xs: { icon: 20, text: 'text-xs', sub: 'text-[7px]' },
    sm: { icon: 28, text: 'text-sm', sub: 'text-[8px]' },
    md: { icon: 38, text: 'text-base', sub: 'text-[9px]' },
    lg: { icon: 48, text: 'text-xl', sub: 'text-[11px]' },
    xl: { icon: 60, text: 'text-2xl', sub: 'text-xs' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const iconPx = currentSize.icon;

  const Emblem = (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      {/* Dynamic ambient backlight */}
      {animated && (
        <div 
          className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-600/40 via-pink-600/30 to-violet-500/40 blur-md -z-10"
          style={{ width: iconPx * 1.15, height: iconPx * 1.15, left: -iconPx * 0.075, top: -iconPx * 0.075 }}
        />
      )}

      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 hover:scale-105"
      >
        <defs>
          {/* Chat Background Shield Gradient */}
          <linearGradient id="pz-chat-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2e1065" />
            <stop offset="50%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#090514" />
          </linearGradient>

          {/* Holographic Border Gradient */}
          <linearGradient id="pz-chat-border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="30%" stopColor="#c084fc" />
            <stop offset="70%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>

          {/* Primary Bubble Gradient */}
          <linearGradient id="pz-chat-bubble" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="50%" stopColor="#ec4899" />
            <stop offset="100%" stopColor="#7e22ce" />
          </linearGradient>

          {/* Secondary Front Bubble Gradient */}
          <linearGradient id="pz-chat-bubble-front" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#e0e7ff" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>

          {/* Neon Glow Filter */}
          <filter id="pz-chat-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Squircle Container */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="26"
          fill="url(#pz-chat-bg)"
          stroke="url(#pz-chat-border)"
          strokeWidth="3"
        />

        {/* Dynamic Holographic Sparkle Behind */}
        <path
          d="M80 18 Q80 23 85 23 Q80 23 80 28 Q80 23 75 23 Q80 23 80 18 Z"
          fill="#38bdf8"
          filter="url(#pz-chat-glow)"
        />

        {/* Back Speech Bubble (Depth Layer) */}
        <path
          d="M26 30 C26 24 31 19 37 19 L65 19 C71 19 76 24 76 30 L76 48 C76 54 71 59 65 59 L48 59 L34 71 L36 59 L37 59 C31 59 26 54 26 48 Z"
          fill="url(#pz-chat-bubble)"
          opacity="0.85"
        />

        {/* Front Interlocking Primary Sleek Chat Bubble */}
        <path
          d="M20 40 C20 32 26.5 26 35 26 L65 26 C73.5 26 80 32 80 40 L80 54 C80 62 73.5 68 65 68 L58 68 L46 80 L48 68 L35 68 C26.5 68 20 62 20 54 Z"
          fill="url(#pz-chat-bg)"
          stroke="url(#pz-chat-border)"
          strokeWidth="2.5"
        />

        {/* Three Intelligent Glowing Pulse Dots Inside the Bubble */}
        <circle cx="36" cy="47" r="4.5" fill="#ec4899" filter="url(#pz-chat-glow)" />
        <circle cx="50" cy="47" r="5" fill="#ffffff" filter="url(#pz-chat-glow)" />
        <circle cx="64" cy="47" r="4.5" fill="#38bdf8" filter="url(#pz-chat-glow)" />

        {/* Inner high-tech AI sparkle smile/accent curve */}
        <path
          d="M38 56 Q50 63 62 56"
          stroke="url(#pz-chat-border)"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />

        {/* Little Floating Heart / Ghost Particle (Snap style nod) */}
        <circle cx="72" cy="74" r="3" fill="#ec4899" opacity="0.9" />
        <circle cx="24" cy="22" r="2" fill="#c084fc" opacity="0.8" />
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return Emblem;
  }

  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-950/70 border border-purple-500/40 backdrop-blur-md shadow-lg shadow-purple-900/20 ${className}`}>
        {Emblem}
        <div className="flex flex-col text-left">
          <span className="font-extrabold text-xs tracking-wide text-white flex items-center gap-1">
            <span>PANEZAI</span>
            <span className="text-purple-300 font-black">CHAT</span>
          </span>
          <span className="text-[8px] text-purple-300/80 font-medium">Real-time & Snaps</span>
        </div>
      </div>
    );
  }

  // Full Brand Logo with stylish typography
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {Emblem}
      
      <div className="flex flex-col justify-center leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight text-white ${currentSize.text} font-sans`}>
            PANEZAI
          </span>
          <span className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 text-white shadow-md shadow-pink-600/30">
            CHAT
          </span>
        </div>
        
        {subtitle && (
          <span className={`${currentSize.sub} font-bold tracking-[0.15em] text-purple-300/80 uppercase mt-0.5 flex items-center gap-1`}>
            <span>{subtitle}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </span>
        )}
      </div>
    </div>
  );
}
