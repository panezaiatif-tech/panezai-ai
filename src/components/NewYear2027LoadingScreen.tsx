import React, { useEffect, useState } from 'react';
import PanezaiLogo from './PanezaiLogo';
import { OFFICIAL_BRANDING_2027 } from '../types/anniversary';

interface LoadingScreenProps {
  onFinish?: () => void;
  minDurationMs?: number;
}

export const NewYear2027LoadingScreen: React.FC<LoadingScreenProps> = ({
  onFinish,
  minDurationMs = 1200
}) => {
  const [progress, setProgress] = useState(15);
  const [phaseText, setPhaseText] = useState('Initializing 2027 Multimodal Engine...');

  useEffect(() => {
    const phases = [
      { at: 35, text: 'Calibrating 2027 Neural Architecture...' },
      { at: 65, text: 'Synchronizing Global Knowledge & World Intelligence...' },
      { at: 85, text: 'Activating 9 Spoken Voice Personas...' },
      { at: 100, text: 'Welcome to PANEZAI AI 2027' }
    ];

    let currentPhase = 0;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + Math.floor(Math.random() * 15 + 10));
        if (currentPhase < phases.length && next >= phases[currentPhase].at) {
          setPhaseText(phases[currentPhase].text);
          currentPhase++;
        }
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            if (onFinish) onFinish();
          }, 350);
        }
        return next;
      });
    }, minDurationMs / 6);

    return () => clearInterval(interval);
  }, [minDurationMs, onFinish]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070510] text-white p-6 overflow-hidden select-none">
      {/* Ambient background glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-[#7138FF]/40 via-[#FFD700]/20 to-[#00CFFF]/30 blur-3xl pointer-events-none -z-10 animate-pulse" />

      <div className="flex flex-col items-center text-center space-y-6 max-w-sm w-full">
        {/* Emblem with animated golden ring */}
        <PanezaiLogo size="2xl" variant="mark" animated={true} />

        <div className="space-y-2">
          <div className="flex items-center justify-center gap-2">
            <span className="text-3xl font-black tracking-tight text-white font-sans">
              PANEZAI
            </span>
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-black uppercase tracking-wider bg-gradient-to-r from-[#7138FF] via-[#00CFFF] to-[#FFD700] text-slate-950 shadow-md">
              AI
            </span>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-[#FFD700]/20 via-purple-900/60 to-[#00CFFF]/20 border border-[#FFD700]/50 text-amber-300 text-xs font-black tracking-widest uppercase">
            <span>✨ 2027 ANNIVERSARY EDITION ✨</span>
          </div>

          <p className="text-xs uppercase tracking-widest font-extrabold text-cyan-300 pt-1">
            {OFFICIAL_BRANDING_2027.loadingSubtitle}
          </p>
        </div>

        {/* Loading Progress Bar */}
        <div className="w-full space-y-2 pt-4">
          <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7138FF] via-[#00CFFF] to-[#FFD700] transition-all duration-300 shadow-md shadow-amber-400/50"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>{phaseText}</span>
            <span className="font-bold text-[#FFD700]">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
