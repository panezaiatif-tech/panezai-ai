export type AIMode = 'general' | 'study' | 'coding' | 'writing' | 'creative';

export interface FileMetadata {
  name: string;
  size: number;
  type: string;
  content?: string; // Loaded text content or base64 representation
  base64?: string;
}

export interface WebSource {
  title: string;
  url: string;
  snippet?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  feedback?: 'up' | 'down' | null;
  shared?: boolean;
  isImage?: boolean;
  imageUrl?: string;
  audioUrl?: string; // For text to speech playback
  videoUrl?: string; // For generated video playback
  file?: FileMetadata;
  sources?: WebSource[];
  isGenerating?: boolean; // Thinking indicator
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  mode: AIMode;
  webSearchEnabled: boolean;
  pinned: boolean;
  timestamp: string;
}

import { VoiceId } from './types/voices';

export interface UserProfile {
  name: string;
  email: string;
  profilePic: string; // Avatar template name or URL
  responseStyle: 'professional' | 'friendly' | 'concise' | 'detailed' | 'teacher' | 'creative';
  language: string;
  theme: 'light' | 'dark' | 'system';
  voice: VoiceId | string;
  notifications: boolean;
}

export interface UsageStats {
  totalChats: number;
  totalMessages: number;
  filesAnalyzed: number;
  imagesCreated: number;
  videosCreated?: number;
  musicTracksCreated?: number;
}

export interface VideoProject {
  id: string;
  prompt: string;
  aspectRatio: '16:9' | '9:16';
  status: 'generating' | 'completed' | 'failed';
  videoUrl?: string;
  operationName?: string;
  timestamp: string;
  previewImage?: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  prompt: string;
  model: 'lyria-3-clip-preview' | 'lyria-3-pro-preview';
  audioUrl: string;
  lyrics?: string;
  timestamp: string;
}

export interface SocialUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  online: boolean;
  lastSeen: string;
  verified?: boolean;
  streak?: number;
  statusText?: string;
  privacySettings?: {
    whoCanMessage: 'everyone' | 'friends';
    showOnline: boolean;
    showReadReceipts: boolean;
  };
}

export interface SocialMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderUsername: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  type: 'text' | 'photo' | 'video' | 'voice' | 'file' | 'snap';
  mediaUrl?: string;
  fileName?: string;
  audioDuration?: number;
  disappearing?: boolean;
  viewOnce?: boolean;
  viewedBy?: string[];
  expiresAt?: string;
  replyTo?: { id: string; text: string; senderName: string };
  reactions: Record<string, string[]>; // emoji -> [username]
  edited?: boolean;
  status: 'sending' | 'delivered' | 'read';
  timestamp: string;
  screenshotAlert?: boolean;
}

export interface SocialConversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  avatar?: string;
  participants: SocialUser[];
  pinned?: boolean;
  muted?: boolean;
  disappearingTimer: 'off' | '10s' | '1m' | '24h' | 'view_once';
  unreadCount: number;
  lastMessage?: SocialMessage;
  updatedAt: string;
}

export interface SocialStory {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  mediaUrl: string;
  mediaType: 'photo' | 'video';
  caption?: string;
  timestamp: string;
  expiresAt: string;
  viewers: string[];
  filter?: string;
}

export interface RechargePlan {
  id: string;
  title: string;
  pricePKR: number;
  credits: number;
  bonus?: string;
  popular?: boolean;
  badge?: string;
  features: string[];
}

export interface RechargeTransaction {
  id: string;
  amountPKR: number;
  planId: string;
  method: 'easypaisa' | 'jazzcash' | 'sadapay' | 'nayapay' | 'raast' | 'card';
  accountNumber?: string;
  trxId: string;
  status: 'completed' | 'processing';
  timestamp: string;
  merchantName: string;
}
