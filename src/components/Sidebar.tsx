import React, { useState } from 'react';
import { Plus, Search, MessageSquare, Pin, Trash2, Edit3, X, Check, Brain, Code, PenTool, Image as ImageIcon, Sparkles, Mic, Film, Disc3, Radio, AudioLines } from 'lucide-react';
import { Conversation, AIMode } from '../types';
import PanezaiLogo from './PanezaiLogo';
import PanezaiChatLogo from './SocialChat/PanezaiChatLogo';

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
              className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-[11px] tracking-wide shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-1.5 transition duration-200"
            >
              <Plus size={14} /> New Chat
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
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 hover:from-indigo-900/80 hover:to-purple-900/80 border border-indigo-500/30 text-indigo-200 font-bold text-[11px] tracking-wide flex items-center justify-between transition group shadow-sm"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
              <Mic size={14} className="text-indigo-400 group-hover:scale-110 transition-transform" />
              <span>Live Voice Conversation</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono">gemini-3.8-live</span>
          </button>

          {/* Stylish Snapchat-Style Social Chat CTA with bespoke Chat Logo */}
          <button
            onClick={() => { onSelectTab('social'); onClose(); }}
            className={`w-full py-2.5 px-3 rounded-xl border font-bold text-xs tracking-wide flex items-center justify-between transition group shadow-md ${
              activeTab === 'social'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 border-pink-400 text-white shadow-purple-600/30'
                : 'bg-gradient-to-r from-purple-950/70 via-slate-900 to-pink-950/70 hover:from-purple-900/90 hover:to-pink-900/90 border-purple-500/40 text-purple-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <PanezaiChatLogo size="xs" variant="icon" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-black tracking-tight text-white flex items-center gap-1">
                  PANEZAI Chat
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                </span>
                <span className="text-[9px] text-purple-300/80 font-medium">Snaps, Calls & Stories</span>
              </div>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-200 font-bold uppercase tracking-wider">
              Social
            </span>
          </button>

          {/* Quick AI Studios Directory */}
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
                title="Create and edit images with gemini-3.1-flash-image-preview"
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
                title="Generate video with Veo 3"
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
                title="Generate music with Lyria 3"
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
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 pl-9 pr-4 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-600 transition"
            />
          </div>
        </div>

        {/* List of Chats */}
        <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4">
          
          {/* Pinned Chats */}
          {pinnedConversations.length > 0 && (
            <div>
              <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                <Pin size={10} className="text-indigo-400 fill-indigo-400/20" /> Pinned Chats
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

        {/* Quick Assistant Brand Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-center">
          <div className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">PANEZAI AI Engine v1.0</div>
          <div className="text-[9px] text-slate-500 mt-0.5">Secure Cloud Sandbox Connected</div>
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
        ${active ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'}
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
              className="w-full bg-slate-950 text-white text-xs border border-indigo-500 rounded px-1.5 py-0.5 focus:outline-none"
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
            className={`p-1 rounded hover:bg-slate-700 hover:text-white transition ${c.pinned ? 'text-indigo-400' : 'text-slate-500'}`}
          >
            <Pin size={11} className={c.pinned ? 'fill-indigo-400/20' : ''} />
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
