import React, { useState } from 'react';
import { Settings, Save, User, Globe, Moon, Volume2, Bell, Sparkles, Check, Play, Music, Mic } from 'lucide-react';
import { UserProfile } from '../types';
import { VoiceId, PANEZAI_VOICES } from '../types/voices';
import VoiceSelectorModal from './Voice/VoiceSelectorModal';

interface SettingsPageProps {
  user: UserProfile | null;
  onUpdateSettings: (updates: Partial<UserProfile>) => Promise<boolean>;
}

export default function SettingsPage({ user, onUpdateSettings }: SettingsPageProps) {
  if (!user) return null;

  const [name, setName] = useState(user.name);
  const [profilePic, setProfilePic] = useState(user.profilePic);
  const [responseStyle, setResponseStyle] = useState(user.responseStyle);
  const [language, setLanguage] = useState(user.language);
  const [theme, setTheme] = useState(user.theme);
  const [voice, setVoice] = useState(user.voice);
  const [notifications, setNotifications] = useState(user.notifications);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    const isOk = await onUpdateSettings({
      name,
      profilePic,
      responseStyle,
      language,
      theme,
      voice,
      notifications
    });

    if (isOk) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
    setSaving(false);
  };

  const avatars = [
    { id: 'avatar_futuristic', emoji: '🚀', label: 'Futuristic' },
    { id: 'avatar_minimal', emoji: '⚡', label: 'Minimalist' },
    { id: 'avatar_creative', emoji: '🎨', label: 'Creative' },
    { id: 'avatar_academic', emoji: '🧠', label: 'Academic' }
  ];

  return (
    <div className="flex-grow p-6 overflow-y-auto max-w-4xl mx-auto w-full bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Title */}
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center justify-center md:justify-start gap-2.5">
          <Settings className="text-indigo-600 dark:text-indigo-400" /> Personalization Studio
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure advanced settings, AI response profiles, and voice feedback configurations.</p>
      </div>

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold text-center flex items-center justify-center gap-2 animate-pulse">
          <Sparkles size={14} /> Profile and personalization settings synchronized successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Account Details Card */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <User size={14} className="text-indigo-500" /> Account Customization
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">User Handle / Name</label>
              <input 
                type="text" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">E-Mail Address (Secure Log)</label>
              <input 
                type="email" 
                value={user.email}
                disabled
                className="w-full bg-slate-100 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>

          {/* Avatar choice layout */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Avatar Archetype</label>
            <div className="grid grid-cols-4 gap-3 max-w-sm">
              {avatars.map(av => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setProfilePic(av.id)}
                  className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition ${
                    profilePic === av.id 
                      ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold' 
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xl">{av.emoji}</span>
                  <span className="text-[8px] uppercase tracking-wider">{av.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* AI response preferences */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Globe size={14} className="text-purple-500" /> AI Tone and Languages
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Default Response Style</label>
              <select 
                value={responseStyle}
                onChange={e => setResponseStyle(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="professional">Professional (Formal & Objective)</option>
                <option value="friendly">Friendly (Warm & Chatty)</option>
                <option value="concise">Concise (Short & To-The-Point)</option>
                <option value="detailed">Detailed (Thorough Explanations)</option>
                <option value="teacher">Teacher (Educational & Checked Analogy)</option>
                <option value="creative">Creative (Imaginate, Out-of-the-Box)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Interactive Lang System</label>
              <select 
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="English">English</option>
                <option value="Urdu">Urdu (اردو)</option>
                <option value="Pashto">Pashto (پښتو)</option>
                <option value="Arabic">Arabic (العربية)</option>
                <option value="Spanish">Spanish (Español)</option>
                <option value="French">French (Français)</option>
                <option value="German">German (Deutsch)</option>
                <option value="Chinese">Chinese (中文)</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Interface options */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Moon size={14} className="text-amber-500" /> Theme and Voice Assistant
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Workspace Theme</label>
              <select 
                value={theme}
                onChange={e => setTheme(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
              >
                <option value="light">☀️ Elegance Light</option>
                <option value="dark">🌙 Midnight Dark</option>
                <option value="system">🖥️ System Defaults</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Voice Personality (9 Available)</label>
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="text-[10px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1 transition"
                >
                  <Sparkles size={11} /> Audition & Change
                </button>
              </div>
              <select 
                value={voice}
                onChange={e => setVoice(e.target.value as any)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600 font-medium"
              >
                {PANEZAI_VOICES.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.avatar} {v.name} ({v.gender} • {v.tone})
                  </option>
                ))}
              </select>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {PANEZAI_VOICES.find(v => v.id === voice)?.description || "Natural speech synthesis with lifelike emotional inflection."}
                </span>
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="px-2.5 py-1 rounded-lg bg-purple-950/60 hover:bg-purple-900/80 border border-purple-500/30 text-purple-300 text-[10px] font-bold flex items-center gap-1 transition shrink-0 ml-2"
                >
                  <Volume2 size={11} /> Preview Audio
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            <Bell size={14} className="text-rose-500" /> Notifications Preference
          </h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">Sound and Status Pings</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Alert with subtle sound when PANEZAI completes synthesis or thinking cycles.</p>
            </div>
            <button 
              type="button"
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full transition duration-200 ${notifications ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-800'} relative`}
            >
              <span className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-200 ${notifications ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold tracking-wide transition shadow-lg shadow-indigo-600/25 flex items-center gap-2"
          >
            <Save size={14} /> {saving ? 'Synchronizing Customizations...' : 'Save Studio Settings'}
          </button>
        </div>

      </form>

      {/* 9 Voice Selector & Audition Modal */}
      <VoiceSelectorModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        selectedVoiceId={(voice as VoiceId) || 'adult_woman'}
        onSelectVoice={(newVoiceId) => setVoice(newVoiceId)}
      />
    </div>
  );
}
