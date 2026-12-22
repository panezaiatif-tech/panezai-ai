import React from 'react';
import { 
  Bell, X, Sparkles, Trophy, GraduationCap, Globe, Cpu, CheckCircle2, ArrowRight 
} from 'lucide-react';
import { ANNIVERSARY_COLORS } from '../types/anniversary';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const AnniversaryNotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  onNavigateTab
}) => {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'notif-1',
      title: 'PANEZAI AI 2027 Anniversary Special Edition Released!',
      category: 'Anniversary Milestone',
      time: 'Just now',
      desc: 'Experience the brand-new 2027 anniversary design with 8 luxury themes, fireworks effects, golden ring branding, and enhanced speed.',
      icon: <Sparkles className="w-4 h-4 text-amber-400" />,
      badge: 'Major 2027 Update',
      actionTab: 'home'
    },
    {
      id: 'notif-2',
      title: '2026–2027 World Intelligence & Global Knowledge Engine',
      category: 'Intelligence System',
      time: '1 hour ago',
      desc: 'Explore 195+ sovereign countries, 10-point investigative news feeds, real-time Open-Meteo weather radar, and deep Balochistan district profiles.',
      icon: <Globe className="w-4 h-4 text-cyan-400" />,
      badge: 'World Hub',
      actionTab: 'world'
    },
    {
      id: 'notif-3',
      title: '3D Science & Interactive Education Lab Activated',
      category: 'Study Center',
      time: '2 hours ago',
      desc: 'Explore beating 3D human anatomy, Bohr atomic shells, molecular crystals, and parabolic physics trajectories with full 360° controls.',
      icon: <GraduationCap className="w-4 h-4 text-purple-400" />,
      badge: '3D Interactive',
      actionTab: 'study'
    },
    {
      id: 'notif-4',
      title: '9-Voice High-Fidelity Assistant Optimized',
      category: 'Voice Assistant',
      time: 'Today',
      desc: 'Audition adult female, deep male, student, and wise elder voices with sub-second response times and multilingual Urdu/Pashto/Arabic support.',
      icon: <Cpu className="w-4 h-4 text-emerald-400" />,
      badge: 'Low Latency',
      actionTab: 'voice-studio'
    },
    {
      id: 'notif-5',
      title: '2026–2027 Sports Center Live',
      category: 'Global Sports',
      time: 'Today',
      desc: 'Verified fixture schedules and analysis covering FIFA World Cup 2026, ICC cricket championships, and Formula 1 technical regulations.',
      icon: <Trophy className="w-4 h-4 text-pink-400" />,
      badge: 'Sports Center',
      actionTab: 'world'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="max-w-lg w-full max-h-[85vh] overflow-y-auto bg-gradient-to-b from-[#130d2a] via-[#0d091e] to-[#070510] border border-[#FFD700]/50 rounded-3xl p-6 space-y-5 shadow-2xl shadow-purple-950/80 text-xs text-slate-300">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#FFD700]/20 border border-[#FFD700]/50 text-amber-400">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">2027 Anniversary Notifications</h3>
              <p className="text-[11px] text-purple-300">New Year intelligence releases & feature alerts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/80 hover:border-purple-500/50 transition-colors space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-400">
                  {n.icon}
                  {n.category}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{n.time}</span>
              </div>

              <h4 className="text-sm font-bold text-white">{n.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{n.desc}</p>

              <div className="pt-2 flex items-center justify-between text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 font-semibold">
                  {n.badge}
                </span>

                {onNavigateTab && (
                  <button
                    onClick={() => {
                      onNavigateTab(n.actionTab);
                      onClose();
                    }}
                    className="flex items-center gap-1 text-[#FFD700] hover:text-amber-300 font-bold"
                  >
                    Open View <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-2 border-t border-slate-800 text-center">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
          >
            Mark All as Read & Close
          </button>
        </div>
      </div>
    </div>
  );
};
