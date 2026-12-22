// PANEZAI AI 2027 — NEW YEAR ANNIVERSARY SPECIAL EDITION CONFIGURATION

export type AnniversaryThemeId =
  | 'royal_purple'
  | 'golden_celebration'
  | 'midnight_galaxy'
  | 'electric_blue'
  | 'aurora_dreams'
  | 'diamond_white'
  | 'neon_future'
  | 'black_and_gold';

export interface AnniversaryTheme {
  id: AnniversaryThemeId;
  name: string;
  subtitle: string;
  accentColor: string;
  goldAccent: string;
  badgeBg: string;
  badgeBorder: string;
  userBubble: string;
  userBubbleBorder: string;
  aiCardBg: string;
  aiCardBorder: string;
  aiAccentLine: string;
  pageBg: string;
  headerBg: string;
  previewGradient: string;
  sparkleColor: string;
}

export const ANNIVERSARY_COLORS = {
  royalPurple: '#7138FF',
  midnightBlack: '#10101C',
  luxuryGold: '#FFD700',
  diamondWhite: '#FFFFFF',
  electricBlue: '#00CFFF',
  neonPink: '#FF42B7',
  celebrationViolet: '#B44AFF',
  auroraGradient: 'linear-gradient(135deg, #7138FF 0%, #00CFFF 33%, #FF42B7 66%, #FFD700 100%)'
};

export const OFFICIAL_BRANDING_2027 = {
  editionTitle: 'PANEZAI AI 2027',
  editionBadge: '2027 ANNIVERSARY EDITION',
  mainSlogan: 'NEW YEAR. NEW IDEAS. NEW INTELLIGENCE.',
  tagline: 'Your Intelligence Partner for a Brighter Future.',
  welcomeHeading: 'HAPPY NEW YEAR 2027',
  welcomeSub: 'WELCOME TO THE NEW ERA OF INTELLIGENCE',
  loadingSubtitle: 'A NEW YEAR. A NEW ERA. A SMARTER FUTURE.'
};

export const ANNIVERSARY_THEMES: Record<AnniversaryThemeId, AnniversaryTheme> = {
  royal_purple: {
    id: 'royal_purple',
    name: 'Royal Purple Anniversary',
    subtitle: 'Signature 2027 Royal Purple with Luxury Gold & Diamond Accents',
    accentColor: '#7138FF',
    goldAccent: '#FFD700',
    badgeBg: 'bg-purple-950/80 text-purple-200 border-purple-500/50',
    badgeBorder: 'border-purple-500/40',
    userBubble: 'bg-gradient-to-r from-[#7138FF] via-[#8c52ff] to-[#00CFFF] text-white shadow-lg shadow-purple-950/50',
    userBubbleBorder: 'border border-purple-400/40',
    aiCardBg: 'bg-slate-900/90 backdrop-blur-xl',
    aiCardBorder: 'border border-purple-500/30 hover:border-purple-400/60 shadow-xl shadow-purple-950/20',
    aiAccentLine: 'bg-gradient-to-r from-[#7138FF] via-[#FFD700] to-[#00CFFF]',
    pageBg: 'bg-[#0b0816]',
    headerBg: 'bg-[#100b24]/90 border-purple-900/40',
    previewGradient: 'from-[#7138FF] via-[#B44AFF] to-[#FFD700]',
    sparkleColor: '#FFD700'
  },
  golden_celebration: {
    id: 'golden_celebration',
    name: 'Golden Celebration',
    subtitle: 'Prestige 24K Luxury Gold on Deep Obsidian & Amber Glow',
    accentColor: '#FFD700',
    goldAccent: '#FFA500',
    badgeBg: 'bg-amber-950/80 text-amber-200 border-amber-500/60',
    badgeBorder: 'border-amber-500/50',
    userBubble: 'bg-gradient-to-r from-[#B8860B] via-[#DAA520] to-[#FFD700] text-slate-950 font-semibold shadow-lg shadow-amber-950/60',
    userBubbleBorder: 'border border-amber-300/80',
    aiCardBg: 'bg-[#120f08]/90 backdrop-blur-xl',
    aiCardBorder: 'border border-amber-500/40 hover:border-amber-400/70 shadow-xl shadow-amber-950/30',
    aiAccentLine: 'bg-gradient-to-r from-[#FFD700] via-[#FFA500] to-[#FFE066]',
    pageBg: 'bg-[#0d0a05]',
    headerBg: 'bg-[#181308]/90 border-amber-900/50',
    previewGradient: 'from-[#B8860B] via-[#FFD700] to-[#FFF3B0]',
    sparkleColor: '#FFD700'
  },
  midnight_galaxy: {
    id: 'midnight_galaxy',
    name: 'Midnight Galaxy',
    subtitle: 'Deep Obsidian Space with Starry Electric Blue & Cyan Dust',
    accentColor: '#00CFFF',
    goldAccent: '#7138FF',
    badgeBg: 'bg-cyan-950/80 text-cyan-200 border-cyan-500/50',
    badgeBorder: 'border-cyan-500/40',
    userBubble: 'bg-gradient-to-r from-[#10101C] via-[#1a1a36] to-[#00CFFF] text-white shadow-lg shadow-cyan-950/60',
    userBubbleBorder: 'border border-cyan-400/40',
    aiCardBg: 'bg-[#0a0a14]/90 backdrop-blur-xl',
    aiCardBorder: 'border border-cyan-500/30 hover:border-cyan-400/60 shadow-xl shadow-cyan-950/20',
    aiAccentLine: 'bg-gradient-to-r from-[#00CFFF] via-[#7138FF] to-[#00F0FF]',
    pageBg: 'bg-[#06060c]',
    headerBg: 'bg-[#0d0d1a]/90 border-slate-800/80',
    previewGradient: 'from-[#10101C] via-[#1a1a36] to-[#00CFFF]',
    sparkleColor: '#00CFFF'
  },
  electric_blue: {
    id: 'electric_blue',
    name: 'Electric Blue Future',
    subtitle: 'High-Energy Neon Cyan, Cobalt Power & Pure Electric Flow',
    accentColor: '#00CFFF',
    goldAccent: '#00F0FF',
    badgeBg: 'bg-blue-950/80 text-blue-200 border-blue-500/50',
    badgeBorder: 'border-blue-500/40',
    userBubble: 'bg-gradient-to-r from-[#0055ff] via-[#0088ff] to-[#00CFFF] text-white shadow-lg shadow-blue-950/60',
    userBubbleBorder: 'border border-cyan-300/50',
    aiCardBg: 'bg-[#080e1a]/90 backdrop-blur-xl',
    aiCardBorder: 'border border-blue-500/35 hover:border-cyan-400/70 shadow-xl shadow-blue-950/30',
    aiAccentLine: 'bg-gradient-to-r from-[#0055ff] via-[#00CFFF] to-[#ffffff]',
    pageBg: 'bg-[#040812]',
    headerBg: 'bg-[#091122]/90 border-blue-900/50',
    previewGradient: 'from-[#0055ff] via-[#00CFFF] to-[#70e000]',
    sparkleColor: '#00CFFF'
  },
  aurora_dreams: {
    id: 'aurora_dreams',
    name: 'Aurora Dreams',
    subtitle: 'Harmonic 2027 Aurora Spectrum: Purple, Pink, Blue & Gold',
    accentColor: '#B44AFF',
    goldAccent: '#FFD700',
    badgeBg: 'bg-fuchsia-950/80 text-fuchsia-200 border-fuchsia-500/50',
    badgeBorder: 'border-fuchsia-500/40',
    userBubble: 'bg-gradient-to-r from-[#7138FF] via-[#FF42B7] to-[#FFD700] text-white font-medium shadow-lg shadow-fuchsia-950/50',
    userBubbleBorder: 'border border-pink-400/50',
    aiCardBg: 'bg-[#100818]/90 backdrop-blur-xl',
    aiCardBorder: 'border border-fuchsia-500/35 hover:border-pink-400/70 shadow-xl shadow-fuchsia-950/30',
    aiAccentLine: 'bg-gradient-to-r from-[#7138FF] via-[#FF42B7] to-[#FFD700]',
    pageBg: 'bg-[#0b0512]',
    headerBg: 'bg-[#160a22]/90 border-fuchsia-900/40',
    previewGradient: 'from-[#7138FF] via-[#FF42B7] to-[#FFD700]',
    sparkleColor: '#FF42B7'
  },
  diamond_white: {
    id: 'diamond_white',
    name: 'Diamond White Luxury',
    subtitle: 'Frosted Crystalline Glass, Diamond Shimmer & Platinum Trim',
    accentColor: '#FFFFFF',
    goldAccent: '#FFD700',
    badgeBg: 'bg-slate-900/80 text-slate-200 border-slate-600/60',
    badgeBorder: 'border-slate-400/40',
    userBubble: 'bg-gradient-to-r from-[#1e293b] via-[#334155] to-[#64748b] text-white shadow-lg shadow-slate-950/40',
    userBubbleBorder: 'border border-slate-300/40',
    aiCardBg: 'bg-slate-900/90 backdrop-blur-xl',
    aiCardBorder: 'border border-slate-600/40 hover:border-slate-300/70 shadow-xl shadow-slate-950/30',
    aiAccentLine: 'bg-gradient-to-r from-[#ffffff] via-[#cbd5e1] to-[#94a3b8]',
    pageBg: 'bg-[#090d16]',
    headerBg: 'bg-[#0f172a]/90 border-slate-700/60',
    previewGradient: 'from-[#475569] via-[#cbd5e1] to-[#ffffff]',
    sparkleColor: '#FFFFFF'
  },
  neon_future: {
    id: 'neon_future',
    name: 'Neon Future 2027',
    subtitle: 'Cyberpunk Cyber-Wave with Hot Neon Pink & Electric Violet',
    accentColor: '#FF42B7',
    goldAccent: '#00CFFF',
    badgeBg: 'bg-pink-950/80 text-pink-200 border-pink-500/50',
    badgeBorder: 'border-pink-500/40',
    userBubble: 'bg-gradient-to-r from-[#B44AFF] via-[#FF42B7] to-[#FF007F] text-white shadow-lg shadow-pink-950/60',
    userBubbleBorder: 'border border-pink-300/60',
    aiCardBg: 'bg-[#130718]/90 backdrop-blur-xl',
    aiCardBorder: 'border border-pink-500/40 hover:border-pink-300/80 shadow-xl shadow-pink-950/30',
    aiAccentLine: 'bg-gradient-to-r from-[#FF42B7] via-[#B44AFF] to-[#00CFFF]',
    pageBg: 'bg-[#0e0412]',
    headerBg: 'bg-[#1c0824]/90 border-pink-900/50',
    previewGradient: 'from-[#B44AFF] via-[#FF42B7] to-[#00CFFF]',
    sparkleColor: '#FF42B7'
  },
  black_and_gold: {
    id: 'black_and_gold',
    name: 'Black and Gold Premium',
    subtitle: 'Pure Midnight Noir Obsidian with Royal 2027 Gold Leaf Edges',
    accentColor: '#FFD700',
    goldAccent: '#FFFFFF',
    badgeBg: 'bg-black text-amber-300 border-amber-400/60',
    badgeBorder: 'border-amber-400/50',
    userBubble: 'bg-gradient-to-r from-[#000000] via-[#1a1405] to-[#B8860B] text-amber-200 shadow-xl shadow-black/80',
    userBubbleBorder: 'border border-amber-400/60',
    aiCardBg: 'bg-[#070707]/95 backdrop-blur-xl',
    aiCardBorder: 'border border-amber-500/40 hover:border-amber-300/80 shadow-2xl shadow-black/90',
    aiAccentLine: 'bg-gradient-to-r from-[#000000] via-[#FFD700] to-[#FFFFFF]',
    pageBg: 'bg-[#050505]',
    headerBg: 'bg-[#0c0c0c]/95 border-amber-900/40',
    previewGradient: 'from-[#000000] via-[#B8860B] to-[#FFD700]',
    sparkleColor: '#FFD700'
  }
};
