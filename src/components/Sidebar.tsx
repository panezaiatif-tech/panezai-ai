import React, { useState } from 'react';
import { 
  Plus, Search, MessageSquare, Pin, Trash2, Edit3, X, Check, Brain, Code, 
  PenTool, Image as ImageIcon, Sparkles, Mic, Film, Disc3, Radio, AudioLines,
  GraduationCap, Languages, AlertTriangle, HelpCircle, Home, Settings, Compass, Globe
} from 'lucide-react';
import { Conversation, AIMode } from '../types';
import PanezaiLogo from './PanezaiLogo';
import CreatorBadge from './CreatorBadge';

interface SidebarProps {
  conversations: Conversation[];
  activeConvId: string | null;
  onSelectConv: (id: string) => void;
  onNewChat: (mode?: AIMode) => void;
  onRenameConv: (id: string, newTitle: string) => void;
  onDeleteConv: (id: string) => void;
  onTogglePin: (id: string) => void;
  onClearAllConversations: () => void;
  onOpenLiveVoice: () => void;
  onSelectTab: (tab: string) => void;
  onOpenRecharge?: () => void;
  onOpenUpgrade?: () => void;
  activeTab: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  conversations,
  activeConvId,
  onSelectConv,
  onNewChat,
  onRenameConv,
  onDeleteConv,
  onTogglePin,
  onClearAllConversations,
  onOpenLiveVoice,
  onSelectTab,
  onOpenRecharge,
  onOpenUpgrade,
  activeTab,
  isOpen,
  onClose
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Filter conversations by search query
  const filteredConversations = conversations.filter(c =>
    c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.messages.some(m => m.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Grouping logic (Today, Yesterday, Older)
  const getGroup = (timestampStr: string) => {
    const date = new Date(timestampStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return 'Previous Conversations';
    }
  };

  const pinnedConversations = filteredConversations.filter(c => c.pinned);
  const unpinnedConversations = filteredConversations.filter(c => !c.pinned);

  // Group unpinned conversations
  const groups: Record<string, Conversation[]> = {
    'Today': [],
    'Yesterday': [],
    'Previous Conversations': []
  };

  unpinnedConversations.forEach(c => {
    const groupName = getGroup(c.timestamp);
    groups[groupName].push(c);
  });

  const handleStartRename = (id: string, currentTitle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const handleSaveRename = (id: string, e: React.FormEvent) => {
    e.preventDefault();
    if (editTitle.trim()) {
      onRenameConv(id, editTitle.trim());
    }
    setEditingId(null);
  };

  const getModeIcon = (mode: AIMode) => {
    switch (mode) {
      case 'study': return <Brain size={14} className="text-purple-400" />;
      case 'coding': return <Code size={14} className="text-emerald-400" />;
      case 'writing': return <PenTool size={14} className="text-pink-400" />;
      case 'creative': return <Sparkles size={14} className="text-amber-400" />;
      default: return <MessageSquare size={14} className="text-indigo-400" />;
    }
  };

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Main Sidebar Wrapper */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 lg:z-30 w-72 bg-slate-900 border-r border-slate-800 flex flex-col justify-between transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        lg:relative lg:translate-x-0 h-full
      `}>
        {/* Top Header with Professional Logo */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <PanezaiLogo size="sm" />
          <button 
            className="lg:hidden text-slate-400 hover:text-white p-1"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {/* Sidebar Controls */}
        <div className="p-3 space-y-2.5">
          {/* New Chat & Clear All Button Row */}
          <div className="flex gap-2">
            <button 
              onClick={() => { onNewChat(); onClose(); }}
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-[11px] tracking-wide shadow-lg shadow-purple-900/40 flex items-center justify-center gap-1.5 transition duration-200"
            >
              <Plus size={14} className="stroke-[3]" /> New Chat
            </button>
            <button 
              onClick={() => { onClearAllConversations(); onClose(); }}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-rose-950/80 border border-slate-800 text-slate-400 hover:text-rose-200 font-semibold text-[11px] transition duration-200"
              title="Clear all chat history"
            >
              Clear All
            </button>
          </div>

          {/* Real-time Voice Live API Trigger */}
          <button
            onClick={() => { onOpenLiveVoice(); onClose(); }}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-purple-950/70 to-indigo-950/70 hover:from-purple-900/80 hover:to-indigo-900/80 border border-purple-500/30 text-purple-200 font-bold text-[11px] tracking-wide flex items-center justify-between transition group shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-purple-400 animate-pulse shadow-sm shadow-purple-400/50" />
              <Mic size={14} className="text-purple-400 group-hover:scale-110 transition-transform" />
              <span>Multi-Voice Assistant</span>
            </div>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-500/25 border border-purple-400/30 text-purple-300 font-extrabold uppercase tracking-wider">
              9 Voices
            </span>
          </button>

          {/* Primary Hub Directory */}
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={() => { onSelectTab('home'); onClose(); }}
              className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 ${
                activeTab === 'home'
                  ? 'bg-purple-600 border-purple-400 text-white font-black shadow-md shadow-purple-900/40'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-purple-300'
              }`}
            >
              <Home size={13} className={activeTab === 'home' ? 'text-white' : 'text-purple-400'} />
              <span>Home Hub</span>
            </button>
            <button
              onClick={() => { onSelectTab('voice-studio'); onClose(); }}
              className={`py-2 px-2.5 rounded-xl text-[11px] font-bold border transition flex items-center justify-center gap-1.5 ${
                activeTab === 'voice-studio'
                  ? 'bg-purple-600 border-purple-400 text-white font-black shadow-md shadow-purple-900/40'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-purple-300'
              }`}
            >
              <Mic size={13} className={activeTab === 'voice-studio' ? 'text-white' : 'text-purple-400'} />
              <span>9-Voice Studio</span>
            </button>
          </div>

          {/* Core Super Studios Directory */}
          <div className="pt-1 space-y-1">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">
              Super Studios & Engines
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => { onSelectTab('world'); onClose(); }}
                className={`col-span-2 py-1.5 px-2 rounded-lg text-[10px] font-extrabold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'world'
                    ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-600 border-purple-400 text-white font-black shadow-md shadow-purple-900/40'
                    : 'bg-purple-950/40 border-purple-700/60 text-purple-300 hover:bg-purple-900/40 hover:text-white'
                }`}
              >
                <Globe size={12} className="text-cyan-400" />
                <span>2026 World Intelligence</span>
              </button>
              <button
                onClick={() => { onSelectTab('study'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'study' ? 'bg-purple-600/30 border-purple-400 text-purple-200 font-extrabold shadow-sm shadow-purple-900/30' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-purple-200'
                }`}
              >
                <GraduationCap size={12} className="text-purple-400" /> Study Center
              </button>
              <button
                onClick={() => { onSelectTab('coding'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'coding' ? 'bg-emerald-600/30 border-emerald-400 text-emerald-200 font-bold' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Code size={12} className="text-emerald-400" /> Coding
              </button>
              <button
                onClick={() => { onSelectTab('research'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'research' ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200 font-bold' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Search size={12} className="text-cyan-400" /> Research
              </button>
              <button
                onClick={() => { onSelectTab('translate'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'translate' ? 'bg-blue-600/30 border-blue-400 text-blue-200 font-bold' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Languages size={12} className="text-blue-400" /> Translate
              </button>
              <button
                onClick={() => { onSelectTab('emergency'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'emergency' ? 'bg-rose-600/30 border-rose-400 text-rose-200' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <AlertTriangle size={12} className="text-rose-400" /> Emergency
              </button>
              <button
                onClick={() => { onSelectTab('help'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'help' ? 'bg-purple-600/30 border-purple-400 text-purple-200' : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <HelpCircle size={12} className="text-purple-400" /> Help & Support
              </button>
            </div>
          </div>

          {/* Quick AI Creative Studios */}
          <div className="pt-1 space-y-1">
            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider px-1">
              Creative & Audio Studios
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => { onSelectTab('images'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'images'
                    ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Create and edit images with gemini-3.1-flash"
              >
                <Sparkles size={12} className="text-indigo-400" /> Images
              </button>
              <button
                onClick={() => { onSelectTab('video'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'video'
                    ? 'bg-pink-600/20 border-pink-500/50 text-pink-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Generate video with Veo"
              >
                <Film size={12} className="text-pink-400" /> Videos
              </button>
              <button
                onClick={() => { onSelectTab('music'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'music'
                    ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Generate music with Lyria"
              >
                <Disc3 size={12} className="text-emerald-400" /> Music
              </button>
              <button
                onClick={() => { onSelectTab('transcribe'); onClose(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1.5 ${
                  activeTab === 'transcribe'
                    ? 'bg-purple-600/20 border-purple-500/50 text-purple-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Transcribe audio with gemini-3.5-transcribe"
              >
                <AudioLines size={12} className="text-purple-400" /> Transcribe
              </button>
            </div>
          </div>

          {/* Dedicated Recharge & Upgrade Row */}
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={() => { onOpenRecharge?.(); onClose(); }}
              className="py-1.5 px-2 rounded-xl bg-emerald-950/50 hover:bg-emerald-900/70 border border-emerald-500/30 text-emerald-300 font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-sm"
              title="Recharge Rs. 100 PKR"
            >
              <span>💳 Rs. 100 Recharge</span>
            </button>
            <button
              onClick={() => { onOpenUpgrade?.(); onClose(); }}
              className="py-1.5 px-2 rounded-xl bg-gradient-to-r from-amber-600/30 to-yellow-600/30 hover:from-amber-600/50 hover:to-yellow-600/50 border border-amber-500/30 text-amber-300 font-bold text-[10px] flex items-center justify-center gap-1 transition shadow-sm"
              title="Upgrade to PANEZAI AI Pro"
            >
              <Sparkles size={11} className="text-yellow-400" />
              <span>⭐ Upgrade</span>
            </button>
          </div>

          {/* Quick Filter Search */}
          <div className="relative pt-1">
            <Search size={14} className="absolute left-3 top-3.5 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search chat history..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400/40 transition"
            />
          </div>
        </div>

        {/* List of Chats */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4">
          
          {/* Pinned Chats */}
          {pinnedConversations.length > 0 && (
            <div>
              <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Pin size={10} className="text-yellow-400 fill-yellow-400/20" /> Pinned Chats
              </div>
              <div className="space-y-0.5">
                {pinnedConversations.map(c => (
                  <ChatRow 
                    key={c.id}
                    c={c}
                    active={c.id === activeConvId}
                    editing={editingId === c.id}
                    editTitle={editTitle}
                    setEditTitle={setEditTitle}
                    getModeIcon={getModeIcon}
                    onSelect={() => { onSelectConv(c.id); onClose(); }}
                    onStartRename={(e) => handleStartRename(c.id, c.title, e)}
                    onSaveRename={(e) => handleSaveRename(c.id, e)}
                    onDelete={() => onDeleteConv(c.id)}
                    onTogglePin={() => onTogglePin(c.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Today, Yesterday, Older group display */}
          {['Today', 'Yesterday', 'Previous Conversations'].map(groupName => {
            const list = groups[groupName];
            if (list.length === 0) return null;

            return (
              <div key={groupName}>
                <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  {groupName}
                </div>
                <div className="space-y-0.5">
                  {list.map(c => (
                    <ChatRow 
                      key={c.id}
                      c={c}
                      active={c.id === activeConvId}
                      editing={editingId === c.id}
                      editTitle={editTitle}
                      setEditTitle={setEditTitle}
                      getModeIcon={getModeIcon}
                      onSelect={() => { onSelectConv(c.id); onClose(); }}
                      onStartRename={(e) => handleStartRename(c.id, c.title, e)}
                      onSaveRename={(e) => handleSaveRename(c.id, e)}
                      onDelete={() => onDeleteConv(c.id)}
                      onTogglePin={() => onTogglePin(c.id)}
                    />
                  ))}
                </div>
              </div>
            );
          })}

          {filteredConversations.length === 0 && (
            <div className="text-center py-8">
              <p className="text-xs text-slate-500 font-medium">No conversations found</p>
            </div>
          )}
        </div>

        {/* Creator Badge in Sidebar */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/60">
          <CreatorBadge variant="compact" className="w-full justify-center" />
        </div>
      </aside>
    </>
  );
}

// Sub-component row helper for sidebar list
interface ChatRowProps {
  c: Conversation;
  active: boolean;
  editing: boolean;
  editTitle: string;
  setEditTitle: (val: string) => void;
  getModeIcon: (mode: AIMode) => React.ReactNode;
  onSelect: () => void;
  onStartRename: (e: React.MouseEvent) => void;
  onSaveRename: (e: React.FormEvent) => void;
  onDelete: () => void;
  onTogglePin: () => void;
}

function ChatRow({
  c,
  active,
  editing,
  editTitle,
  setEditTitle,
  getModeIcon,
  onSelect,
  onStartRename,
  onSaveRename,
  onDelete,
  onTogglePin
}: ChatRowProps) {
  return (
    <div 
      onClick={onSelect}
      className={`
        group flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer select-none transition-colors duration-150
        ${active ? 'bg-purple-600/20 border border-purple-500/40 text-purple-200 font-bold shadow-sm' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'}
      `}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <span className="shrink-0">{getModeIcon(c.mode)}</span>
        
        {editing ? (
          <form onSubmit={onSaveRename} className="flex-1 min-w-0" onClick={e => e.stopPropagation()}>
            <input 
              type="text" 
              value={editTitle}
              onChange={e => setEditTitle(e.target.value)}
              className="w-full bg-slate-950 text-white text-xs border border-yellow-400 rounded px-1.5 py-0.5 focus:outline-none"
              autoFocus
              onBlur={onSaveRename}
            />
          </form>
        ) : (
          <span className="truncate text-[11px]">{c.title}</span>
        )}
      </div>

      {!editing && (
        <div className="hidden group-hover:flex items-center gap-1.5 shrink-0 ml-1">
          <button 
            title={c.pinned ? "Unpin" : "Pin"}
            onClick={(e) => { e.stopPropagation(); onTogglePin(); }}
            className={`p-1 rounded hover:bg-slate-700 hover:text-white transition ${c.pinned ? 'text-yellow-400' : 'text-slate-500'}`}
          >
            <Pin size={11} className={c.pinned ? 'fill-yellow-400/20' : ''} />
          </button>
          <button 
            title="Rename"
            onClick={onStartRename}
            className="p-1 rounded hover:bg-slate-700 hover:text-white text-slate-500 transition"
          >
            <Edit3 size={11} />
          </button>
          <button 
            title="Delete"
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-1 rounded hover:bg-slate-700 hover:text-rose-400 text-slate-500 transition"
          >
            <Trash2 size={11} />
          </button>
        </div>
      )}
    </div>
  );
}
