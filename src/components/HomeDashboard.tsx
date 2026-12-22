import React, { useState } from 'react';
import { 
  Sparkles, Mic, Image, Video, Search, GraduationCap, Code, 
  Languages, AlertTriangle, ArrowRight, Music, AudioLines, 
  MessageSquare, Compass, Zap, Flame, Clock, Send, Star, ShieldCheck, Globe
} from 'lucide-react';
import PanezaiLogo from './PanezaiLogo';
import CreatorBadge from './CreatorBadge';
import { UserProfile, Conversation } from '../types';

interface HomeDashboardProps {
  user: UserProfile | null;
  conversations: Conversation[];
  onStartChat: (prompt?: string) => void;
  onOpenVoice: () => void;
  onNavigateTab: (tab: string) => void;
  onSelectConversation: (id: string) => void;
}

export const QUICK_PROMPTS = [
  { label: 'Explain Quantum Physics simply', icon: '⚛️', prompt: 'Explain the core principles of quantum physics using simple real-world analogies and examples.' },
  { label: 'Solve MDCAT Biology MCQs', icon: '🧬', prompt: 'Provide 5 high-yield MDCAT Biology practice MCQs with detailed explanations for each option.' },
  { label: 'Build a React Tailwind Navbar', icon: '💻', prompt: 'Write a responsive, modern React navigation bar using Tailwind CSS with glassmorphism styling.' },
  { label: 'Translate English to Urdu', icon: '🌐', prompt: 'Translate this text into natural Urdu and provide Roman Urdu pronunciation tips.' },
  { label: 'Summarize Artificial Intelligence trends', icon: '📈', prompt: 'What are the top 3 breakthrough artificial intelligence research trends right now? Provide a concise breakdown.' }
];

export default function HomeDashboard({
  user,
  conversations,
  onStartChat,
  onOpenVoice,
  onNavigateTab,
  onSelectConversation
}: HomeDashboardProps) {
  const [quickInput, setQuickInput] = useState('');

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;
    onStartChat(quickInput.trim());
    setQuickInput('');
  };

  const featureCards = [
    {
      id: 'world',
      tab: 'world',
      title: '2026 World Intelligence',
      badge: '195+ Countries · 2026 Events',
      desc: '10-point investigative news briefs, Jan–Dec 2026 calendar, sovereign dossiers, Pakistan & Balochistan hub, and live weather radar.',
      icon: <Globe className="text-cyan-400" size={24} />,
      bg: 'from-purple-950/70 via-indigo-950/50 to-slate-900 border-purple-500/40 hover:border-purple-400'
    },
    {
      id: 'voice-studio',
      tab: 'voice-studio',
      title: '9-Voice AI Assistant',
      badge: '9 Personalities',
      desc: 'Real-time spoken dialogue with natural emotions. Audition young, teen, deep, and mature voices.',
      icon: <Mic className="text-purple-400" size={24} />,
      bg: 'from-purple-950/60 to-slate-900 border-purple-500/30 hover:border-purple-400',
      action: onOpenVoice
    },
    {
      id: 'study',
      tab: 'study',
      title: 'AI Study Center',
      badge: 'MDCAT / ECAT',
      desc: 'Interactive subject modules, practice MCQs, timed test generator, and instant step-by-step tutoring.',
      icon: <GraduationCap className="text-indigo-400" size={24} />,
      bg: 'from-indigo-950/60 to-slate-900 border-indigo-500/30 hover:border-indigo-400'
    },
    {
      id: 'coding',
      tab: 'coding',
      title: 'Coding & Website Builder',
      badge: 'Live Sandbox',
      desc: 'Generate clean scripts, debug errors, and preview interactive HTML/CSS/JS components in real time.',
      icon: <Code className="text-emerald-400" size={24} />,
      bg: 'from-emerald-950/60 to-slate-900 border-emerald-500/30 hover:border-emerald-400'
    },
    {
      id: 'research',
      tab: 'research',
      title: 'Web Research Studio',
      badge: 'Live Grounding',
      desc: 'Grounded in Google Search for current events, citations, verified links, and synthesized summaries.',
      icon: <Search className="text-cyan-400" size={24} />,
      bg: 'from-cyan-950/60 to-slate-900 border-cyan-500/30 hover:border-cyan-400'
    },
    {
      id: 'images',
      tab: 'images',
      title: 'AI Image Studio',
      badge: 'gemini-3.1-flash',
      desc: 'Text-to-image generator with photorealistic styles, aspect ratios, editing, and instant downloads.',
      icon: <Image className="text-pink-400" size={24} />,
      bg: 'from-pink-950/60 to-slate-900 border-pink-500/30 hover:border-pink-400'
    },
    {
      id: 'video',
      tab: 'video',
      title: 'AI Video Studio',
      badge: 'Veo Engine',
      desc: 'Convert text prompts or reference images into fluid HD videos with cinematic aspect ratios.',
      icon: <Video className="text-rose-400" size={24} />,
      bg: 'from-rose-950/60 to-slate-900 border-rose-500/30 hover:border-rose-400'
    },
    {
      id: 'translate',
      tab: 'translate',
      title: 'Language & Translation',
      badge: 'English • Urdu • Pashto',
      desc: 'High-accuracy translations with Roman Urdu, pronunciation guides, grammar polishing, and audio lessons.',
      icon: <Languages className="text-blue-400" size={24} />,
      bg: 'from-blue-950/60 to-slate-900 border-blue-500/30 hover:border-blue-400'
    },
    {
      id: 'emergency',
      tab: 'emergency',
      title: 'Emergency Assistant',
      badge: '1122 • 15 • 16',
      desc: 'Verified Pakistan emergency helplines, location-aware hospitals, and rapid first-aid protocols.',
      icon: <AlertTriangle className="text-amber-400" size={24} />,
      bg: 'from-amber-950/60 to-slate-900 border-amber-500/30 hover:border-amber-400'
    },
    {
      id: 'transcribe',
      tab: 'transcribe',
      title: 'Audio Transcriber',
      badge: '3.5-Transcribe',
      desc: 'Turn voice recordings, speeches, and lectures into formatted text, action items, and summaries.',
      icon: <AudioLines className="text-violet-400" size={24} />,
      bg: 'from-violet-950/60 to-slate-900 border-violet-500/30 hover:border-violet-400'
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl p-6 sm:p-10 bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/50 border border-purple-500/30 backdrop-blur-xl shadow-2xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/15 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none -ml-10 -mb-10" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4 max-w-2xl">
            <PanezaiLogo size="xl" variant="icon" className="hidden sm:flex mt-1 shrink-0" />
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/70 border border-purple-500/40 text-purple-300 text-xs font-bold shadow-sm">
                <Sparkles size={14} className="text-purple-400 animate-spin" />
                <span>Next-Generation AI Super Platform</span>
              </div>
              
              <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
                Welcome back, <span className="bg-gradient-to-r from-purple-300 via-fuchsia-200 to-indigo-300 bg-clip-text text-transparent">{user?.name || 'Explorer'}</span>!
              </h1>
              
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                Think, create, study, and research with PANEZAI AI. Equipped with 9 lifelike voices, code synthesis, live Google search grounding, and interactive 3D science labs.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto shrink-0">
            <button
              onClick={onOpenVoice}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-purple-900/40 transition hover:scale-105 active:scale-95"
            >
              <Mic size={16} className="text-white stroke-[2.5]" />
              <span>Live Voice Chat</span>
            </button>
            <button
              onClick={() => onNavigateTab('study')}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700/90 border border-purple-500/40 text-purple-200 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition hover:scale-105 active:scale-95 shadow-sm shadow-purple-900/20"
            >
              <GraduationCap size={16} className="text-purple-400" />
              <span>Study Center</span>
            </button>
          </div>
        </div>

        {/* Global Search / Prompt Bar */}
        <form onSubmit={handleQuickSubmit} className="relative mt-8 z-10">
          <div className="relative flex items-center">
            <input
              type="text"
              value={quickInput}
              onChange={(e) => setQuickInput(e.target.value)}
              placeholder="Ask anything across science, coding, translation, study, or research..."
              className="w-full pl-5 pr-28 py-4 rounded-2xl bg-slate-950/80 border border-purple-500/40 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400/40 shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black transition flex items-center gap-1.5 shadow-md shadow-purple-900/40"
            >
              <span>Ask AI</span>
              <Send size={13} className="stroke-[2.5]" />
            </button>
          </div>
        </form>

        {/* Quick Suggestion Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 z-10 relative">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 mr-1">
            <Flame size={13} className="text-purple-400" /> Hot Topics:
          </span>
          {QUICK_PROMPTS.map((qp, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onStartChat(qp.prompt)}
              className="px-3 py-1 rounded-xl bg-slate-900/80 hover:bg-purple-950/60 border border-purple-500/30 text-[11px] font-medium text-slate-300 hover:text-purple-200 transition flex items-center gap-1.5"
            >
              <span>{qp.icon}</span>
              <span>{qp.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Creator Picture & Developer Attribution Card (Displayed Prominently) */}
      <CreatorBadge variant="card" />

      {/* Core Studio Hub Grid (15 Feature Modules) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Compass size={18} className="text-purple-400" />
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              PANEZAI Super Studios & Engines
            </h2>
          </div>
          <span className="text-xs text-slate-400 font-semibold">15 Professional Modules</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((card) => (
            <div
              key={card.id}
              onClick={() => {
                if (card.action) card.action();
                else onNavigateTab(card.tab);
              }}
              className={`p-5 rounded-2xl bg-gradient-to-br ${card.bg} border transition-all duration-300 cursor-pointer hover:scale-[1.02] shadow-xl flex flex-col justify-between group`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                    {card.icon}
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white border border-white/15">
                    {card.badge}
                  </span>
                </div>

                <h3 className="text-base font-extrabold text-white mb-1.5 group-hover:text-purple-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-medium mb-4">
                  {card.desc}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs font-bold text-purple-300 group-hover:text-white">
                <span>Launch Studio</span>
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Chats Tray */}
      {conversations.length > 0 && (
        <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-indigo-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Recent Conversations</h3>
            </div>
            <button
              onClick={() => onNavigateTab('chats')}
              className="text-xs text-purple-400 hover:text-purple-300 font-bold"
            >
              View All ({conversations.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {conversations.slice(0, 3).map((conv) => (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className="p-3.5 rounded-2xl bg-slate-950/60 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-500/40 cursor-pointer transition flex flex-col justify-between"
              >
                <div>
                  <h4 className="text-xs font-bold text-white truncate mb-1">{conv.title}</h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1">
                    {conv.messages[conv.messages.length - 1]?.content || 'Empty chat'}
                  </p>
                </div>
                <div className="mt-2 text-[9px] text-purple-400 font-semibold flex items-center justify-between">
                  <span className="capitalize">{conv.mode} Mode</span>
                  <span>{new Date(conv.timestamp).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Creator Credit Persistent Footer */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
