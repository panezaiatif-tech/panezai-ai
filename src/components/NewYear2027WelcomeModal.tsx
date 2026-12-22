import React, { useState } from 'react';
import { Sparkles, X, ArrowRight, Volume2, ShieldCheck, Zap, Globe, Flame, Check } from 'lucide-react';
import PanezaiLogo from './PanezaiLogo';
import { CelebrationCanvas } from './CelebrationCanvas';
import { OFFICIAL_BRANDING_2027, ANNIVERSARY_THEMES, type AnniversaryThemeId } from '../types/anniversary';

interface NewYear2027WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToggleAnimations?: (enabled: boolean) => void;
  animationsEnabled?: boolean;
  activeTheme?: AnniversaryThemeId;
  onSelectTheme?: (theme: AnniversaryThemeId) => void;
  onPlaySound?: () => void;
}

export const NewYear2027WelcomeModal: React.FC<NewYear2027WelcomeModalProps> = ({
  isOpen,
  onClose,
  onToggleAnimations,
  animationsEnabled = true,
  activeTheme = 'royal_purple',
  onSelectTheme
}) => {
  const [selectedTheme, setSelectedTheme] = useState<AnniversaryThemeId>(activeTheme);

  if (!isOpen) return null;

  const handleEnter = () => {
    if (onSelectTheme && selectedTheme !== activeTheme) {
      onSelectTheme(selectedTheme);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl overflow-y-auto animate-in fade-in duration-300">
      {/* Celebratory Fireworks Canvas */}
      {animationsEnabled && <CelebrationCanvas intensity="fireworks" />}

      {/* Main Glassmorphic Welcome Card */}
      <div className="relative z-20 max-w-2xl w-full my-8 p-6 sm:p-10 rounded-3xl bg-gradient-to-b from-[#160e2e]/95 via-[#0e081e]/95 to-[#06040c]/98 border border-[#FFD700]/50 shadow-2xl shadow-purple-950/80 text-center space-y-6 overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-gradient-to-tr from-[#7138FF] via-[#FFD700]/30 to-[#00CFFF]/40 blur-3xl pointer-events-none -z-10" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors"
          title="Close Welcome Screen"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Anniversary Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFD700]/20 via-purple-900/60 to-[#00CFFF]/20 border border-[#FFD700]/60 text-amber-300 text-xs font-black tracking-widest uppercase shadow-lg shadow-purple-950/50">
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
          <span>OFFICIAL 2027 NEW YEAR SPECIAL EDITION</span>
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
        </div>

        {/* Big Glowing 2027 Typography */}
        <div className="space-y-1">
          <div className="text-xs uppercase tracking-[0.35em] text-cyan-300 font-extrabold">
            {OFFICIAL_BRANDING_2027.welcomeSub}
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FFD700] via-[#ffffff] to-[#00CFFF] drop-shadow-md py-1">
            {OFFICIAL_BRANDING_2027.welcomeHeading}
          </h1>
        </div>

        {/* Logo Reveal */}
        <div className="flex justify-center py-2">
          <PanezaiLogo size="2xl" variant="full" animated={animationsEnabled} />
        </div>

        {/* Slogan & Tagline */}
        <div className="space-y-1.5 max-w-md mx-auto">
          <div className="text-sm sm:text-base font-extrabold text-white tracking-wide">
            {OFFICIAL_BRANDING_2027.mainSlogan}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            "{OFFICIAL_BRANDING_2027.tagline}"
          </p>
        </div>

        {/* Quick Theme Selector Preview */}
        <div className="pt-2 border-t border-slate-800/80 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            Select Your 2027 Anniversary Theme:
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-left">
            {(Object.keys(ANNIVERSARY_THEMES) as AnniversaryThemeId[]).map((tId) => {
              const th = ANNIVERSARY_THEMES[tId];
              const isSelected = selectedTheme === tId;
              return (
                <button
                  key={tId}
                  onClick={() => setSelectedTheme(tId)}
                  className={`p-2 rounded-xl border text-xs transition-all relative ${
                    isSelected
                      ? 'border-[#FFD700] bg-purple-950/70 shadow-md shadow-purple-900/40 text-white font-bold'
                      : 'border-slate-800 bg-slate-950/60 hover:border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`w-3 h-3 rounded-full bg-gradient-to-tr ${th.previewGradient}`} />
                    {isSelected && <Check className="w-3 h-3 text-amber-400" />}
                  </div>
                  <div className="text-[11px] truncate">{th.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={handleEnter}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#FFD700] via-[#FFA500] to-[#7138FF] text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-amber-950/50 hover:brightness-110 transition-all flex items-center justify-center gap-2 group"
          >
            <span>ENTER PANEZAI AI 2027</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          {onToggleAnimations && (
            <button
              onClick={() => onToggleAnimations(!animationsEnabled)}
              className="px-4 py-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300"
            >
              FX: {animationsEnabled ? '🎉 On' : '⚡ Off (Fast)'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
