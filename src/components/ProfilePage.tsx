import React from 'react';
import { User, MessageSquare, FileText, Image, Shield, Sparkles, Globe, Volume2, Bell, Settings, LogOut } from 'lucide-react';
import { UserProfile, UsageStats } from '../types';

interface ProfilePageProps {
  user: UserProfile | null;
  stats: UsageStats;
  onLogout: () => void;
  onNavigateToTab: (tab: string) => void;
}

export default function ProfilePage({ user, stats, onLogout, onNavigateToTab }: ProfilePageProps) {
  if (!user) return null;

  const getAvatarFallback = (pic: string) => {
    switch (pic) {
      case 'avatar_futuristic': return '🚀';
      case 'avatar_minimal': return '⚡';
      case 'avatar_creative': return '🎨';
      case 'avatar_academic': return '🧠';
      default: return '👤';
    }
  };

  return (
    <div className="flex-grow p-6 overflow-y-auto max-w-4xl mx-auto w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Title */}
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2.5">
          <User className="text-indigo-600 dark:text-indigo-400" /> User Profile Dashboard
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage your secure PANEZAI AI profile and review usage insights.</p>
      </div>

      {/* Profile Header Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center gap-6 mb-8 text-center md:text-left">
        <div className="w-20 h-20 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-500/20 flex items-center justify-center text-4xl shadow-md">
          {getAvatarFallback(user.profilePic)}
        </div>
        <div className="flex-grow space-y-1">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white flex items-center justify-center md:justify-start gap-2">
            {user.name} <Sparkles size={14} className="text-indigo-500" />
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{user.email}</p>
          <div className="pt-2 flex flex-wrap justify-center md:justify-start gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-600 dark:text-slate-300 font-bold uppercase">Role: Professional</span>
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase">API Level: Flash Grounded</span>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100/80 hover:dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold transition flex items-center gap-2"
        >
          <LogOut size={14} /> Log Out
        </button>
      </div>

      {/* Stats Cards Section */}
      <div className="space-y-4 mb-8">
        <h3 className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">Usage Statistics & Metrics</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Chats count */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center md:text-left space-y-1">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-indigo-500 mx-auto md:mx-0">
              <MessageSquare size={16} />
            </div>
            <div className="text-xl font-black text-slate-950 dark:text-white pt-1">{stats.totalChats}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Total Chats</div>
          </div>

          {/* Messages count */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center md:text-left space-y-1">
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-purple-500 mx-auto md:mx-0">
              <Sparkles size={16} />
            </div>
            <div className="text-xl font-black text-slate-950 dark:text-white pt-1">{stats.totalMessages}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Messages</div>
          </div>

          {/* Files analyzed count */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center md:text-left space-y-1">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 mx-auto md:mx-0">
              <FileText size={16} />
            </div>
            <div className="text-xl font-black text-slate-950 dark:text-white pt-1">{stats.filesAnalyzed}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Files Analyzed</div>
          </div>

          {/* Images created count */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center md:text-left space-y-1">
            <div className="w-8 h-8 rounded-lg bg-pink-50 dark:bg-pink-950/40 flex items-center justify-center text-pink-500 mx-auto md:mx-0">
              <Image size={16} />
            </div>
            <div className="text-xl font-black text-slate-950 dark:text-white pt-1">{stats.imagesCreated}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Images Synthesized</div>
          </div>

        </div>
      </div>

      {/* Sub-settings Navigation shortcuts */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-extrabold tracking-widest text-slate-400 uppercase">Profile Settings & Control</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button 
            onClick={() => onNavigateToTab('settings')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 hover:dark:border-indigo-500/20 transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500"><Settings size={16} /></div>
              <div>
                <p className="text-xs font-bold text-slate-950 dark:text-white">Appearance & Customize</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Toggle themes, languages, and custom speech engines.</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => onNavigateToTab('settings')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 hover:dark:border-indigo-500/20 transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500"><Volume2 size={16} /></div>
              <div>
                <p className="text-xs font-bold text-slate-950 dark:text-white">AI Response Styles</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Define Friendly, Concise, Detailed, or Educational styles.</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => onNavigateToTab('settings')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 hover:dark:border-indigo-500/20 transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500"><Bell size={16} /></div>
              <div>
                <p className="text-xs font-bold text-slate-950 dark:text-white">Notifications Preferences</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Toggle instant workspace sound or email logs.</p>
              </div>
            </div>
          </button>

          <button 
            onClick={() => onNavigateToTab('settings')}
            className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left hover:border-indigo-500 hover:dark:border-indigo-500/20 transition flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-500"><Shield size={16} /></div>
              <div>
                <p className="text-xs font-bold text-slate-950 dark:text-white">Privacy & Security Sandbox</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Review encrypted session storage and local security.</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Brand & Creator Attribution */}
      <div className="mt-8 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-center">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          <strong>PANEZAI AI</strong> • Premium AI Experience
        </p>
        <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold tracking-wide mt-1 uppercase">
          PANEZAI AI was created by ATIF PANEZAI FROM KHANOZAI.
        </p>
      </div>

    </div>
  );
}
