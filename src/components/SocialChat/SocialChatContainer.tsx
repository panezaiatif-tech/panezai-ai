import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Plus, Pin, BellOff, Bell, MoreVertical, Send, Smile, Paperclip, 
  Camera, Mic, Phone, Video, Shield, Check, CheckCheck, Eye, Clock, 
  Trash2, Edit3, Copy, CornerUpLeft, Sparkles, MessageCircle, AlertTriangle, 
  X, UserPlus, Users, Image as ImageIcon, FileText, ChevronDown, Lock,
  Flame, Award
} from 'lucide-react';
import { 
  SocialUser, SocialConversation, SocialMessage, SocialStory 
} from '../../types';
import StoryViewer from './StoryViewer';
import InAppCamera from './InAppCamera';
import CallModal from './CallModal';
import PanezaiChatLogo from './PanezaiChatLogo';

interface SocialChatContainerProps {
  currentUser: {
    name: string;
    email: string;
  };
  token: string | null;
  onOpenUpgrade?: () => void;
  onOpenRecharge?: () => void;
}

const EMOJI_REACTIONS = ['❤️', '😂', '🔥', '😮', '😢', '👍', '👻'];

// Initial seeded social users for instant interactive exploration
const SEED_USERS: SocialUser[] = [
  {
    id: 'u-atif',
    username: 'atif_panezai',
    displayName: 'Atif Panezai',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Founder & Architect of PANEZAI AI • Khanozai, Pakistan 🇵🇰',
    online: true,
    lastSeen: 'Active now',
    verified: true,
    streak: 12,
    statusText: 'Building the future with PANEZAI AI 🚀'
  },
  {
    id: 'u-zara',
    username: 'zara_tech',
    displayName: 'Zara Khan',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    bio: 'AI Engineer & ML Researcher • Quetta',
    online: true,
    lastSeen: 'Active now',
    streak: 8,
    statusText: 'Testing Gemini 3.8 Live API ✨'
  },
  {
    id: 'u-hamza',
    username: 'hamza_dev',
    displayName: 'Hamza Ahmed',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Full Stack & Cloud Developer • Islamabad',
    online: false,
    lastSeen: '15m ago',
    streak: 5
  },
  {
    id: 'u-ayesha',
    username: 'ayesha_design',
    displayName: 'Ayesha Malik',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    bio: 'UI/UX Designer • Purple Glassmorphism specialist',
    online: true,
    lastSeen: 'Active now',
    streak: 14
  }
];

// Initial seeded conversations
const INITIAL_CONVERSATIONS: SocialConversation[] = [
  {
    id: 'conv-atif',
    type: 'direct',
    participants: [SEED_USERS[0]],
    pinned: true,
    muted: false,
    disappearingTimer: 'off',
    unreadCount: 0,
    updatedAt: 'Just now',
    lastMessage: {
      id: 'm-seed-1',
      conversationId: 'conv-atif',
      senderId: 'u-atif',
      senderUsername: 'atif_panezai',
      senderName: 'Atif Panezai',
      senderAvatar: SEED_USERS[0].avatar,
      text: 'Welcome to PANEZAI Social Chat! Try sending disappearing snaps, calling me, or testing in-chat AI assistance 👻',
      type: 'text',
      reactions: { '🔥': ['atif_panezai'] },
      status: 'read',
      timestamp: '2:15 PM'
    }
  },
  {
    id: 'conv-zara',
    type: 'direct',
    participants: [SEED_USERS[1]],
    pinned: false,
    muted: false,
    disappearingTimer: '10s',
    unreadCount: 1,
    updatedAt: '5m ago',
    lastMessage: {
      id: 'm-seed-2',
      conversationId: 'conv-zara',
      senderId: 'u-zara',
      senderUsername: 'zara_tech',
      senderName: 'Zara Khan',
      senderAvatar: SEED_USERS[1].avatar,
      text: 'Did you check the new Live Voice and 100 PKR recharge system? It works smoothly!',
      type: 'text',
      reactions: { '❤️': ['zara_tech'] },
      status: 'delivered',
      timestamp: '1:45 PM'
    }
  },
  {
    id: 'conv-group-panezai',
    type: 'group',
    name: 'PANEZAI AI Creators Guild ⚡',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    participants: [SEED_USERS[0], SEED_USERS[1], SEED_USERS[2]],
    pinned: true,
    muted: false,
    disappearingTimer: 'off',
    unreadCount: 0,
    updatedAt: '1h ago',
    lastMessage: {
      id: 'm-seed-3',
      conversationId: 'conv-group-panezai',
      senderId: 'u-hamza',
      senderUsername: 'hamza_dev',
      senderName: 'Hamza Ahmed',
      senderAvatar: SEED_USERS[2].avatar,
      text: 'Veo 3 video rendering and Lyria music generations are looking phenomenal.',
      type: 'text',
      reactions: { '👍': ['hamza_dev'] },
      status: 'read',
      timestamp: '11:20 AM'
    }
  }
];

// Initial seeded stories
const INITIAL_STORIES: SocialStory[] = [
  {
    id: 'st-atif-1',
    userId: 'u-atif',
    username: 'atif_panezai',
    userAvatar: SEED_USERS[0].avatar,
    mediaUrl: '/panezai-hero.png',
    mediaType: 'photo',
    caption: 'Official PANEZAI AI Launch • Made with pride in Khanozai 🇵🇰',
    timestamp: '2h ago',
    expiresAt: '22h left',
    viewers: ['zara_tech', 'hamza_dev', 'ayesha_design']
  },
  {
    id: 'st-zara-1',
    userId: 'u-zara',
    username: 'zara_tech',
    userAvatar: SEED_USERS[1].avatar,
    mediaUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=80',
    mediaType: 'photo',
    caption: 'Training multimodal models at midnight ☕',
    timestamp: '4h ago',
    expiresAt: '20h left',
    viewers: ['atif_panezai', 'hamza_dev']
  },
  {
    id: 'st-ayesha-1',
    userId: 'u-ayesha',
    username: 'ayesha_design',
    userAvatar: SEED_USERS[3].avatar,
    mediaUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    mediaType: 'photo',
    caption: 'Dark mode cyber aesthetics with neon violet glow ✨',
    timestamp: '6h ago',
    expiresAt: '18h left',
    viewers: ['atif_panezai', 'zara_tech']
  }
];

export default function SocialChatContainer({
  currentUser,
  token,
  onOpenUpgrade,
  onOpenRecharge
}: SocialChatContainerProps) {
  const [conversations, setConversations] = useState<SocialConversation[]>(INITIAL_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>(INITIAL_CONVERSATIONS[0].id);
  const [messages, setMessages] = useState<Record<string, SocialMessage[]>>({
    'conv-atif': [
      {
        id: 'msg-1',
        conversationId: 'conv-atif',
        senderId: 'u-atif',
        senderUsername: 'atif_panezai',
        senderName: 'Atif Panezai',
        senderAvatar: SEED_USERS[0].avatar,
        text: 'Assalam-o-Alaikum! Welcome to PANEZAI AI Social Chat.',
        type: 'text',
        reactions: { '❤️': ['atif_panezai'] },
        status: 'read',
        timestamp: '2:10 PM'
      },
      {
        id: 'msg-2',
        conversationId: 'conv-atif',
        senderId: 'u-atif',
        senderUsername: 'atif_panezai',
        senderName: 'Atif Panezai',
        senderAvatar: SEED_USERS[0].avatar,
        text: 'This messaging experience is fully inspired by modern social apps: disappearing snaps, 24h stories, live in-app camera, video calls, and intelligent in-chat AI assistance!',
        type: 'text',
        reactions: { '🔥': ['atif_panezai'] },
        status: 'read',
        timestamp: '2:12 PM'
      }
    ],
    'conv-zara': [
      {
        id: 'msg-z1',
        conversationId: 'conv-zara',
        senderId: 'u-zara',
        senderUsername: 'zara_tech',
        senderName: 'Zara Khan',
        senderAvatar: SEED_USERS[1].avatar,
        text: 'Hey! Check out this snapshot of the new Gemini 3.8 voice integration:',
        type: 'text',
        reactions: {},
        status: 'read',
        timestamp: '1:40 PM'
      },
      {
        id: 'msg-z2',
        conversationId: 'conv-zara',
        senderId: 'u-zara',
        senderUsername: 'zara_tech',
        senderName: 'Zara Khan',
        senderAvatar: SEED_USERS[1].avatar,
        text: 'Captured via PANEZAI In-App Camera with Neon Violet filter 📸',
        type: 'photo',
        mediaUrl: '/panezai-hero.png',
        disappearing: true,
        reactions: { '🔥': ['zara_tech'] },
        status: 'delivered',
        timestamp: '1:45 PM'
      }
    ],
    'conv-group-panezai': [
      {
        id: 'msg-g1',
        conversationId: 'conv-group-panezai',
        senderId: 'u-hamza',
        senderUsername: 'hamza_dev',
        senderName: 'Hamza Ahmed',
        senderAvatar: SEED_USERS[2].avatar,
        text: 'PANEZAI AI Guild group chat initialized!',
        type: 'text',
        reactions: { '👍': ['hamza_dev'] },
        status: 'read',
        timestamp: '11:20 AM'
      }
    ]
  });

  const [stories, setStories] = useState<SocialStory[]>(INITIAL_STORIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'unread' | 'groups' | 'pinned'>('all');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [replyTarget, setReplyTarget] = useState<SocialMessage | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [isAiAssistOpen, setIsAiAssistOpen] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [activeReactionMsgId, setActiveReactionMsgId] = useState<string | null>(null);
  const [screenshotNotification, setScreenshotNotification] = useState<string | null>(null);

  // Modals state
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [storyViewerIndex, setStoryViewerIndex] = useState(0);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [callModalData, setCallModalData] = useState<{ isOpen: boolean; user: SocialUser; type: 'voice' | 'video' } | null>(null);
  const [isNewChatModalOpen, setIsNewChatModalOpen] = useState(false);
  const [newGroupChatName, setNewGroupChatName] = useState('');
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [selectedFriendsForGroup, setSelectedFriendsForGroup] = useState<string[]>([]);
  const [activeDropdownMenu, setActiveDropdownMenu] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const activeConversation = conversations.find(c => c.id === activeConvId) || conversations[0];

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeConvId]);

  // Filter conversations
  const filteredConversations = conversations.filter(c => {
    const matchesSearch = c.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.participants.some(p => p.displayName.toLowerCase().includes(searchQuery.toLowerCase()) || p.username.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;
    if (filterTab === 'unread') return c.unreadCount > 0;
    if (filterTab === 'groups') return c.type === 'group';
    if (filterTab === 'pinned') return c.pinned;
    return true;
  });

  // Handle Send Text Message
  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || !activeConversation) return;

    if (editingMessageId) {
      // Edit existing message
      setMessages(prev => ({
        ...prev,
        [activeConvId]: (prev[activeConvId] || []).map(m => 
          m.id === editingMessageId ? { ...m, text: inputText.trim(), edited: true } : m
        )
      }));
      setEditingMessageId(null);
      setInputText('');
      return;
    }

    const newMsg: SocialMessage = {
      id: `msg-${Date.now()}`,
      conversationId: activeConvId,
      senderId: 'current-user',
      senderUsername: currentUser.name.toLowerCase().replace(/\s+/g, '_') || 'me',
      senderName: currentUser.name || 'You',
      senderAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      text: inputText.trim(),
      type: 'text',
      reactions: {},
      status: 'delivered',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      replyTo: replyTarget ? { id: replyTarget.id, text: replyTarget.text, senderName: replyTarget.senderName } : undefined
    };

    setMessages(prev => ({
      ...prev,
      [activeConvId]: [...(prev[activeConvId] || []), newMsg]
    }));

    // Update conversation last message
    setConversations(prev => prev.map(c => 
      c.id === activeConvId ? { ...c, lastMessage: newMsg, updatedAt: 'Just now' } : c
    ));

    setInputText('');
    setReplyTarget(null);

    // Simulate smart interactive reply after 2 seconds
    simulatePartnerReply(activeConversation, inputText.trim());
  };

  const simulatePartnerReply = (conv: SocialConversation, userText: string) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const partner = conv.participants[0] || SEED_USERS[0];
      
      let replyContent = "That's awesome! PANEZAI AI's unified design makes communicating so smooth 🚀";
      const lower = userText.toLowerCase();
      if (lower.includes('hello') || lower.includes('hi') || lower.includes('salam')) {
        replyContent = `Wa Alaikum Assalam! How can I collaborate with you today on PANEZAI AI?`;
      } else if (lower.includes('recharge') || lower.includes('100')) {
        replyContent = `Yes! The Rs. 100 recharge gives 1,000 credits via Easypaisa or JazzCash directly settled to Atif Panezai from Khanozai.`;
      } else if (lower.includes('snap') || lower.includes('camera') || lower.includes('story')) {
        replyContent = `I saw your snap! The neon purple filter and disappearing timer work just like modern social apps.`;
      }

      const replyMsg: SocialMessage = {
        id: `msg-reply-${Date.now()}`,
        conversationId: conv.id,
        senderId: partner.id,
        senderUsername: partner.username,
        senderName: partner.displayName,
        senderAvatar: partner.avatar,
        text: replyContent,
        type: 'text',
        reactions: {},
        status: 'delivered',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => ({
        ...prev,
        [conv.id]: [...(prev[conv.id] || []), replyMsg]
      }));

      setConversations(prev => prev.map(c => 
        c.id === conv.id ? { ...c, lastMessage: replyMsg, updatedAt: 'Just now' } : c
      ));
    }, 2000);
  };

  // Reactions Handler
  const handleToggleReaction = (msgId: string, emoji: string) => {
    const username = currentUser.name.toLowerCase().replace(/\s+/g, '_') || 'me';
    setMessages(prev => ({
      ...prev,
      [activeConvId]: (prev[activeConvId] || []).map(m => {
        if (m.id !== msgId) return m;
        const currentReactions = { ...m.reactions };
        const usersForEmoji = currentReactions[emoji] || [];

        if (usersForEmoji.includes(username)) {
          // Remove
          currentReactions[emoji] = usersForEmoji.filter(u => u !== username);
          if (currentReactions[emoji].length === 0) delete currentReactions[emoji];
        } else {
          // Add
          currentReactions[emoji] = [...usersForEmoji, username];
        }
        return { ...m, reactions: currentReactions };
      })
    }));
    setActiveReactionMsgId(null);
  };

  // Delete message
  const handleDeleteMessage = (msgId: string) => {
    setMessages(prev => ({
      ...prev,
      [activeConvId]: (prev[activeConvId] || []).filter(m => m.id !== msgId)
    }));
  };

  // Copy message
  const handleCopyMessage = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // In-Chat AI Assistant tools:
  const handleAskAI = async (action: 'suggest' | 'grammar' | 'translate' | 'summarize' | 'rewrite', customStyle?: string) => {
    setIsAiAssistOpen(true);
    setAiGenerating(true);
    try {
      const activeMsgs = messages[activeConvId] || [];
      const lastFewMsgs = activeMsgs.slice(-5).map(m => `${m.senderName}: ${m.text}`).join('\n');

      const res = await fetch('/api/social/ai-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          context: lastFewMsgs,
          text: inputText || (activeMsgs[activeMsgs.length - 1]?.text || ''),
          style: customStyle
        })
      });

      const data = await res.json();
      if (data.suggestions) {
        setAiSuggestions(data.suggestions);
      } else if (data.result) {
        setInputText(data.result);
      }
    } catch (err) {
      console.error(err);
      // Fallback helpful suggestions
      if (action === 'suggest') {
        setAiSuggestions([
          "Sounds great, let's test that out right now!",
          "Can you send me a quick snap or video of it?",
          "Yes, I checked the new features and they are very fast."
        ]);
      } else if (action === 'grammar') {
        setInputText(inputText.trim().charAt(0).toUpperCase() + inputText.trim().slice(1) + ".");
      }
    } finally {
      setAiGenerating(false);
    }
  };

  // Send Media from Camera or File
  const handleSendMedia = (payload: {
    mediaUrl: string;
    mediaType: 'photo' | 'video';
    caption: string;
    disappearing: boolean;
    viewOnce: boolean;
    targetConversationId?: string;
    addToStory?: boolean;
    filter?: string;
  }) => {
    const targetId = payload.targetConversationId || activeConvId;

    if (payload.addToStory) {
      const newStory: SocialStory = {
        id: `st-user-${Date.now()}`,
        userId: 'current-user',
        username: currentUser.name.toLowerCase().replace(/\s+/g, '_') || 'me',
        userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        mediaUrl: payload.mediaUrl,
        mediaType: payload.mediaType,
        caption: payload.caption,
        timestamp: 'Just now',
        expiresAt: '24h left',
        viewers: []
      };
      setStories(prev => [newStory, ...prev]);
    }

    const newMediaMsg: SocialMessage = {
      id: `msg-media-${Date.now()}`,
      conversationId: targetId,
      senderId: 'current-user',
      senderUsername: currentUser.name.toLowerCase().replace(/\s+/g, '_') || 'me',
      senderName: currentUser.name || 'You',
      senderAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      text: payload.caption || 'Captured snap',
      type: payload.mediaType,
      mediaUrl: payload.mediaUrl,
      disappearing: payload.disappearing,
      viewOnce: payload.viewOnce,
      reactions: {},
      status: 'delivered',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => ({
      ...prev,
      [targetId]: [...(prev[targetId] || []), newMediaMsg]
    }));

    setConversations(prev => prev.map(c => 
      c.id === targetId ? { ...c, lastMessage: newMediaMsg, updatedAt: 'Just now' } : c
    ));
  };

  // Trigger screenshot simulation alert
  const handleSimulateScreenshot = () => {
    const alertText = `⚠️ Screenshot taken of disappearing media in this conversation!`;
    setScreenshotNotification(alertText);
    setTimeout(() => setScreenshotNotification(null), 4000);
  };

  // Toggle Pin & Mute
  const handleTogglePin = (convId: string) => {
    setConversations(prev => prev.map(c => 
      c.id === convId ? { ...c, pinned: !c.pinned } : c
    ));
  };

  const handleToggleMute = (convId: string) => {
    setConversations(prev => prev.map(c => 
      c.id === convId ? { ...c, muted: !c.muted } : c
    ));
  };

  // Create new direct or group chat
  const handleStartChatWithUser = (user: SocialUser) => {
    const existing = conversations.find(c => c.type === 'direct' && c.participants.some(p => p.id === user.id));
    if (existing) {
      setActiveConvId(existing.id);
      setIsNewChatModalOpen(false);
      return;
    }

    const newConv: SocialConversation = {
      id: `conv-${user.id}-${Date.now()}`,
      type: 'direct',
      participants: [user],
      pinned: false,
      muted: false,
      disappearingTimer: 'off',
      unreadCount: 0,
      updatedAt: 'Just now',
      lastMessage: undefined
    };

    setConversations(prev => [newConv, ...prev]);
    setActiveConvId(newConv.id);
    setIsNewChatModalOpen(false);
  };

  const handleCreateGroup = () => {
    if (!newGroupChatName.trim() || selectedFriendsForGroup.length === 0) return;
    const participants = SEED_USERS.filter(u => selectedFriendsForGroup.includes(u.id));

    const newGroup: SocialConversation = {
      id: `conv-group-${Date.now()}`,
      type: 'group',
      name: newGroupChatName.trim(),
      avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150&auto=format&fit=crop&q=80',
      participants,
      pinned: false,
      muted: false,
      disappearingTimer: 'off',
      unreadCount: 0,
      updatedAt: 'Just now'
    };

    setConversations(prev => [newGroup, ...prev]);
    setActiveConvId(newGroup.id);
    setIsNewChatModalOpen(false);
    setIsCreatingGroup(false);
    setNewGroupChatName('');
    setSelectedFriendsForGroup([]);
  };

  return (
    <div className="flex h-full w-full bg-slate-950 text-slate-100 overflow-hidden relative">
      
      {/* LEFT PANEL: CHATS LIST & STORIES */}
      <div className="w-full md:w-80 lg:w-96 border-r border-purple-500/20 flex flex-col h-full bg-slate-950/70 backdrop-blur-xl shrink-0">
        
        {/* Top Header */}
        <div className="p-4 border-b border-white/5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <PanezaiChatLogo size="sm" variant="icon" />
              <div>
                <h2 className="text-sm font-black text-white flex items-center gap-1.5">
                  <span>PANEZAI Chat</span>
                </h2>
                <div className="flex items-center gap-1 text-[10px] text-purple-300 font-bold">
                  <Flame size={11} className="text-orange-400" />
                  <span>7 Day Streak</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setIsCameraOpen(true)}
                className="p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 transition"
                title="Open In-App Camera"
              >
                <Camera size={16} />
              </button>

              <button
                onClick={() => setIsNewChatModalOpen(true)}
                className="p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/30 transition"
                title="New Chat or Group"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Stories Horizontal Tray */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
            {/* Add Story Button */}
            <div 
              onClick={() => setIsCameraOpen(true)}
              className="flex flex-col items-center gap-1 cursor-pointer shrink-0 group"
            >
              <div className="w-13 h-13 rounded-full border-2 border-dashed border-purple-400 p-0.5 flex items-center justify-center group-hover:scale-105 transition">
                <div className="w-full h-full rounded-full bg-purple-950/60 flex items-center justify-center text-purple-300 font-bold">
                  <Plus size={18} />
                </div>
              </div>
              <span className="text-[10px] font-semibold text-slate-300">My Snap</span>
            </div>

            {/* Friend Stories */}
            {stories.map((st, idx) => (
              <div
                key={st.id}
                onClick={() => { setStoryViewerIndex(idx); setIsStoryViewerOpen(true); }}
                className="flex flex-col items-center gap-1 cursor-pointer shrink-0 group"
              >
                <div className="w-13 h-13 rounded-full p-0.5 bg-gradient-to-tr from-purple-500 via-pink-500 to-indigo-500 shadow-md group-hover:scale-105 transition">
                  <img
                    src={st.userAvatar}
                    alt={st.username}
                    className="w-full h-full rounded-full object-cover border-2 border-slate-950"
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-300 max-w-[60px] truncate">
                  {st.username.split('_')[0]}
                </span>
              </div>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by username or name..."
              className="w-full bg-slate-900/90 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 transition"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {(['all', 'unread', 'groups', 'pinned'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterTab(tab)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize transition shrink-0 ${filterTab === tab ? 'bg-purple-600 text-white' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-white/5">
          {filteredConversations.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No conversations found. Tap <strong className="text-purple-400">+</strong> to start a chat!
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const partner = conv.participants[0] || SEED_USERS[0];
              const title = conv.name || partner.displayName;
              const avatar = conv.avatar || partner.avatar;
              const isActive = conv.id === activeConvId;

              return (
                <div
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className={`p-3.5 flex items-center gap-3 cursor-pointer transition relative ${isActive ? 'bg-purple-900/20 border-l-4 border-purple-500' : 'hover:bg-white/5'}`}
                >
                  <div className="relative shrink-0">
                    <img
                      src={avatar}
                      alt={title}
                      className="w-12 h-12 rounded-full object-cover border border-white/10"
                    />
                    {conv.type === 'direct' && partner.online && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-950" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white truncate flex items-center gap-1">
                        <span>{title}</span>
                        {partner.verified && (
                          <span className="text-purple-400 text-[10px]">✓</span>
                        )}
                      </h4>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {conv.updatedAt}
                      </span>
                    </div>

                    <div className="flex items-center justify-between mt-1">
                      <p className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {conv.lastMessage ? (
                          conv.lastMessage.type === 'photo' ? '📷 Snap Photo' :
                          conv.lastMessage.type === 'video' ? '🎥 Video Snap' :
                          conv.lastMessage.text
                        ) : 'Tap to chat...'}
                      </p>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {conv.pinned && <Pin size={11} className="text-purple-400" />}
                        {conv.muted && <BellOff size={11} className="text-slate-500" />}
                        {conv.unreadCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-black">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Bottom Banner */}
        <div className="p-3 border-t border-white/5 bg-slate-950 flex items-center justify-between text-[11px] text-slate-400">
          <button 
            onClick={onOpenRecharge}
            className="flex items-center gap-1.5 hover:text-white transition font-bold text-purple-300"
          >
            <span>💳 Rs. 100 Recharge</span>
          </button>
          <button 
            onClick={onOpenUpgrade}
            className="flex items-center gap-1 hover:text-white transition font-bold text-yellow-400"
          >
            <Sparkles size={12} />
            <span>Upgrade Pro</span>
          </button>
        </div>

      </div>

      {/* RIGHT PANEL: ACTIVE CHAT SCREEN */}
      <div className="flex-1 flex flex-col h-full bg-slate-950 relative min-w-0">
        
        {/* Chat Top Header */}
        <div className="px-5 py-3.5 border-b border-purple-500/20 bg-slate-950/80 backdrop-blur-md flex items-center justify-between z-20">
          
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={activeConversation.avatar || activeConversation.participants[0]?.avatar || SEED_USERS[0].avatar}
                alt="Active conversation"
                className="w-10 h-10 rounded-full object-cover border border-purple-500/40"
              />
              {activeConversation.type === 'direct' && activeConversation.participants[0]?.online && (
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-slate-950" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white truncate">
                  {activeConversation.name || activeConversation.participants[0]?.displayName || 'Social Chat'}
                </h3>
                {activeConversation.participants[0]?.verified && (
                  <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[9px] font-bold">
                    Verified
                  </span>
                )}
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-2">
                <span>
                  {activeConversation.type === 'group' 
                    ? `${activeConversation.participants.length} members`
                    : activeConversation.participants[0]?.online ? 'Online now' : activeConversation.participants[0]?.lastSeen || 'Offline'}
                </span>
                {activeConversation.disappearingTimer !== 'off' && (
                  <span className="flex items-center gap-1 text-purple-400 font-bold text-[10px]">
                    <Clock size={10} /> Disappearing ({activeConversation.disappearingTimer})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons: Voice Call, Video Call, Camera, Menu */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCallModalData({
                isOpen: true,
                user: activeConversation.participants[0] || SEED_USERS[0],
                type: 'voice'
              })}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-purple-300 border border-white/10 transition"
              title="Voice Call"
            >
              <Phone size={16} />
            </button>

            <button
              onClick={() => setCallModalData({
                isOpen: true,
                user: activeConversation.participants[0] || SEED_USERS[0],
                type: 'video'
              })}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-pink-300 border border-white/10 transition"
              title="Video Call"
            >
              <Video size={16} />
            </button>

            <button
              onClick={() => setIsCameraOpen(true)}
              className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white shadow-md shadow-purple-600/20 transition hidden sm:inline-flex"
              title="In-App Camera"
            >
              <Camera size={16} />
            </button>

            <div className="relative">
              <button
                onClick={() => setActiveDropdownMenu(!activeDropdownMenu)}
                className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
              >
                <MoreVertical size={16} />
              </button>

              {activeDropdownMenu && (
                <div className="absolute right-0 top-12 w-48 rounded-2xl bg-slate-900 border border-white/10 shadow-2xl p-1.5 space-y-1 z-50 text-xs">
                  <button
                    onClick={() => { handleTogglePin(activeConvId); setActiveDropdownMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white"
                  >
                    <Pin size={13} /> {activeConversation.pinned ? 'Unpin Conversation' : 'Pin Conversation'}
                  </button>

                  <button
                    onClick={() => { handleToggleMute(activeConvId); setActiveDropdownMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-white"
                  >
                    {activeConversation.muted ? <Bell size={13} /> : <BellOff size={13} />}
                    {activeConversation.muted ? 'Unmute Notifications' : 'Mute Notifications'}
                  </button>

                  <button
                    onClick={() => { handleSimulateScreenshot(); setActiveDropdownMenu(false); }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/10 flex items-center gap-2 text-yellow-300"
                  >
                    <Eye size={13} /> Test Screenshot Alert
                  </button>

                  <div className="border-t border-white/10 my-1" />

                  <button
                    onClick={() => {
                      alert('User has been reported to PANEZAI AI Safety Center.');
                      setActiveDropdownMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-500/20 flex items-center gap-2 text-rose-400"
                  >
                    <AlertTriangle size={13} /> Report or Block User
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

        {/* Screenshot Alert Warning Notification Toast */}
        {screenshotNotification && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-2xl bg-amber-500/90 text-slate-950 font-black text-xs shadow-2xl flex items-center gap-2 animate-bounce">
            <AlertTriangle size={16} />
            <span>{screenshotNotification}</span>
          </div>
        )}

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          
          {/* Security & Encryption pill */}
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-slate-400 font-semibold">
              <Shield size={11} className="text-emerald-400" />
              <span>Messages are end-to-end protected by PANEZAI AI Social Security</span>
            </div>
          </div>

          {(messages[activeConvId] || []).map((msg) => {
            const isMe = msg.senderId === 'current-user';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group relative`}
              >
                
                {/* Reply To Preview */}
                {msg.replyTo && (
                  <div className={`mb-1 px-3 py-1 rounded-t-xl bg-purple-900/30 text-[10px] text-purple-300 border-l-2 border-purple-500 max-w-xs truncate ${isMe ? 'mr-2' : 'ml-2'}`}>
                    <strong>{msg.replyTo.senderName}:</strong> {msg.replyTo.text}
                  </div>
                )}

                <div className="flex items-end gap-2 max-w-[85%] md:max-w-[70%]">
                  {!isMe && (
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                    />
                  )}

                  <div className={`rounded-2xl p-3.5 text-xs shadow-lg relative ${isMe ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-none' : 'bg-slate-900 border border-white/10 text-slate-200 rounded-bl-none'}`}>
                    
                    {/* Disappearing badge */}
                    {msg.disappearing && (
                      <div className="flex items-center gap-1 mb-1 text-[10px] text-purple-200 font-bold uppercase tracking-wider">
                        <Clock size={10} /> Disappearing Snap
                      </div>
                    )}

                    {/* Media content */}
                    {msg.type === 'photo' && msg.mediaUrl && (
                      <div className="mb-2 rounded-xl overflow-hidden max-w-xs border border-white/20">
                        <img
                          src={msg.mediaUrl}
                          alt="Snap media"
                          className="w-full h-auto object-cover max-h-72"
                        />
                      </div>
                    )}

                    {/* Text content */}
                    <div className="leading-relaxed whitespace-pre-wrap select-text">
                      {msg.text}
                    </div>

                    {/* Message Meta Info */}
                    <div className="flex items-center justify-end gap-1.5 mt-1.5 text-[9px] text-white/60">
                      {msg.edited && <span>(edited)</span>}
                      <span>{msg.timestamp}</span>
                      {isMe && (
                        msg.status === 'read' ? <CheckCheck size={12} className="text-sky-300" /> : <Check size={12} />
                      )}
                    </div>

                  </div>
                </div>

                {/* Emoji Reactions Bar Attached to Bubble */}
                {Object.keys(msg.reactions).length > 0 && (
                  <div className={`flex items-center gap-1 mt-1 ${isMe ? 'mr-3' : 'ml-10'}`}>
                    {Object.entries(msg.reactions).map(([emoji, users]) => (
                      <button
                        key={emoji}
                        onClick={() => handleToggleReaction(msg.id, emoji)}
                        className="px-2 py-0.5 rounded-full bg-slate-800 border border-white/10 text-[11px] flex items-center gap-1 shadow-sm hover:scale-105 transition"
                      >
                        <span>{emoji}</span>
                        <span className="text-[10px] font-bold text-slate-300">{users.length}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Hover Action Bar: Reply, React, Copy, Edit, Delete */}
                <div className={`opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 mt-1 bg-slate-900 border border-white/10 rounded-full px-2 py-0.5 shadow-lg ${isMe ? 'mr-2' : 'ml-10'}`}>
                  <button
                    onClick={() => setActiveReactionMsgId(activeReactionMsgId === msg.id ? null : msg.id)}
                    className="p-1 hover:text-purple-400 text-slate-400 transition"
                    title="React with emoji"
                  >
                    <Smile size={12} />
                  </button>

                  <button
                    onClick={() => setReplyTarget(msg)}
                    className="p-1 hover:text-purple-400 text-slate-400 transition"
                    title="Reply"
                  >
                    <CornerUpLeft size={12} />
                  </button>

                  <button
                    onClick={() => handleCopyMessage(msg.text)}
                    className="p-1 hover:text-purple-400 text-slate-400 transition"
                    title="Copy text"
                  >
                    <Copy size={12} />
                  </button>

                  {isMe && (
                    <>
                      <button
                        onClick={() => { setEditingMessageId(msg.id); setInputText(msg.text); }}
                        className="p-1 hover:text-purple-400 text-slate-400 transition"
                        title="Edit"
                      >
                        <Edit3 size={12} />
                      </button>

                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="p-1 hover:text-rose-400 text-slate-400 transition"
                        title="Delete"
                      >
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>

                {/* Emoji Picker Popup */}
                {activeReactionMsgId === msg.id && (
                  <div className={`flex items-center gap-1 p-1 rounded-full bg-slate-900 border border-purple-500/40 shadow-2xl mt-1 z-30 ${isMe ? 'mr-2' : 'ml-10'}`}>
                    {EMOJI_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => handleToggleReaction(msg.id, emoji)}
                        className="p-1 hover:scale-125 transition text-sm"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}

              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping" />
              <span>{activeConversation.participants[0]?.displayName} is typing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* IN-CHAT AI ASSISTANT PANEL */}
        {isAiAssistOpen && (
          <div className="px-5 py-3 bg-gradient-to-r from-purple-950/80 via-slate-900 to-indigo-950/80 border-t border-purple-500/30 backdrop-blur-xl animate-fade-in">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
                <Sparkles size={14} className="text-yellow-400" />
                <span>PANEZAI AI Chat Assistant</span>
              </div>
              <button
                onClick={() => setIsAiAssistOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>

            {/* Quick AI Action Buttons */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              <button
                onClick={() => handleAskAI('suggest')}
                disabled={aiGenerating}
                className="px-2.5 py-1 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 border border-purple-500/40 text-[11px] font-bold text-white transition"
              >
                Suggest Replies
              </button>
              <button
                onClick={() => handleAskAI('grammar')}
                disabled={aiGenerating}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 transition"
              >
                Correct Grammar
              </button>
              <button
                onClick={() => handleAskAI('translate')}
                disabled={aiGenerating}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 transition"
              >
                Translate (Urdu/English)
              </button>
              <button
                onClick={() => handleAskAI('rewrite', 'friendly')}
                disabled={aiGenerating}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 transition"
              >
                Make Friendly
              </button>
              <button
                onClick={() => handleAskAI('rewrite', 'formal')}
                disabled={aiGenerating}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-300 transition"
              >
                Make Formal
              </button>
            </div>

            {/* Suggested Smart Replies Pills */}
            {aiSuggestions.length > 0 && (
              <div className="flex flex-col gap-1.5 pt-1">
                <span className="text-[10px] text-purple-300 uppercase font-bold">Suggested Smart Replies (Click to use):</span>
                {aiSuggestions.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setInputText(s); setIsAiAssistOpen(false); }}
                    className="text-left px-3 py-1.5 rounded-xl bg-slate-900 border border-purple-500/30 text-xs text-white hover:bg-purple-900/30 transition"
                  >
                    "{s}"
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reply Target Preview Header */}
        {replyTarget && (
          <div className="px-5 py-2 bg-purple-950/40 border-t border-purple-500/30 flex items-center justify-between text-xs text-purple-200">
            <div className="flex items-center gap-2">
              <CornerUpLeft size={13} />
              <span>Replying to <strong>{replyTarget.senderName}</strong>: "{replyTarget.text.slice(0, 40)}..."</span>
            </div>
            <button onClick={() => setReplyTarget(null)} className="hover:text-white">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Bottom Message Input Bar */}
        <div className="p-3 md:p-4 border-t border-white/5 bg-slate-950">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            
            {/* Ask AI Assistant Toggle */}
            <button
              type="button"
              onClick={() => setIsAiAssistOpen(!isAiAssistOpen)}
              className={`p-2.5 rounded-xl transition ${isAiAssistOpen ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30' : 'bg-white/5 hover:bg-white/10 text-purple-300'}`}
              title="Ask PANEZAI AI for smart replies, translation, or rewriting"
            >
              <Sparkles size={17} />
            </button>

            {/* In-App Camera Button directly in input bar */}
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 transition"
              title="Camera Snap"
            >
              <Camera size={17} />
            </button>

            {/* Main Text Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={editingMessageId ? "Edit your message..." : "Send a message or snap..."}
                className="w-full bg-slate-900 border border-white/10 rounded-2xl px-4 py-2.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 transition"
              />
            </div>

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white disabled:opacity-40 disabled:pointer-events-none shadow-lg shadow-purple-600/30 transition hover:scale-105 active:scale-95"
            >
              <Send size={16} />
            </button>

          </form>
        </div>

      </div>

      {/* MODAL 1: STORY VIEWER */}
      <StoryViewer
        stories={stories}
        initialIndex={storyViewerIndex}
        isOpen={isStoryViewerOpen}
        onClose={() => setIsStoryViewerOpen(false)}
        onReplyStory={(story, replyText) => {
          handleSendMessage();
          alert(`Reply sent to ${story.username}: "${replyText}"`);
        }}
      />

      {/* MODAL 2: IN-APP CAMERA */}
      <InAppCamera
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        conversations={conversations}
        activeConversation={activeConversation}
        onSendMedia={handleSendMedia}
      />

      {/* MODAL 3: VOICE & VIDEO CALL MODAL */}
      {callModalData && (
        <CallModal
          isOpen={callModalData.isOpen}
          onClose={() => setCallModalData(null)}
          user={callModalData.user}
          callType={callModalData.type}
        />
      )}

      {/* MODAL 4: NEW CHAT / GROUP MODAL */}
      {isNewChatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                {isCreatingGroup ? 'Create New Group' : 'Start a New Chat'}
              </h3>
              <button onClick={() => { setIsNewChatModalOpen(false); setIsCreatingGroup(false); }} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            {isCreatingGroup ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Group Name</label>
                  <input
                    type="text"
                    value={newGroupChatName}
                    onChange={(e) => setNewGroupChatName(e.target.value)}
                    placeholder="e.g. Khanozai AI Study Group"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-2">Select Members</label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {SEED_USERS.map((user) => (
                      <label key={user.id} className="flex items-center justify-between p-2 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer text-xs">
                        <div className="flex items-center gap-2">
                          <img src={user.avatar} alt={user.displayName} className="w-8 h-8 rounded-full object-cover" />
                          <div>
                            <div className="font-bold text-white">{user.displayName}</div>
                            <div className="text-[10px] text-slate-400">@{user.username}</div>
                          </div>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedFriendsForGroup.includes(user.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFriendsForGroup(prev => [...prev, user.id]);
                            } else {
                              setSelectedFriendsForGroup(prev => prev.filter(id => id !== user.id));
                            }
                          }}
                          className="rounded text-purple-600 focus:ring-purple-500"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setIsCreatingGroup(false)}
                    className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleCreateGroup}
                    disabled={!newGroupChatName.trim() || selectedFriendsForGroup.length === 0}
                    className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs disabled:opacity-40"
                  >
                    Create Group
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  onClick={() => setIsCreatingGroup(true)}
                  className="w-full py-2.5 rounded-2xl bg-purple-600/20 border border-purple-500/40 text-purple-300 font-bold text-xs hover:bg-purple-600/30 flex items-center justify-center gap-2 transition"
                >
                  <Users size={15} />
                  <span>Create New Group Chat</span>
                </button>

                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-3 mb-1">
                  Available Friends & Creators
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {SEED_USERS.map((user) => (
                    <div
                      key={user.id}
                      onClick={() => handleStartChatWithUser(user)}
                      className="p-2.5 rounded-2xl bg-white/5 hover:bg-purple-900/30 border border-white/10 hover:border-purple-500/30 flex items-center justify-between cursor-pointer transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <img src={user.avatar} alt={user.displayName} className="w-9 h-9 rounded-full object-cover" />
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1">
                            <span>{user.displayName}</span>
                            {user.verified && <span className="text-purple-400 text-[10px]">✓</span>}
                          </div>
                          <div className="text-[10px] text-slate-400">@{user.username}</div>
                        </div>
                      </div>

                      <button className="px-3 py-1 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-[10px]">
                        Message
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
