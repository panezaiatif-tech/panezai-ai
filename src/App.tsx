import React, { useState, useEffect, useRef } from 'react';
import { Home, MessageSquare, Image, Briefcase, Settings, User, Sparkles, Menu, X, ArrowLeft, LogOut, Code, GraduationCap, Video, Disc3, Mic, Film, AudioLines } from 'lucide-react';
import LandingPage from './components/LandingPage';
import Sidebar from './components/Sidebar';
import AIChat from './components/AIChat';
import AITools from './components/AITools';
import ProfilePage from './components/ProfilePage';
import SettingsPage from './components/SettingsPage';
import ImageStudio from './components/ImageStudio';
import VideoStudio from './components/VideoStudio';
import MusicStudio from './components/MusicStudio';
import TranscribeStudio from './components/TranscribeStudio';
import LiveVoiceModal from './components/LiveVoiceModal';
import SocialChatContainer from './components/SocialChat/SocialChatContainer';
import RechargeModal from './components/RechargeModal';
import PanezaiLogo from './components/PanezaiLogo';
import PanezaiChatLogo from './components/SocialChat/PanezaiChatLogo';
import { Conversation, Message, AIMode, UserProfile, UsageStats, FileMetadata } from './types';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('panezai_token'));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<UsageStats>({ totalChats: 0, totalMessages: 0, filesAnalyzed: 0, imagesCreated: 0 });
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>('home'); // home, chats, social, images, video, music, tools, settings, profile
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLiveVoiceOpen, setIsLiveVoiceOpen] = useState(false);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  const [rechargeInitialTab, setRechargeInitialTab] = useState<'recharge' | 'plans'>('recharge');
  const [userBalance, setUserBalance] = useState<number>(1000);
  const [isGenerating, setIsGenerating] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load User details and chats on authentication
  useEffect(() => {
    if (token) {
      fetchProfile();
      fetchConversations();
    }
  }, [token]);

  // Handle system and user themes
  useEffect(() => {
    if (user) {
      applyTheme(user.theme);
    } else {
      applyTheme('dark'); // Default to luxury dark landing page theme before login
    }
  }, [user]);

  const applyTheme = (themeValue: 'light' | 'dark' | 'system') => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (themeValue === 'system') {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(systemDark ? 'dark' : 'light');
    } else {
      root.classList.add(themeValue);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data);
        setStats(data.stats || { totalChats: 0, totalMessages: 0, filesAnalyzed: 0, imagesCreated: 0 });
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await fetch('/api/conversations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setConversations(data);
        if (data.length > 0 && !activeConvId) {
          setActiveConvId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const handleLoginSuccess = (newToken: string, loggedUser: any) => {
    localStorage.setItem('panezai_token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    setStats(loggedUser.stats || { totalChats: 0, totalMessages: 0, filesAnalyzed: 0, imagesCreated: 0 });
    setActiveTab('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('panezai_token');
    setToken(null);
    setUser(null);
    setConversations([]);
    setActiveConvId(null);
    setActiveTab('home');
  };

  // Create conversation API
  const handleNewChat = async (mode: AIMode = 'general', customPrompt?: string, customTitle?: string) => {
    try {
      const res = await fetch('/api/conversations/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: customTitle || `${mode.toUpperCase()} Chat`,
          mode,
          webSearchEnabled: false
        })
      });
      const data = await res.json();
      if (res.ok) {
        setConversations(prev => [data, ...prev]);
        setActiveConvId(data.id);
        setActiveTab('chats');
        
        // Update local chats count stats
        setStats(prev => ({ ...prev, totalChats: prev.totalChats + 1 }));

        // Send custom preset prompt trigger if requested
        if (customPrompt) {
          setTimeout(() => handleSendMessage(customPrompt), 300);
        }
      }
    } catch (err) {
      console.error('Failed to create new conversation', err);
    }
  };

  // Submit User Message
  const handleSendMessage = async (text: string, file?: FileMetadata) => {
    if (!activeConvId) return;

    // Abort any existing generation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsGenerating(true);

    // Fast client-side message state append for responsive UX
    const userMsgId = `msg-u-${Date.now()}`;
    const newUserMsg: Message = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      file: file ? { name: file.name, type: file.type, size: file.size } : undefined
    };

    // Update active state list
    setConversations(prev => prev.map(c => {
      if (c.id === activeConvId) {
        return {
          ...c,
          messages: [...c.messages, newUserMsg]
        };
      }
      return c;
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: activeConvId,
          message: text,
          file: file || undefined
        }),
        signal: controller.signal
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Thinking failed');

      // Update full message sync from server response
      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            messages: data.messages
          };
        }
        return c;
      }));

      // Increment messages count statistics
      setStats(prev => ({ 
        ...prev, 
        totalMessages: prev.totalMessages + 2,
        filesAnalyzed: file ? prev.filesAnalyzed + 1 : prev.filesAnalyzed
      }));

    } catch (err: any) {
      if (err.name === 'AbortError') {
        const stopMsg: Message = {
          id: `stop-${Date.now()}`,
          role: 'model',
          content: '⏹️ Generation stopped by user.',
          timestamp: new Date().toISOString()
        };
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return { ...c, messages: [...c.messages, stopMsg] };
          }
          return c;
        }));
      } else {
        // Append fail message
        const failMsg: Message = {
          id: `fail-${Date.now()}`,
          role: 'model',
          content: `⚠️ Something went wrong: ${err.message || 'Connecting to intelligence server failed. Verify network.'}`,
          timestamp: new Date().toISOString()
        };
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return { ...c, messages: [...c.messages, failMsg] };
          }
          return c;
        }));
      }
    } finally {
      setIsGenerating(false);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  // Regenerate Response API
  const handleRegenerate = async (index: number) => {
    if (!activeConvId) return;

    const conv = conversations.find(c => c.id === activeConvId);
    if (!conv || index < 1) return;

    // Get the user's prompt before this index
    const userPromptMsg = conv.messages[index - 1];
    if (!userPromptMsg) return;

    // Abort any existing generation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsGenerating(true);

    // Prune chats client-side after this user prompt
    setConversations(prev => prev.map(c => {
      if (c.id === activeConvId) {
        return {
          ...c,
          messages: c.messages.slice(0, index)
        };
      }
      return c;
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: activeConvId,
          message: userPromptMsg.content,
          regenerateIndex: index
        }),
        signal: controller.signal
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            messages: data.messages
          };
        }
        return c;
      }));

      setStats(prev => ({ ...prev, totalMessages: prev.totalMessages + 1 }));
    } catch (err: any) {
      if (err.name === 'AbortError') {
        const stopMsg: Message = {
          id: `stop-${Date.now()}`,
          role: 'model',
          content: '⏹️ Generation stopped by user.',
          timestamp: new Date().toISOString()
        };
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return { ...c, messages: [...c.messages, stopMsg] };
          }
          return c;
        }));
      } else {
        console.error(err);
      }
    } finally {
      setIsGenerating(false);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  // Edit Message content and re-trigger completion
  const handleEditMessage = async (index: number, newText: string) => {
    if (!activeConvId) return;

    // Abort any existing generation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsGenerating(true);

    try {
      // client update
      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          const updated = [...c.messages];
          updated[index] = { ...updated[index], content: newText };
          return { ...c, messages: updated };
        }
        return c;
      }));

      const conv = conversations.find(c => c.id === activeConvId);
      if (conv && conv.messages[index].role === 'user') {
        // truncate subsequent messages
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return {
              ...c,
              messages: c.messages.slice(0, index + 1)
            };
          }
          return c;
        }));

        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            id: activeConvId,
            message: newText,
            regenerateIndex: index + 1
          }),
          signal: controller.signal
        });
        const data = await res.json();
        if (res.ok) {
          setConversations(prev => prev.map(c => {
            if (c.id === activeConvId) {
              return { ...c, messages: data.messages };
            }
            return c;
          }));
        } else {
          throw new Error(data.error || 'Edit failed');
        }
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        const stopMsg: Message = {
          id: `stop-${Date.now()}`,
          role: 'model',
          content: '⏹️ Generation stopped by user.',
          timestamp: new Date().toISOString()
        };
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return { ...c, messages: [...c.messages, stopMsg] };
          }
          return c;
        }));
      } else {
        console.error(err);
      }
    } finally {
      setIsGenerating(false);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  // Rename conversation
  const handleRenameConv = async (id: string, newTitle: string) => {
    try {
      const res = await fetch('/api/conversations/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, title: newTitle })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === id ? { ...c, title: newTitle } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete conversation
  const handleDeleteConv = async (id: string) => {
    try {
      const res = await fetch('/api/conversations/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id })
      });
      if (res.ok) {
        setConversations(prev => prev.filter(c => c.id !== id));
        if (activeConvId === id) {
          setActiveConvId(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all conversations
  const handleClearAllConversations = async () => {
    if (!window.confirm('Are you sure you want to clear all chat histories? This action is irreversible.')) {
      return;
    }
    try {
      const res = await fetch('/api/conversations/clear', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setConversations([]);
        setActiveConvId(null);
        setActiveTab('home');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stop active AI generation
  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  // Pin / Unpin conversation
  const handleTogglePin = async (id: string) => {
    const conv = conversations.find(c => c.id === id);
    if (!conv) return;

    try {
      const res = await fetch('/api/conversations/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id, pinned: !conv.pinned })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update AI mode
  const handleUpdateMode = async (mode: AIMode) => {
    if (!activeConvId) return;
    try {
      const res = await fetch('/api/conversations/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: activeConvId, mode })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, mode } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Web search grounding state
  const handleUpdateWebSearch = async (enabled: boolean) => {
    if (!activeConvId) return;
    try {
      const res = await fetch('/api/conversations/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: activeConvId, webSearchEnabled: enabled })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => c.id === activeConvId ? { ...c, webSearchEnabled: enabled } : c));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update dynamic user settings
  const handleUpdateSettings = async (updates: Partial<UserProfile>): Promise<boolean> => {
    try {
      const res = await fetch('/api/auth/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const handleMessageAction = async (messageId: string, updates: { feedback?: 'up' | 'down' | null, shared?: boolean }) => {
    if (!activeConvId) return;
    try {
      const res = await fetch('/api/messages/action', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ id: activeConvId, messageId, ...updates })
      });
      if (res.ok) {
        setConversations(prev => prev.map(c => {
          if (c.id === activeConvId) {
            return {
              ...c,
              messages: c.messages.map(m => m.id === messageId ? { ...m, ...updates } : m)
            };
          }
          return c;
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // If there's no auth token, show the beautiful Landing page
  if (!token) {
    return <LandingPage onLoginSuccess={handleLoginSuccess} />;
  }

  const activeConversation = conversations.find(c => c.id === activeConvId) || null;

  return (
    <div className="flex h-screen bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 overflow-hidden">
      
      {/* Desktop Main Left Sidebar (Visible on desktop, drawer on mobile) */}
      <Sidebar 
        conversations={conversations}
        activeConvId={activeConvId}
        onSelectConv={(id) => { setActiveConvId(id); setActiveTab('chats'); }}
        onNewChat={handleNewChat}
        onRenameConv={handleRenameConv}
        onDeleteConv={handleDeleteConv}
        onTogglePin={handleTogglePin}
        onClearAllConversations={handleClearAllConversations}
        onOpenLiveVoice={() => setIsLiveVoiceOpen(true)}
        onSelectTab={(tab) => setActiveTab(tab)}
        onOpenRecharge={() => { setRechargeInitialTab('recharge'); setIsRechargeModalOpen(true); }}
        onOpenUpgrade={() => { setRechargeInitialTab('plans'); setIsRechargeModalOpen(true); }}
        activeTab={activeTab}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* Main Screen Panel with top action buttons */}
      <div className="flex-1 flex flex-col justify-between min-w-0 relative h-full">
        
        {/* Main Workspace Header (Mobile view) */}
        <div className="px-4 py-3 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-900 flex justify-between items-center lg:hidden">
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-slate-200"
            >
              <Menu size={16} />
            </button>
            <PanezaiLogo size="xs" variant="badge" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => { setRechargeInitialTab('recharge'); setIsRechargeModalOpen(true); }}
              className="px-2 py-1 rounded-full bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-extrabold flex items-center gap-1 shadow-sm"
              title="Recharge Rs. 100 PKR"
            >
              Rs. 100
            </button>

            <button
              onClick={() => setIsLiveVoiceOpen(true)}
              className="px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-sm"
              title="Start Gemini 3.8 Live voice conversation"
            >
              <Mic size={12} /> Live
            </button>

            <button 
              onClick={() => setActiveTab('profile')}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-xs font-semibold"
            >
              👤
            </button>
          </div>
        </div>

        {/* Large Desktop Horizontal Action bar */}
        <div className="hidden lg:flex items-center justify-between px-6 py-2.5 border-b border-slate-200 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-950/40 backdrop-blur-sm z-20">
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mr-1">Workspace:</span>
            
            <button 
              onClick={() => setActiveTab('home')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'home' ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <Home size={13} /> Home
            </button>
            
            <button 
              onClick={() => setActiveTab('chats')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'chats' ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <MessageSquare size={13} /> AI Chat
            </button>

            {/* Snapchat-Style Social Chat Tab with Stylish Chat Logo */}
            <button 
              onClick={() => setActiveTab('social')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${activeTab === 'social' ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow shadow-purple-600/20' : 'text-purple-400 hover:bg-purple-500/10 border border-purple-500/20'}`}
            >
              <PanezaiChatLogo size="xs" variant="icon" />
              <span>Social Chat</span>
            </button>

            <button 
              onClick={() => setActiveTab('images')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'images' || activeTab === 'create' ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <Sparkles size={13} className="text-indigo-400" /> Image Studio
            </button>

            <button 
              onClick={() => setActiveTab('video')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'video' ? 'bg-pink-600 text-white shadow shadow-pink-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <Film size={13} className="text-pink-400" /> Veo 3 Video
            </button>

            <button 
              onClick={() => setActiveTab('music')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'music' ? 'bg-emerald-600 text-white shadow shadow-emerald-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <Disc3 size={13} className="text-emerald-400" /> Lyria Music
            </button>

            {/* Dedicated Audio Transcription Tab */}
            <button 
              onClick={() => setActiveTab('transcribe')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'transcribe' ? 'bg-purple-600 text-white shadow shadow-purple-600/20' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <AudioLines size={13} className="text-purple-400" /> Transcribe
            </button>

            <button 
              onClick={() => setActiveTab('tools')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${activeTab === 'tools' ? 'bg-indigo-600 text-white shadow shadow-indigo-600/10' : 'text-slate-500 hover:text-slate-900 hover:dark:text-white'}`}
            >
              <Briefcase size={13} /> AI Tools & Prep
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Dedicated Rs. 100 Recharge Button */}
            <button
              onClick={() => { setRechargeInitialTab('recharge'); setIsRechargeModalOpen(true); }}
              className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-extrabold text-xs flex items-center gap-1.5 transition shadow-sm hover:scale-105 active:scale-95"
              title="Instant Recharge Rs. 100 PKR"
            >
              <span>💳 Rs. 100</span>
            </button>

            {/* Upgrade Button */}
            <button
              onClick={() => { setRechargeInitialTab('plans'); setIsRechargeModalOpen(true); }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center gap-1.5 transition shadow-sm"
              title="Upgrade to PANEZAI AI Pro"
            >
              <Sparkles size={12} className="text-yellow-400" />
              <span>Upgrade</span>
            </button>

            {/* Live Voice Assistant Call CTA Button */}
            <button
              onClick={() => setIsLiveVoiceOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all hover:scale-105 active:scale-95"
            >
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <Mic size={13} />
              <span>Live Voice</span>
            </button>

            <div className="flex items-center gap-1.5 pl-1 border-l border-slate-200 dark:border-slate-800">
              <button 
                onClick={() => setActiveTab('profile')}
                className={`p-2 rounded-xl border transition ${activeTab === 'profile' ? 'bg-slate-100 dark:bg-slate-800 border-indigo-500/20 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900'}`}
                title="Profile details"
              >
                <User size={14} />
              </button>
              <button 
                onClick={() => setActiveTab('settings')}
                className={`p-2 rounded-xl border transition ${activeTab === 'settings' ? 'bg-slate-100 dark:bg-slate-800 border-indigo-500/20 text-indigo-600 dark:text-indigo-400' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-900'}`}
                title="Personalization and settings"
              >
                <Settings size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Inner Tab Switch Rendering */}
        <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden relative">
          {activeTab === 'home' && (
            <AIChat 
              conversation={null} // Null is treated as general welcome layout
              onSendMessage={(text) => handleNewChat('general', text)}
              onRegenerate={handleRegenerate}
              onEditMessage={handleEditMessage}
              onFeedback={(msgId, f) => handleMessageAction(msgId, { feedback: f })}
              onShare={(msgId, s) => handleMessageAction(msgId, { shared: s })}
              onUpdateMode={handleUpdateMode}
              onUpdateWebSearch={handleUpdateWebSearch}
              onNewChat={handleNewChat}
              userStats={stats}
              userSettings={user}
              onStatsUpdate={setStats}
              isGenerating={isGenerating}
              onStopGeneration={handleStopGeneration}
            />
          )}

          {activeTab === 'chats' && (
            <AIChat 
              conversation={activeConversation}
              onSendMessage={handleSendMessage}
              onRegenerate={handleRegenerate}
              onEditMessage={handleEditMessage}
              onFeedback={(msgId, f) => handleMessageAction(msgId, { feedback: f })}
              onShare={(msgId, s) => handleMessageAction(msgId, { shared: s })}
              onUpdateMode={handleUpdateMode}
              onUpdateWebSearch={handleUpdateWebSearch}
              onNewChat={handleNewChat}
              userStats={stats}
              userSettings={user}
              onStatsUpdate={setStats}
              isGenerating={isGenerating}
              onStopGeneration={handleStopGeneration}
            />
          )}

          {/* Snapchat-Style Social Chat System */}
          {activeTab === 'social' && (
            <SocialChatContainer 
              currentUser={{
                name: user?.name || 'Atif Panezai',
                email: user?.email || 'panezaiatif@gmail.com'
              }}
              token={token}
              onOpenRecharge={() => { setRechargeInitialTab('recharge'); setIsRechargeModalOpen(true); }}
              onOpenUpgrade={() => { setRechargeInitialTab('plans'); setIsRechargeModalOpen(true); }}
            />
          )}

          {(activeTab === 'images' || activeTab === 'create') && (
            <ImageStudio 
              token={token} 
              onSendToChat={(imageUrl, prompt) => {
                handleNewChat('creative').then(() => {
                  setTimeout(() => handleSendMessage(`I generated this image: "${prompt}". What are some creative ideas or stories we can build around it?`), 400);
                });
              }}
            />
          )}

          {activeTab === 'video' && (
            <VideoStudio token={token} />
          )}

          {activeTab === 'music' && (
            <MusicStudio token={token} />
          )}

          {activeTab === 'transcribe' && (
            <TranscribeStudio 
              token={token} 
              onSendToChat={(transcript) => {
                handleNewChat('general').then(() => {
                  setTimeout(() => handleSendMessage(`Here is a voice transcript generated by PANEZAI AI Audio Studio:\n\n"${transcript}"\n\nPlease summarize the key points, analyze action items, and provide a clear overview.`), 400);
                });
              }}
            />
          )}

          {activeTab === 'tools' && (
            <AITools 
              onSelectTool={(mode, prompt, toolTitle) => {
                handleNewChat(mode, undefined, toolTitle).then(() => {
                  setTimeout(() => handleSendMessage(`Act as: "${toolTitle}". Output your introductory prompt or initial guidelines to help me.`), 400);
                });
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfilePage 
              user={user}
              stats={stats}
              onLogout={handleLogout}
              onNavigateToTab={(tab) => setActiveTab(tab)}
              onOpenRecharge={() => { setRechargeInitialTab('recharge'); setIsRechargeModalOpen(true); }}
              onOpenUpgrade={() => { setRechargeInitialTab('plans'); setIsRechargeModalOpen(true); }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage 
              user={user}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </div>

        {/* Responsive Mobile Bottom Navigation */}
        <nav className="lg:hidden h-14 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-900 flex justify-around items-center px-2 z-20">
          <button 
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors duration-150 ${activeTab === 'home' ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <Home size={18} />
            <span className="text-[9px] font-bold mt-0.5">Home</span>
          </button>

          <button 
            onClick={() => {
              if (!activeConvId && conversations.length > 0) {
                setActiveConvId(conversations[0].id);
              }
              setActiveTab('chats');
            }}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors duration-150 ${activeTab === 'chats' ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <MessageSquare size={18} />
            <span className="text-[9px] font-bold mt-0.5">AI Chat</span>
          </button>

          {/* Social Chat & Snaps */}
          <button 
            onClick={() => setActiveTab('social')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors duration-150 ${activeTab === 'social' ? 'text-purple-400 font-extrabold' : 'text-slate-400'}`}
          >
            <PanezaiChatLogo size="xs" variant="icon" />
            <span className="text-[9px] font-bold mt-0.5">Social</span>
          </button>

          <button 
            onClick={() => setIsLiveVoiceOpen(true)}
            className="flex flex-col items-center justify-center p-1.5 text-indigo-500 font-bold"
          >
            <div className="p-1 rounded-full bg-indigo-600 text-white shadow-sm">
              <Mic size={14} />
            </div>
            <span className="text-[9px] font-bold mt-0.5">Live Voice</span>
          </button>

          <button 
            onClick={() => setActiveTab('images')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors duration-150 ${activeTab === 'images' ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <Sparkles size={18} />
            <span className="text-[9px] font-bold mt-0.5">Images</span>
          </button>

          <button 
            onClick={() => setActiveTab('video')}
            className={`flex flex-col items-center justify-center p-1.5 transition-colors duration-150 ${activeTab === 'video' ? 'text-indigo-600' : 'text-slate-400'}`}
          >
            <Film size={18} />
            <span className="text-[9px] font-bold mt-0.5">Videos</span>
          </button>
        </nav>

      </div>

      {/* Real-time Voice Live API Modal */}
      <LiveVoiceModal 
        isOpen={isLiveVoiceOpen}
        onClose={() => setIsLiveVoiceOpen(false)}
        token={token}
      />

      {/* Recharge and Upgrade Modal with Rs. 100 default package */}
      <RechargeModal
        isOpen={isRechargeModalOpen}
        onClose={() => setIsRechargeModalOpen(false)}
        userBalance={userBalance}
        onBalanceUpdate={(newBal) => setUserBalance(newBal)}
        initialTab={rechargeInitialTab}
      />

    </div>
  );
}
