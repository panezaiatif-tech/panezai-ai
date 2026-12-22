import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Paperclip, Mic, Globe, Search, ArrowRight, Copy, RotateCcw, 
  ThumbsUp, ThumbsDown, Share2, Edit2, Play, Square, Brain, Code, PenTool, 
  Trash2, X, Check, FileText, ImageIcon, File, CornerDownRight, Volume2, AlertCircle,
  Download, FileDown, Printer, Heart, Star, Palette
} from 'lucide-react';
import { Conversation, Message, AIMode, FileMetadata } from '../types';
import MarkdownRenderer from './MarkdownRenderer';
import PanezaiLogo from './PanezaiLogo';
import { ANNIVERSARY_THEMES, OFFICIAL_BRANDING_2027, type AnniversaryThemeId } from '../types/anniversary';

interface AIChatProps {
  conversation: Conversation | null;
  onSendMessage: (text: string, file?: FileMetadata) => void;
  onRegenerate: (index: number) => void;
  onEditMessage: (index: number, newText: string) => void;
  onFeedback: (messageId: string, feedback: 'up' | 'down' | null) => void;
  onShare: (messageId: string, shared: boolean) => void;
  onUpdateMode: (mode: AIMode) => void;
  onUpdateWebSearch: (enabled: boolean) => void;
  onNewChat: (mode?: AIMode) => void;
  userStats: any;
  userSettings: any;
  onStatsUpdate: (stats: any) => void;
  isGenerating?: boolean;
  onStopGeneration?: () => void;
}

export default function AIChat({
  conversation,
  onSendMessage,
  onRegenerate,
  onEditMessage,
  onFeedback,
  onShare,
  onUpdateMode,
  onUpdateWebSearch,
  onNewChat,
  userStats,
  userSettings,
  onStatsUpdate,
  isGenerating = false,
  onStopGeneration
}: AIChatProps) {
  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<FileMetadata | null>(null);
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const downloadMenuRef = useRef<HTMLDivElement | null>(null);

  // Voice Assistant states
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null); // messageId being read aloud
  const [ttsLoading, setTtsLoading] = useState(false);
  
  // Image Generator Panel configurations
  const [showImagePanel, setShowImagePanel] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [imageSize, setImageSize] = useState('1K');
  const [imageStyle, setImageStyle] = useState('Photorealistic');
  const [imageAspect, setImageAspect] = useState('1:1');
  const [generatingImage, setGeneratingImage] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const synthRef = useRef<HTMLAudioElement | null>(null);

  // 2027 Anniversary Theme State
  const [activeThemeId, setActiveThemeId] = useState<AnniversaryThemeId>(() => {
    return (localStorage.getItem('panezai_2027_theme') as AnniversaryThemeId) || 'royal_purple';
  });
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [reactions, setReactions] = useState<Record<string, string>>({});
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  const currentTheme = ANNIVERSARY_THEMES[activeThemeId] || ANNIVERSARY_THEMES.royal_purple;

  const handleSelectTheme = (tId: AnniversaryThemeId) => {
    setActiveThemeId(tId);
    localStorage.setItem('panezai_2027_theme', tId);
    setShowThemeMenu(false);
    showToast(`2027 Theme: ${ANNIVERSARY_THEMES[tId].name}`);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages, conversation?.messages.length]);

  // Handle closing dropdown menus on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (downloadMenuRef.current && !downloadMenuRef.current.contains(event.target as Node)) {
        setShowDownloadMenu(false);
      }
      if (themeMenuRef.current && !themeMenuRef.current.contains(event.target as Node)) {
        setShowThemeMenu(false);
      }
    };
    if (showDownloadMenu || showThemeMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDownloadMenu, showThemeMenu]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSend = () => {
    if (!inputText.trim() && !attachedFile) return;
    onSendMessage(inputText.trim(), attachedFile || undefined);
    setInputText('');
    setAttachedFile(null);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Pre-loaded suggested actions
  const actionCards = [
    { title: 'Ask Anything', icon: <Sparkles size={16} className="text-indigo-400" />, mode: 'general' as AIMode, hint: 'Hold natural dialogues, ask hard questions' },
    { title: 'Write Material', icon: <PenTool size={16} className="text-pink-400" />, mode: 'writing' as AIMode, hint: 'Write essays, templates, or emails' },
    { title: 'Learn & Study', icon: <Brain size={16} className="text-purple-400" />, mode: 'study' as AIMode, hint: 'Step-by-step math, physics, or English quizzes' },
    { title: 'Develop Code', icon: <Code size={16} className="text-emerald-400" />, mode: 'coding' as AIMode, hint: 'Generate React, Node, or debug scripts' },
    { title: 'Create Images', icon: <ImageIcon size={16} className="text-amber-400" />, panelToggle: true, hint: 'Synthesize art with text prompts' },
    { title: 'Analyze Files', icon: <FileText size={16} className="text-sky-400" />, fileTrigger: true, hint: 'Upload and query PDF, XLSX, CSV text data' }
  ];

  const suggestedPrompts = [
    { text: 'Explain quantum physics simply.', mode: 'study' as AIMode },
    { text: 'Build me a portfolio website in Tailwind.', mode: 'coding' as AIMode },
    { text: 'Write a professional email negotiating a raise.', mode: 'writing' as AIMode },
    { text: 'Create a business proposal for an AI startup.', mode: 'creative' as AIMode },
    { text: 'Generate English study flashcards.', mode: 'study' as AIMode },
    { text: 'Debug a Python script throwing index errors.', mode: 'coding' as AIMode }
  ];

  // File Upload parsing logic
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain', 'text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/png', 'image/jpeg', 'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      showToast('Unsupported file format. Please upload PDF, DOCX, TXT, CSV, Spreadsheet or Images.');
      return;
    }

    const reader = new FileReader();

    if (file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64Str = (reader.result as string).split(',')[1];
        setAttachedFile({
          name: file.name,
          size: file.size,
          type: file.type,
          base64: base64Str
        });
        showToast(`Image "${file.name}" attached successfully.`);
      };
    } else {
      // Read text files, CSV files or fallbacks
      reader.readAsText(file);
      reader.onload = () => {
        setAttachedFile({
          name: file.name,
          size: file.size,
          type: file.type,
          content: reader.result as string
        });
        showToast(`Document "${file.name}" attached as text reference.`);
      };
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  // Voice Assistant Implementation (Record mic and send to backend)
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        
        // Transcribe voice to text on backend
        await handleVoiceTranscribe(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
      showToast('Listening... Speak now.');
    } catch (err) {
      console.error('Error accessing microphone', err);
      showToast('Could not access microphone. Verify tab permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      // Stop all audio tracks to release the microphone lock
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleVoiceTranscribe = async (blob: Blob) => {
    try {
      showToast('Analyzing speech...');
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        
        const response = await fetch('/api/voice/transcribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('panezai_token')}`
          },
          body: JSON.stringify({ base64Audio: base64Data, mimeType: 'audio/webm' })
        });

        const data = await response.json();
        if (response.ok && data.text) {
          setInputText(data.text);
          showToast(`Transcribed: "${data.text}"`);
        } else {
          throw new Error(data.error || 'Speech transcription failed.');
        }
      };
    } catch (err: any) {
      showToast(err.message || 'Transcribe service unavailable.');
    }
  };

  // Text To Speech play/stop
  const handleSpeak = async (messageId: string, textToSpeak: string) => {
    if (isSpeaking === messageId) {
      if (synthRef.current) {
        synthRef.current.pause();
      }
      setIsSpeaking(null);
      return;
    }

    // Stop currently playing
    if (synthRef.current) {
      synthRef.current.pause();
    }

    setTtsLoading(true);
    try {
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({ text: textToSpeak.slice(0, 300), voice: userSettings?.voice || 'Zephyr' })
      });

      const data = await response.json();
      if (response.ok && data.audioData) {
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
        const mime = data.mimeType || 'audio/wav';
        const audioUrl = `data:${mime};base64,${data.audioData}`;
        const audio = new Audio(audioUrl);
        synthRef.current = audio;
        setIsSpeaking(messageId);
        
        audio.play();
        audio.onended = () => {
          setIsSpeaking(null);
        };
      } else {
        throw new Error(data.error || 'TTS audio synthesis failed.');
      }
    } catch (err) {
      if (window.speechSynthesis) {
        const cleanText = textToSpeak.replace(/[*_#`]/g, '').slice(0, 300);
        const utterance = new SpeechSynthesisUtterance(cleanText);
        setIsSpeaking(messageId);
        utterance.onend = () => setIsSpeaking(null);
        utterance.onerror = () => setIsSpeaking(null);
        window.speechSynthesis.speak(utterance);
      } else {
        showToast('Voice playback unavailable on this device.');
      }
    } finally {
      setTtsLoading(false);
    }
  };

  // Generate Image from Prompt Interface
  const handleGenerateImageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePrompt.trim()) return;

    setGeneratingImage(true);
    showToast('PANEZAI AI is creating your image...');

    try {
      const response = await fetch('/api/image/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          prompt: imagePrompt.trim(),
          aspectRatio: imageAspect,
          style: imageStyle
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Generation failed');

      // Prepend generated image message directly into chat stream
      if (conversation) {
        const mockImgMsg: Message = {
          id: `img-${Date.now()}`,
          role: 'model',
          content: `🎨 Generated Image Style: **${imageStyle}** \nPrompt: *"${imagePrompt}"*`,
          timestamp: new Date().toISOString(),
          isImage: true,
          imageUrl: data.imageUrl,
          feedback: null
        };
        
        conversation.messages.push(mockImgMsg);
        onStatsUpdate({ ...userStats, imagesCreated: (userStats?.imagesCreated || 0) + 1 });
        showToast('Image generated successfully!');
        setImagePrompt('');
        setShowImagePanel(false);
      }
    } catch (err: any) {
      showToast(err.message || 'Image generation failed. Paid key constraints may apply.');
    } finally {
      setGeneratingImage(false);
    }
  };

  // Clipboard copies
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied content to clipboard.');
  };

  const handleEditSubmit = (index: number) => {
    if (editText.trim()) {
      onEditMessage(index, editText.trim());
    }
    setEditingMessageId(null);
  };

  // Generate complete Markdown text of active conversation
  const generateMarkdownContent = (): string => {
    if (!conversation || conversation.messages.length === 0) {
      return '# PANEZAI AI — Conversation\n\nNo messages in this chat.';
    }

    const exportDate = new Date().toLocaleString();
    const title = conversation.title || 'Untitled Conversation';
    const mode = conversation.mode || 'general';

    let md = `---
title: "${title.replace(/"/g, '\\"')}"
platform: "PANEZAI AI"
creator: "ATIF PANEZAI FROM KHANOZAI"
mode: "${mode}"
exported_at: "${exportDate}"
message_count: ${conversation.messages.length}
---\n\n`;

    md += `# 🌍 ${title}\n\n`;
    md += `> **Platform:** PANEZAI AI — Advanced Multimodal AI Platform  \n`;
    md += `> **Created by:** ATIF PANEZAI FROM KHANOZAI  \n`;
    md += `> **Mode:** \`${mode.toUpperCase()}\` | **Export Date:** ${exportDate}  \n\n`;
    md += `---\n\n`;

    conversation.messages.forEach((msg) => {
      const roleName = msg.role === 'user' ? '👤 User' : '🤖 PANEZAI AI';
      const timeStr = msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : '';
      
      md += `### ${roleName} ${timeStr ? `*(${timeStr})*` : ''}\n\n`;
      if (msg.imageUrl) {
        md += `![Visual Asset](${msg.imageUrl})\n\n`;
      }
      md += `${msg.content}\n\n`;
      md += `---\n\n`;
    });

    md += `\n*Archived from PANEZAI AI • Think. Create. Learn. With PANEZAI.*\n`;
    return md;
  };

  // Export as .md file
  const handleExportMarkdown = () => {
    if (!conversation || conversation.messages.length === 0) {
      showToast('Cannot export an empty conversation.');
      setShowDownloadMenu(false);
      return;
    }

    try {
      const mdContent = generateMarkdownContent();
      const blob = new Blob([mdContent], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const safeTitle = (conversation.title || 'panezai_chat').replace(/[^a-z0-9_-]/gi, '_').toLowerCase();
      const filename = `${safeTitle}_${Date.now()}.md`;

      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast(`Exported "${filename}" successfully!`);
    } catch (e) {
      console.error(e);
      showToast('Failed to export Markdown file.');
    } finally {
      setShowDownloadMenu(false);
    }
  };

  // Export as PDF / Print window
  const handleExportPDF = () => {
    if (!conversation || conversation.messages.length === 0) {
      showToast('Cannot export an empty conversation.');
      setShowDownloadMenu(false);
      return;
    }

    try {
      const title = conversation.title || 'PANEZAI AI Conversation';
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        showToast('Pop-up blocked. Please enable pop-ups to print or save PDF.');
        setShowDownloadMenu(false);
        return;
      }

      const messagesHtml = conversation.messages.map(m => {
        const isUser = m.role === 'user';
        const timeStr = m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : '';
        const escapedContent = m.content
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/\n/g, '<br/>');

        return `
          <div style="margin-bottom: 18px; padding: 14px 18px; border-radius: 12px; background: ${isUser ? '#f8fafc' : '#faf5ff'}; border: 1px solid ${isUser ? '#e2e8f0' : '#e9d5ff'};">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; font-weight: bold; color: ${isUser ? '#334155' : '#7e22ce'};">
              <span>${isUser ? '👤 User' : '🤖 PANEZAI AI'}</span>
              <span style="font-size: 11px; font-weight: normal; color: #64748b;">${timeStr}</span>
            </div>
            ${m.imageUrl ? `<div style="margin-bottom: 10px;"><img src="${m.imageUrl}" style="max-width: 100%; border-radius: 8px; max-height: 320px;" /></div>` : ''}
            <div style="font-size: 13.5px; line-height: 1.6; color: #0f172a; white-space: pre-wrap; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">${escapedContent}</div>
          </div>
        `;
      }).join('');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title} — PANEZAI AI</title>
            <style>
              @media print {
                body { padding: 0; background: #fff; }
                .no-print { display: none !important; }
              }
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                margin: 0;
                padding: 32px;
                color: #0f172a;
                background: #ffffff;
              }
              .header {
                border-bottom: 2px solid #a855f7;
                padding-bottom: 16px;
                margin-bottom: 24px;
                display: flex;
                justify-content: space-between;
                align-items: center;
              }
              .title {
                font-size: 22px;
                font-weight: 800;
                color: #581c87;
                margin: 0 0 4px 0;
              }
              .subtitle {
                font-size: 12px;
                color: #64748b;
                margin: 0;
              }
              .badge {
                background: #f3e8ff;
                color: #7e22ce;
                padding: 4px 10px;
                border-radius: 9999px;
                font-size: 11px;
                font-weight: bold;
                border: 1px solid #d8b4fe;
              }
              .footer {
                margin-top: 32px;
                padding-top: 16px;
                border-top: 1px solid #e2e8f0;
                font-size: 11px;
                color: #94a3b8;
                text-align: center;
              }
              .print-btn {
                background: linear-gradient(135deg, #7e22ce, #9333ea);
                color: white;
                border: none;
                padding: 8px 18px;
                border-radius: 8px;
                font-weight: bold;
                cursor: pointer;
                font-size: 13px;
                box-shadow: 0 4px 12px rgba(147, 51, 234, 0.25);
              }
            </style>
          </head>
          <body>
            <div class="no-print" style="margin-bottom: 20px; display: flex; justify-content: flex-end;">
              <button class="print-btn" onclick="window.print()">🖨️ Print / Save as PDF</button>
            </div>
            <div class="header">
              <div>
                <h1 class="title">🌍 PANEZAI AI — ${title}</h1>
                <p class="subtitle">Platform Created by <strong>ATIF PANEZAI FROM KHANOZAI</strong> • Mode: ${conversation.mode.toUpperCase()}</p>
              </div>
              <div class="badge">Exported: ${new Date().toLocaleDateString()}</div>
            </div>
            <div class="messages">
              ${messagesHtml}
            </div>
            <div class="footer">
              Archived from PANEZAI AI • Advanced Interactive 3D Science & Voice Intelligence • ${new Date().toLocaleString()}
            </div>
          </body>
        </html>
      `);

      printWindow.document.close();
      showToast('Print dialog prepared. Click "Save as PDF" to download.');
    } catch (e) {
      console.error(e);
      showToast('Failed to generate printable PDF view.');
    } finally {
      setShowDownloadMenu(false);
    }
  };

  // Copy full transcript to clipboard
  const handleCopyTranscript = () => {
    if (!conversation || conversation.messages.length === 0) {
      showToast('No messages to copy.');
      setShowDownloadMenu(false);
      return;
    }
    const md = generateMarkdownContent();
    copyToClipboard(md);
    setShowDownloadMenu(false);
  };

  return (
    <div className="flex-grow flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative h-full">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-2xl flex items-center gap-2 border border-purple-500/30 animate-bounce">
          <Sparkles size={14} className="text-purple-400" />
          {toastMessage}
        </div>
      )}

      {/* Top Navbar */}
      <header className="px-6 py-4 border-b border-slate-200 dark:border-slate-900 flex justify-between items-center bg-white/50 dark:bg-slate-950/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-sm font-extrabold text-slate-800 dark:text-white tracking-wide flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            {conversation ? `PANEZAI AI • ${conversation.mode.toUpperCase()}` : 'PANEZAI AI'}
          </span>
        </div>

        {/* Action icons & Download Chat */}
        <div className="flex items-center gap-2.5">
          {/* Grounded Web Search toggle */}
          {conversation && (
            <button 
              onClick={() => onUpdateWebSearch(!conversation.webSearchEnabled)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-2 ${
                conversation.webSearchEnabled 
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-black shadow shadow-purple-900/30' 
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
              title="Ground chat with Google Search using gemini-3.5-flash"
            >
              <Globe size={13} className={conversation.webSearchEnabled ? 'animate-pulse text-white' : ''} />
              <span className="hidden sm:inline">Google Search Grounding</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${conversation.webSearchEnabled ? 'bg-black/30 text-purple-200 font-bold' : 'opacity-75'}`}>
                {conversation.webSearchEnabled ? 'gemini-3.5-flash' : 'OFF'}
              </span>
            </button>
          )}

          {/* 2027 Anniversary Theme Switcher Dropdown */}
          <div className="relative" ref={themeMenuRef}>
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150 flex items-center gap-1.5 bg-gradient-to-r from-purple-950/80 via-slate-900 to-amber-950/80 border border-[#FFD700]/50 text-amber-300 shadow-md shadow-purple-950/40 hover:brightness-110"
              title="Switch 2027 Anniversary Theme"
            >
              <Palette size={13} className="text-[#FFD700]" />
              <span className="hidden md:inline font-mono text-[11px]">{currentTheme.name}</span>
              <span className="text-[9px] px-1 py-0.2 rounded bg-[#FFD700] text-slate-950 font-black">2027</span>
            </button>

            {showThemeMenu && (
              <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl bg-[#0e0920] border border-[#FFD700]/60 shadow-2xl shadow-black z-50 p-2 space-y-1 animate-in fade-in duration-150 text-left">
                <div className="px-3 py-2 border-b border-slate-800 text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center justify-between">
                  <span>✨ 2027 Anniversary Themes</span>
                  <span className="text-[9px] text-slate-400 font-mono">8 Themes</span>
                </div>
                <div className="max-h-64 overflow-y-auto space-y-1 pt-1 scrollbar-none">
                  {(Object.keys(ANNIVERSARY_THEMES) as AnniversaryThemeId[]).map((tId) => {
                    const th = ANNIVERSARY_THEMES[tId];
                    const isSelected = activeThemeId === tId;
                    return (
                      <button
                        key={tId}
                        onClick={() => handleSelectTheme(tId)}
                        className={`w-full p-2 rounded-xl text-left transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-purple-950/80 border border-[#FFD700]/60 text-white font-bold'
                            : 'hover:bg-slate-900 text-slate-300 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-3.5 h-3.5 rounded-full shrink-0 bg-gradient-to-tr ${th.previewGradient} shadow-sm`} />
                          <div className="min-w-0">
                            <div className="text-xs truncate font-medium">{th.name}</div>
                            <div className="text-[9px] text-slate-400 truncate">{th.subtitle}</div>
                          </div>
                        </div>
                        {isSelected && <Check size={14} className="text-amber-400 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Download Chat Button & Dropdown */}
          <div className="relative" ref={downloadMenuRef}>
            <button
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="px-3 py-1.5 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/40 text-purple-300 dark:text-purple-200 text-xs font-bold transition-all duration-150 flex items-center gap-1.5 shadow-sm"
              title="Download conversation history as Markdown or PDF"
            >
              <Download size={13} className="text-purple-400" />
              <span>Download Chat</span>
            </button>

            {showDownloadMenu && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-purple-500/30 shadow-2xl p-2 z-50 text-left backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Export Chat History</span>
                  <span className="text-purple-500 font-semibold">{conversation?.messages.length || 0} msgs</span>
                </div>
                
                <div className="py-1 space-y-1">
                  <button
                    onClick={handleExportMarkdown}
                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-white hover:bg-purple-600 flex items-center gap-3 transition group"
                  >
                    <FileDown size={15} className="text-purple-500 group-hover:text-white shrink-0" />
                    <div className="text-left">
                      <div className="font-bold">Export as Markdown (.md)</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-purple-100">Formatted headings, roles & code</div>
                    </div>
                  </button>

                  <button
                    onClick={handleExportPDF}
                    className="w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-white hover:bg-purple-600 flex items-center gap-3 transition group"
                  >
                    <Printer size={15} className="text-fuchsia-500 group-hover:text-white shrink-0" />
                    <div className="text-left">
                      <div className="font-bold">Print / Save as PDF</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-purple-100">Clean styled printable document</div>
                    </div>
                  </button>

                  <button
                    onClick={handleCopyTranscript}
                    className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-white hover:bg-purple-600 flex items-center gap-3 transition group"
                  >
                    <Copy size={15} className="text-indigo-500 group-hover:text-white shrink-0" />
                    <div className="text-left">
                      <div className="font-bold">Copy Full Transcript</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 group-hover:text-purple-100">Copy to clipboard buffer</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={() => onNewChat('general')}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/40 text-xs font-bold hover:bg-purple-600/30 transition duration-150"
          >
            New Conversation
          </button>
        </div>
      </header>

      {/* Main Panel Content Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        
        {/* State A: EMPTY CHAT / WELCOME VIEW */}
        {(!conversation || conversation.messages.length === 0) ? (
          <div className="max-w-3xl mx-auto py-10 md:py-14 space-y-10">
            
            {/* Branding Intro with Professional Logo & Official Image Graphic */}
            <div className="text-center space-y-5">
              
              <div className="flex justify-center">
                <PanezaiLogo size="lg" />
              </div>

              {/* Official Hero Image Card */}
              <div className="relative group max-w-sm mx-auto rounded-3xl overflow-hidden border border-purple-500/30 bg-slate-900/60 shadow-2xl shadow-purple-900/40 p-2">
                <div className="relative w-full h-48 rounded-2xl overflow-hidden border border-white/10 shadow-lg">
                  <img
                    src="/panezai-hero.png"
                    alt="PANEZAI AI - Next-Generation AI Assistant created by Atif Panezai"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-extrabold text-purple-300 border border-purple-500/40">
                    Official Visual
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 text-left">
                    <div className="text-xs font-black text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      PANEZAI AI NEXT-GEN ASSISTANT
                    </div>
                    <div className="text-[10px] text-purple-200 font-semibold">
                      Created by ATIF PANEZAI FROM KHANOZAI
                    </div>
                  </div>
                </div>
              </div>

              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                What can I help you with today?
              </h1>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">
                "Think. Create. Learn. With PANEZAI."
              </p>
              <div className="text-[10px] sm:text-xs text-slate-400 dark:text-slate-500 font-medium tracking-wide">
                Engineered with excellence by <span className="text-indigo-600 dark:text-indigo-400 font-bold">ATIF PANEZAI FROM KHANOZAI</span>
              </div>
            </div>

            {/* AI Capabilities Quick Access Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {actionCards.map((card, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (card.panelToggle) {
                      setShowImagePanel(true);
                    } else if (card.fileTrigger) {
                      triggerFileUpload();
                    } else if (card.mode) {
                      onNewChat(card.mode);
                    }
                  }}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 hover:dark:border-indigo-500/30 text-left hover:shadow-xl dark:hover:bg-slate-900/50 transition-all duration-200"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-950 flex items-center justify-center mb-3">
                    {card.icon}
                  </div>
                  <h3 className="text-xs font-bold text-slate-950 dark:text-white">{card.title}</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{card.hint}</p>
                </button>
              ))}
            </div>

            {/* Suggested Prompt chips */}
            <div className="space-y-4">
              <h3 className="text-[11px] font-extrabold tracking-widest text-slate-400 uppercase">Suggested Prompts</h3>
              <div className="flex flex-wrap gap-2.5">
                {suggestedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!conversation) {
                        onNewChat(p.mode);
                        // Trigger sending in a moment
                        setTimeout(() => onSendMessage(p.text), 300);
                      } else {
                        onUpdateMode(p.mode);
                        onSendMessage(p.text);
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-300 font-semibold hover:border-indigo-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition duration-150"
                  >
                    {p.text}
                  </button>
                ))}
              </div>
            </div>

          </div>
        ) : (
          
          /* State B: CONVERSATION SCROLL BUBBLES */
          <div className="max-w-3xl mx-auto space-y-6">
            {conversation.messages.map((msg, idx) => (
              <div 
                key={msg.id}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                
                {/* Model Avatar with Professional Logo */}
                {msg.role === 'model' && (
                  <div className="shrink-0 pt-0.5">
                    <PanezaiLogo size="xs" variant="icon" />
                  </div>
                )}

                <div className="max-w-[85%] space-y-2">
                  
                  {/* Speech transcript indicator / Edit text inputs */}
                  {editingMessageId === msg.id ? (
                    <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-indigo-500 space-y-3">
                      <textarea 
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full bg-transparent text-xs text-slate-800 dark:text-slate-200 focus:outline-none min-h-[60px]"
                      />
                      <div className="flex justify-end gap-2 text-[10px]">
                        <button onClick={() => setEditingMessageId(null)} className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold">Cancel</button>
                        <button onClick={() => handleEditSubmit(idx)} className="px-2.5 py-1 rounded bg-indigo-600 text-white font-semibold">Save</button>
                      </div>
                    </div>
                  ) : (
                    
                    /* Main Message Bubble content */
                    <div className={`
                      p-4 rounded-2xl text-xs leading-relaxed transition-all duration-150
                      ${msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/10' 
                        : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-slate-200/60 dark:border-slate-800 rounded-tl-none shadow-sm'}
                    `}>
                      
                      {/* Attached File layout inside chat bubble */}
                      {msg.file && (
                        <div className="mb-2.5 p-2 rounded-xl bg-slate-950/5 dark:bg-slate-950/40 border border-black/5 dark:border-white/5 flex items-center gap-2 max-w-sm">
                          <File size={16} className="text-slate-400" />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-bold truncate text-slate-700 dark:text-slate-300">{msg.file.name}</p>
                            <p className="text-[8px] text-slate-500 font-semibold">{Math.round(msg.file.size / 1024)} KB • Attached Reference</p>
                          </div>
                        </div>
                      )}

                      {/* Display image results */}
                      {msg.isImage && msg.imageUrl ? (
                        <div className="space-y-3">
                          <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                            <img 
                              src={msg.imageUrl} 
                              alt="Generated by PANEZAI AI" 
                              className="w-full h-auto max-h-[350px] object-contain mx-auto"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="text-[10px] flex gap-2">
                            <button 
                              onClick={() => copyToClipboard(msg.imageUrl || '')}
                              className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 font-semibold transition"
                            >
                              Copy Image URL
                            </button>
                            <a 
                              href={msg.imageUrl} 
                              download={`panezai-art-${Date.now()}.png`}
                              className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition text-center"
                            >
                              Download Art
                            </a>
                          </div>
                        </div>
                      ) : (
                        
                        /* Standard Text Response rendering in markdown-styled format */
                        <div className="select-text markdown-body">
                          <MarkdownRenderer content={msg.content} />
                        </div>
                      )}

                      {/* Web Search Sources references box */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                            <Globe size={11} className="text-indigo-400" /> Sources & References
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {msg.sources.map((s, sIdx) => (
                              <a 
                                key={sIdx}
                                href={s.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-900 hover:border-indigo-500/30 transition flex items-start gap-1.5 min-w-0"
                              >
                                <CornerDownRight size={12} className="text-indigo-400 mt-0.5 shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">{s.title}</p>
                                  <p className="text-[8px] text-slate-500 truncate mt-0.5">{s.url}</p>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bubble Actions Toolbar */}
                  {!msg.isGenerating && (
                    <div className={`flex items-center gap-3 text-slate-400 dark:text-slate-500 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <button 
                        onClick={() => copyToClipboard(msg.content)}
                        className="hover:text-slate-600 dark:hover:text-slate-300 p-0.5" 
                        title="Copy text"
                      >
                        <Copy size={11} />
                      </button>

                      {msg.role === 'user' ? (
                        <button 
                          onClick={() => { setEditingMessageId(msg.id); setEditText(msg.content); }}
                          className="hover:text-indigo-600 dark:hover:text-indigo-400 p-0.5" 
                          title="Edit message"
                        >
                          <Edit2 size={11} />
                        </button>
                      ) : (
                        <>
                          <button 
                            onClick={() => onRegenerate(idx)}
                            className="hover:text-slate-600 dark:hover:text-slate-300 p-0.5" 
                            title="Regenerate reply"
                          >
                            <RotateCcw size={11} />
                          </button>
                          <button 
                            onClick={() => handleSpeak(msg.id, msg.content)}
                            className={`p-0.5 transition-colors ${isSpeaking === msg.id ? 'text-indigo-600 dark:text-indigo-400 animate-pulse' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}
                            title="Listen to response"
                            disabled={ttsLoading}
                          >
                            <Volume2 size={11} />
                          </button>
                          <button 
                            onClick={() => onFeedback(msg.id, msg.feedback === 'up' ? null : 'up')}
                            className={`p-0.5 ${msg.feedback === 'up' ? 'text-emerald-500' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}
                            title="Thumbs up"
                          >
                            <ThumbsUp size={11} />
                          </button>
                          <button 
                            onClick={() => onFeedback(msg.id, msg.feedback === 'down' ? null : 'down')}
                            className={`p-0.5 ${msg.feedback === 'down' ? 'text-rose-500' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}
                            title="Thumbs down"
                          >
                            <ThumbsDown size={11} />
                          </button>
                          <button 
                            onClick={() => { onShare(msg.id, !msg.shared); showToast(msg.shared ? 'Link sharing removed.' : 'Response public link generated!'); }}
                            className={`p-0.5 ${msg.shared ? 'text-indigo-500' : 'hover:text-slate-600 dark:hover:text-slate-300'}`}
                            title="Share link"
                          >
                            <Share2 size={11} />
                          </button>
                        </>
                      )}
                      
                      <span className="text-[9px] text-slate-400 select-none">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}

                </div>
              </div>
            ))}

            {/* Subtle "Thinking" Animation panel */}
            {conversation.messages[conversation.messages.length - 1]?.role === 'user' && (
              <div className="flex gap-4 items-start animate-fade-in">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 flex items-center justify-center text-white font-extrabold text-[10px] tracking-tighter shrink-0 shadow-lg">
                  PA
                </div>
                <div className="space-y-2 max-w-[85%]">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs rounded-tl-none flex items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 animate-pulse font-medium">PANEZAI AI is thinking</span>
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce" />
                      </div>
                    </div>
                    {onStopGeneration && (
                      <button 
                        onClick={onStopGeneration}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-rose-500 dark:text-slate-400 text-[10px] font-bold flex items-center gap-1 transition-colors duration-150 border border-slate-200/50 dark:border-slate-800"
                        title="Stop AI generation"
                      >
                        <Square size={9} className="fill-current" /> Stop
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Floating Interactive Settings/Image Generator Popup Panel */}
      {showImagePanel && (
        <div className="absolute inset-x-4 bottom-24 md:bottom-28 max-w-lg mx-auto z-40 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ImageIcon size={14} className="text-indigo-400" /> AI Image Synthesizer Studio
            </h3>
            <button onClick={() => setShowImagePanel(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X size={14} /></button>
          </div>

          <form onSubmit={handleGenerateImageSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Image Prompt</label>
              <textarea 
                placeholder="Create a futuristic city at night..."
                value={imagePrompt}
                onChange={e => setImagePrompt(e.target.value)}
                className="w-full h-16 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-600"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Ratio</label>
                <select 
                  value={imageAspect} 
                  onChange={e => setImageAspect(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-[10px] text-slate-800 dark:text-slate-300 focus:outline-none"
                >
                  <option value="1:1">1:1 Square</option>
                  <option value="16:9">16:9 Widescreen</option>
                  <option value="4:3">4:3 Standard</option>
                  <option value="9:16">9:16 Portrait</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Style</label>
                <select 
                  value={imageStyle} 
                  onChange={e => setImageStyle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-[10px] text-slate-800 dark:text-slate-300 focus:outline-none"
                >
                  <option value="Photorealistic">Photorealistic</option>
                  <option value="Cinematic">Cinematic</option>
                  <option value="3D render">3D Render</option>
                  <option value="Anime">Anime Art</option>
                  <option value="Digital art">Digital Illustration</option>
                  <option value="Concept art">Concept Art</option>
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Quality</label>
                <select 
                  value={imageSize} 
                  onChange={e => setImageSize(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2 text-[10px] text-slate-800 dark:text-slate-300 focus:outline-none"
                >
                  <option value="512px">Low-Res</option>
                  <option value="1K">Standard 1K</option>
                  <option value="2K">High-Res 2K</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={generatingImage}
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl transition shadow shadow-indigo-600/30"
            >
              {generatingImage ? 'Generating High-Fidelity Art...' : 'Synthesize Image'}
            </button>
          </form>
        </div>
      )}

      {/* Floating Record Voice Indicator Popup Overlay */}
      {isRecording && (
        <div className="absolute inset-x-4 bottom-24 max-w-xs mx-auto z-40 p-4 rounded-2xl bg-rose-900 text-white border border-rose-800 shadow-2xl flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3">
            <Mic className="text-white animate-bounce" size={16} />
            <div>
              <p className="text-xs font-bold">Capturing Audio</p>
              <p className="text-[9px] text-rose-200">Voice Assistant is active</p>
            </div>
          </div>
          <button onClick={stopRecording} className="px-3 py-1 bg-white hover:bg-slate-100 text-rose-950 font-bold text-[10px] rounded-lg transition">
            Finish
          </button>
        </div>
      )}

      {/* Hidden File Selector input */}
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.docx,.txt,.csv,.xlsx,.png,.jpg,.jpeg,.webp"
      />

      {/* Premium Bottom Composer Layout */}
      {conversation && (
        <footer className="p-4 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-t border-slate-200 dark:border-slate-900">
          <div className="max-w-3xl mx-auto space-y-3">
            
            {/* Mode & Attached Files visual status row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              
              {/* Intelligent Mode selector */}
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Mode:</span>
                {['general', 'study', 'coding', 'writing', 'creative'].map((m) => (
                  <button
                    key={m}
                    onClick={() => onUpdateMode(m as AIMode)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold tracking-wide uppercase transition-colors duration-150 ${
                      conversation.mode === m 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {/* AI Image prompt shortcut button */}
              <button
                onClick={() => setShowImagePanel(!showImagePanel)}
                className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 text-[10px] font-bold flex items-center gap-1.5 hover:bg-amber-100/60 dark:hover:bg-amber-950/50 transition-colors"
              >
                <ImageIcon size={11} /> Create Image
              </button>
            </div>

            {/* Attached file status display */}
            {attachedFile && (
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={14} className="text-indigo-400" />
                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate">{attachedFile.name}</span>
                  <span className="text-[9px] text-slate-400 shrink-0">({Math.round(attachedFile.size / 1024)} KB)</span>
                </div>
                <button onClick={() => setAttachedFile(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5"><X size={12} /></button>
              </div>
            )}

            {/* Main Input Box wrapper */}
            <div className="relative flex items-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 hover:border-purple-500/40 focus-within:border-purple-500 focus-within:ring-1 focus-within:ring-purple-500/40 transition-all duration-200 shadow-sm">
              
              {/* Attachment trigger */}
              <button 
                onClick={triggerFileUpload}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Attach files (PDF, DOCX, TXT, CSV, Spreadsheets, Images)"
              >
                <Paperclip size={16} />
              </button>

              {/* Input text content */}
              <textarea 
                rows={1}
                placeholder={`Message PANEZAI AI (${conversation.mode} mode)...`}
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={handleKeyPress}
                className="flex-grow bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none px-3.5 resize-none self-center max-h-[120px]"
              />

              {/* Voice and Submit Buttons */}
              <div className="flex items-center gap-1.5">
                <button 
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`p-1.5 transition rounded-lg ${isRecording ? 'text-rose-500 bg-rose-500/10' : 'text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                  title={isRecording ? 'Stop voice capturing' : 'Voice assistant interaction'}
                >
                  <Mic size={16} />
                </button>

                <button 
                  onClick={handleSend}
                  disabled={!inputText.trim() && !attachedFile}
                  className="p-2 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl transition flex items-center justify-center shadow-md shadow-purple-900/40 disabled:opacity-50 disabled:shadow-none"
                >
                  <Send size={14} className="stroke-[2.5]" />
                </button>
              </div>
            </div>
          </div>
        </footer>
      )}

    </div>
  );
}
