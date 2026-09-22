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

export interface UserProfile {
  name: string;
  email: string;
  profilePic: string; // Avatar template name or URL
  responseStyle: 'professional' | 'friendly' | 'concise' | 'detailed' | 'teacher' | 'creative';
  language: string;
  theme: 'light' | 'dark' | 'system';
  voice: 'Kore' | 'Puck' | 'Charon' | 'Fenrir' | 'Zephyr';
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
