import React from 'react';

export interface PanezaiLogoProps {
  variant?: 'full' | 'icon' | 'mark' | 'badge';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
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
  // Dimensions map for different display contexts
  const sizeMap = {
    xs: { icon: 22, text: 'text-xs', sub: 'text-[7px]' },
    sm: { icon: 30, text: 'text-sm', sub: 'text-[8px]' },
    md: { icon: 42, text: 'text-base', sub: 'text-[9px]' },
    lg: { icon: 54, text: 'text-xl', sub: 'text-[11px]' },
    xl: { icon: 72, text: 'text-3xl', sub: 'text-xs' }
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const iconPx = currentSize.icon;

  // Professional SVG blending Intelligence (Brain & Spark), Connectivity (Nodes), and Core Colors (Purple, Black, White)
  const Emblem = (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      {/* Dynamic ambient purple backlight glow */}
      {animated && (
        <div 
          className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-600/50 via-fuchsia-600/30 to-indigo-600/40 blur-md pointer-events-none -z-10 transition-opacity duration-300 group-hover:opacity-100 opacity-80"
          style={{ 
            width: iconPx * 1.2, 
            height: iconPx * 1.2, 
            left: -iconPx * 0.1, 
            top: -iconPx * 0.1 
          }}
        />
      )}

      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 hover:scale-105 select-none"
      >
        <defs>
          {/* Deep Obsidian Black Background Gradient */}
          <linearGradient id="pz-core-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#180b2b" />
            <stop offset="45%" stopColor="#0b0416" />
            <stop offset="100%" stopColor="#020005" />
          </linearGradient>

          {/* Electric Purple to Neon Violet Border Gradient */}
          <linearGradient id="pz-shield-border" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="25%" stopColor="#c084fc" />
            <stop offset="60%" stopColor="#7e22ce" />
            <stop offset="85%" stopColor="#3b0764" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>

          {/* White-to-Purple Gradient for the Monogram Stem */}
          <linearGradient id="pz-stem-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#f3e8ff" />
            <stop offset="70%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>

          {/* Brain Cortex & Neural Arc Gradient */}
          <linearGradient id="pz-brain-cortex" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#e879f9" />
            <stop offset="60%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>

          {/* Inner Brain Wave Arc Gradient */}
          <linearGradient id="pz-brain-inner" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f0abfc" />
            <stop offset="50%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>

          {/* Synapse Connection Circuit Lines */}
          <linearGradient id="pz-synapse-line" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#c084fc" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.2" />
          </linearGradient>

          {/* Glowing Radial Spark Core */}
          <radialGradient id="pz-spark-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#f5d0fe" />
            <stop offset="75%" stopColor="#c084fc" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
          </radialGradient>

          {/* High-Tech Neural Glow Filter */}
          <filter id="pz-neural-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Sharp White Spark Filter */}
          <filter id="pz-spark-bloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* 1. Outer Hexagonal Shield with Obsidian Black Depth & Electric Border */}
        <rect
          x="5"
          y="5"
          width="110"
          height="110"
          rx="32"
          fill="url(#pz-core-bg)"
          stroke="url(#pz-shield-border)"
          strokeWidth="3.5"
        />

        {/* Subtle Obsidian Grid & Circuit Backdrop */}
        <path
          d="M20 60 H40 M80 60 H100 M60 20 V35 M60 85 V100"
          stroke="#581c87"
          strokeWidth="1"
          strokeDasharray="2 3"
          opacity="0.4"
        />

        {/* 2. CONNECTIVITY: Synaptic Network Lines (interconnecting node bridges) */}
        <g stroke="url(#pz-synapse-line)" strokeWidth="1.5" strokeLinecap="round" opacity="0.85">
          {/* Bridge from vertical stem to brain lobes */}
          <line x1="38" y1="36" x2="62" y2="28" />
          <line x1="62" y1="28" x2="84" y2="40" />
          <line x1="84" y1="40" x2="78" y2="64" />
          <line x1="78" y1="64" x2="56" y2="68" />
          <line x1="56" y1="68" x2="38" y2="56" />
          
          {/* Stem connection down */}
          <line x1="38" y1="56" x2="38" y2="88" strokeWidth="2" />
          <line x1="38" y1="74" x2="54" y2="88" strokeDasharray="3 3" opacity="0.6" />
        </g>

        {/* 3. MONOGRAM "P" & BRAIN CORTEX (INTELLIGENCE) */}
        {/* Modern Vertical Stem of the "P" - Solid, Sharp, White/Purple */}
        <path
          d="M32 28 C32 25.5 34 23.5 36.5 23.5 H40 C42.5 23.5 44 25.5 44 28 V90 C44 92.5 42 94.5 39.5 94.5 H36.5 C34 94.5 32 92.5 32 90 Z"
          fill="url(#pz-stem-grad)"
          filter="drop-shadow(0 4px 6px rgba(0,0,0,0.5))"
        />

        {/* Brain Cortex Hemisphere - Outer Upper Lobe (Smooth Organic Curvature of 'P') */}
        <path
          d="M44 24 C56 20 74 21 86 32 C97 42 95 58 84 66 C74 74 58 73 44 72"
          stroke="url(#pz-brain-cortex)"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          filter="url(#pz-neural-glow)"
        />

        {/* Inner Brain Cortex Fold / Cognitive Convolutions (Gyri Folds) */}
        <path
          d="M44 38 C54 34 68 35 75 42 C82 48 80 57 72 61 C64 65 52 63 44 60"
          stroke="url(#pz-brain-inner)"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Central Core Brain Synapse Loop */}
        <path
          d="M52 46 C58 43 66 44 68 49 C70 54 64 56 58 55"
          stroke="#ffffff"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.8"
          fill="none"
        />

        {/* 4. CONNECTIVITY: Neural Synaptic Nodes (Constellation of intelligence junctions) */}
        {/* Node 1: Apex Top (Where Spark emanates) */}
        <circle cx="62" cy="28" r="4.5" fill="#ffffff" filter="url(#pz-spark-bloom)" />
        <circle cx="62" cy="28" r="2.5" fill="#c084fc" />

        {/* Node 2: Outer Lobe Apex (Frontal Cortex) */}
        <circle cx="84" cy="40" r="4" fill="#ffffff" filter="url(#pz-spark-bloom)" />
        <circle cx="84" cy="40" r="2" fill="#a855f7" />

        {/* Node 3: Inferior Temporal Lobe Corner */}
        <circle cx="78" cy="64" r="3.5" fill="#e879f9" />
        <circle cx="78" cy="64" r="1.5" fill="#ffffff" />

        {/* Node 4: Base of Loop Junction */}
        <circle cx="56" cy="68" r="3" fill="#c084fc" />

        {/* Node 5: Vertical Stem Upper Junction */}
        <circle cx="38" cy="36" r="3.5" fill="#ffffff" />
        
        {/* Node 6: Vertical Stem Middle Junction */}
        <circle cx="38" cy="56" r="3.5" fill="#ffffff" />

        {/* Node 7: Vertical Stem Terminal Synapse */}
        <circle cx="38" cy="88" r="4" fill="#a855f7" />
        <circle cx="38" cy="88" r="2" fill="#ffffff" />

        {/* Auxiliary Connected Node (Pioneering Intelligence) */}
        <circle cx="54" cy="88" r="2.5" fill="#c084fc" opacity="0.8" />

        {/* 5. INTELLIGENCE: Radiant Diamond Brain Spark (Crown of PANEZAI AI) */}
        {/* Ambient Glow Aura */}
        <circle cx="88" cy="25" r="14" fill="url(#pz-spark-glow)" />

        {/* Radiant 4-Point Diamond Spark */}
        <path
          d="M88 12 Q88 25 101 25 Q88 25 88 38 Q88 25 75 25 Q88 25 88 12 Z"
          fill="#ffffff"
          filter="url(#pz-spark-bloom)"
        />

        {/* Subtle Diagonal Spark Rays */}
        <path
          d="M81 18 L95 32 M95 18 L81 32"
          stroke="#f5d0fe"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Brilliant Center Nucleus */}
        <circle cx="88" cy="25" r="2.5" fill="#ffffff" />
      </svg>
    </div>
  );

  // Return emblem only when requested
  if (variant === 'icon' || variant === 'mark') {
    return Emblem;
  }

  // Modern compact badge format
  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-black/80 border border-purple-500/30 backdrop-blur-md shadow-lg shadow-purple-950/40 select-none ${className}`}>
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
    <div className={`flex items-center gap-3.5 select-none ${className}`}>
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
