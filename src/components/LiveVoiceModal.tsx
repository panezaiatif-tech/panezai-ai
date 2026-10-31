import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, PhoneOff, Sparkles, Volume2, VolumeX, Radio, 
  AlertCircle, Settings2, RefreshCw, MessageSquare, Copy, 
  Check, Play, Pause, ChevronDown, ChevronUp, Globe, Waves, 
  StopCircle, Repeat
} from 'lucide-react';
import { VoiceId, PANEZAI_VOICES, VoiceOption, SpeechSpeed, VoiceConversationMessage } from '../types/voices';
import VoiceSelectorModal from './Voice/VoiceSelectorModal';
import PanezaiLogo from './PanezaiLogo';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string | null;
  initialVoiceId?: VoiceId;
  onVoiceChange?: (newVoiceId: VoiceId) => void;
}

export default function LiveVoiceModal({ 
  isOpen, 
  onClose, 
  token,
  initialVoiceId = 'adult_woman',
  onVoiceChange
}: LiveVoiceModalProps) {
  // Voice State
  const [selectedVoiceId, setSelectedVoiceId] = useState<VoiceId>(initialVoiceId);
  const [isVoicePickerOpen, setIsVoicePickerOpen] = useState(false);
  const [speechSpeed, setSpeechSpeed] = useState<SpeechSpeed>('normal');
  const [volume, setVolume] = useState<number>(100);

  // Status & Audio
  const [status, setStatus] = useState<'connecting' | 'listening' | 'thinking' | 'speaking' | 'paused' | 'error' | 'closed'>('listening');
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  // Conversation & Transcripts
  const [conversationHistory, setConversationHistory] = useState<VoiceConversationMessage[]>([]);
  const [liveUserTranscript, setLiveUserTranscript] = useState<string>('');
  const [liveAssistantText, setLiveAssistantText] = useState<string>('');
  const [showTranscript, setShowTranscript] = useState(false);
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [commandNotification, setCommandNotification] = useState<string | null>(null);

  // Audio Playback
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);
  const isMutedRef = useRef(false);
  const isProcessingRef = useRef(false);

  // Web Audio Contexts & Analyser
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);

  isMutedRef.current = isMuted;

  // Active Voice Object
  const currentVoice: VoiceOption = PANEZAI_VOICES.find(v => v.id === selectedVoiceId) || PANEZAI_VOICES[7];

  // Sync initialVoiceId if changed externally
  useEffect(() => {
    if (initialVoiceId) {
      setSelectedVoiceId(initialVoiceId);
    }
  }, [initialVoiceId]);

  // Session lifecycle
  useEffect(() => {
    if (!isOpen) {
      cleanup();
      return;
    }

    startSession();

    return () => {
      cleanup();
    };
  }, [isOpen]);

  const cleanup = () => {
    stopCurrentAudio();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (e) {}
      recognitionRef.current = null;
    }

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    isListeningRef.current = false;
    isProcessingRef.current = false;
    setAudioLevel(0);
    setStatus('closed');
  };

  const stopCurrentAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  // Start Voice Session
  const startSession = async () => {
    setStatus('connecting');
    setErrorMessage(null);
    setLiveUserTranscript('');
    setLiveAssistantText('');

    try {
      // 1. Setup Audio Input Visualizer
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtx();
      inputAudioCtxRef.current = inputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      micStreamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Audio frequency analysis loop
      const pcmData = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getByteFrequencyData(pcmData);
        let sum = 0;
        for (let i = 0; i < pcmData.length; i++) sum += pcmData[i];
        const avg = sum / pcmData.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      // 2. Setup Speech Recognition (Browser Web Speech API + gemini-3.5-transcribe fallback)
      setupSpeechRecognition();

      setStatus('listening');

      // Initial spoken greeting if chat history is empty
      if (conversationHistory.length === 0) {
        speakResponse(`Greetings! I am PANEZAI AI with the ${currentVoice.name} voice. How can I assist you today?`, selectedVoiceId);
      }

    } catch (err: any) {
      console.error("Voice initialization error:", err);
      setErrorMessage(
        err.name === 'NotAllowedError' 
          ? 'Microphone permission denied. Please allow microphone access to talk.' 
          : 'Failed to access microphone: ' + (err.message || 'Unknown device error.')
      );
      setStatus('error');
    }
  };

  // Setup Continuous Speech Recognition
  const setupSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn("Web Speech Recognition not supported in this browser; falling back to tap-to-transcribe.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      isListeningRef.current = true;
      if (status !== 'speaking' && status !== 'thinking') {
        setStatus('listening');
      }
    };

    recognition.onresult = (event: any) => {
      if (isMutedRef.current || isProcessingRef.current) return;

      let interim = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      if (interim) {
        setLiveUserTranscript(interim);
      }

      if (finalTranscript.trim()) {
        const spokenText = finalTranscript.trim();
        setLiveUserTranscript(spokenText);
        handleUserSpeechTurn(spokenText);
      }
    };

    recognition.onerror = (e: any) => {
      if (e.error !== 'no-speech') {
        console.warn("Speech recognition error:", e.error);
      }
    };

    recognition.onend = () => {
      isListeningRef.current = false;
      // Auto-restart if modal is open and not paused
      if (isOpen && status !== 'paused' && status !== 'closed') {
        try {
          recognition.start();
        } catch (e) {}
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch (e) {}
  };

  // Handle a user speech turn
  const handleUserSpeechTurn = async (spokenText: string) => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    // Check for "stop speaking" command directly on the client for zero latency
    const lower = spokenText.toLowerCase();
    if (lower.includes('stop speaking') || lower.includes('be quiet') || lower.includes('stop talking')) {
      stopCurrentAudio();
      setStatus('listening');
      isProcessingRef.current = false;
      setCommandNotification("Voice command: Stopped speaking.");
      setTimeout(() => setCommandNotification(null), 3000);
      return;
    }

    // Check for repeat command
    if (lower.includes('repeat your last answer') || lower.includes('say that again')) {
      const lastAssistantMsg = [...conversationHistory].reverse().find(m => m.sender === 'assistant');
      if (lastAssistantMsg) {
        speakResponse(lastAssistantMsg.text, selectedVoiceId);
        isProcessingRef.current = false;
        return;
      }
    }

    // Add user message to history
    const userMsg: VoiceConversationMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: spokenText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setConversationHistory(prev => [...prev, userMsg]);

    setStatus('thinking');

    try {
      // Call backend `/api/voice/chat`
      const res = await fetch('/api/voice/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          message: spokenText,
          voiceId: selectedVoiceId,
          speed: speechSpeed,
          conversationHistory: conversationHistory.slice(-4)
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to process voice response.');
      }

      // Check if command executed on backend
      if (data.executedCommand) {
        if (data.executedCommand.type === 'switch_voice') {
          handleVoiceSelection(data.executedCommand.voiceId, false);
          setCommandNotification(`Voice switched to ${data.executedCommand.voiceName}!`);
          setTimeout(() => setCommandNotification(null), 4000);
        } else if (data.executedCommand.type === 'adjust_speed') {
          setSpeechSpeed(data.executedCommand.speed);
          setCommandNotification(`Speech speed adjusted to ${data.executedCommand.speed}.`);
          setTimeout(() => setCommandNotification(null), 4000);
        }
      }

      const replyText = data.text;
      const targetVoice = data.voiceId || selectedVoiceId;

      // Add assistant message to history
      const assistantMsg: VoiceConversationMessage = {
        id: `msg-a-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
        voiceId: targetVoice,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setConversationHistory(prev => [...prev, assistantMsg]);

      // Play audio response
      if (data.audioData) {
        playBase64Audio(data.audioData, replyText);
      } else {
        // Fallback to Web Speech synthesis
        speakResponse(replyText, targetVoice);
      }

    } catch (err: any) {
      console.error("Voice chat error:", err);
      speakResponse("I had difficulty processing that request. Please speak once more.", selectedVoiceId);
    } finally {
      isProcessingRef.current = false;
    }
  };

  // Play audio returned from TTS backend
  const playBase64Audio = (base64Audio: string, displayText: string) => {
    stopCurrentAudio();
    setStatus('speaking');
    setLiveAssistantText(displayText);

    const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
    activeAudioRef.current = audio;
    audio.volume = Math.max(0, Math.min(1, volume / 100));

    if (speechSpeed === 'slow') audio.playbackRate = 0.85;
    else if (speechSpeed === 'fast') audio.playbackRate = 1.25;
    else audio.playbackRate = 1.0;

    audio.onended = () => {
      setStatus('listening');
      activeAudioRef.current = null;
    };

    audio.onerror = () => {
      speakResponse(displayText, selectedVoiceId);
    };

    audio.play().catch(() => {
      speakResponse(displayText, selectedVoiceId);
    });
  };

  // Web Speech Fallback Synthesis
  const speakResponse = (text: string, voiceIdToUse: VoiceId) => {
    stopCurrentAudio();
    setStatus('speaking');
    setLiveAssistantText(text);

    if (!window.speechSynthesis) {
      setStatus('listening');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = Math.max(0, Math.min(1, volume / 100));

    // Map speed
    if (speechSpeed === 'slow') utterance.rate = 0.82;
    else if (speechSpeed === 'fast') utterance.rate = 1.25;
    else utterance.rate = 1.0;

    // Pitch styling according to voice personality
    if (voiceIdToUse === 'young_boy') {
      utterance.pitch = 1.35;
    } else if (voiceIdToUse === 'teenage_boy') {
      utterance.pitch = 1.1;
    } else if (voiceIdToUse === 'deep_man') {
      utterance.pitch = 0.72;
    } else if (voiceIdToUse === 'elderly_man') {
      utterance.pitch = 0.84;
    } else if (voiceIdToUse === 'young_girl') {
      utterance.pitch = 1.45;
    } else if (voiceIdToUse === 'teenage_girl') {
      utterance.pitch = 1.2;
    } else if (voiceIdToUse === 'mature_woman') {
      utterance.pitch = 0.95;
    }

    utterance.onend = () => {
      setStatus('listening');
    };
    utterance.onerror = () => {
      setStatus('listening');
    };

    window.speechSynthesis.speak(utterance);
  };

  // Voice Selection Handler (Allows changing voice anytime)
  const handleVoiceSelection = (newVoiceId: VoiceId, triggerSample: boolean = true) => {
    setSelectedVoiceId(newVoiceId);
    setIsVoicePickerOpen(false);

    // Notify parent & save to user profile
    if (onVoiceChange) {
      onVoiceChange(newVoiceId);
    }

    // Persist in localStorage
    localStorage.setItem('panezai_preferred_voice', newVoiceId);

    // Save to backend user profile if token available
    if (token) {
      fetch('/api/auth/profile/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ voice: newVoiceId })
      }).catch(() => {});
    }

    if (triggerSample) {
      const chosen = PANEZAI_VOICES.find(v => v.id === newVoiceId);
      const confirmationMsg = `Voice switched to ${chosen?.name || 'new voice'}. I am ready to continue!`;
      speakResponse(confirmationMsg, newVoiceId);
    }
  };

  // Copy full conversation transcript
  const handleCopyTranscript = () => {
    const transcriptText = conversationHistory
      .map(m => `[${m.sender === 'user' ? 'You' : 'PANEZAI AI'}]: ${m.text}`)
      .join('\n\n');
    navigator.clipboard.writeText(transcriptText);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
        <div className="relative w-full max-w-2xl bg-slate-900 border border-purple-500/30 rounded-3xl p-5 sm:p-8 shadow-2xl flex flex-col items-center text-center overflow-hidden">
          
          {/* Ambient Glow Aura */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-500 ${
            status === 'speaking' 
              ? 'bg-purple-600/25 scale-125' 
              : status === 'listening' 
                ? 'bg-indigo-600/20 scale-100' 
                : status === 'thinking'
                  ? 'bg-fuchsia-600/25 scale-110 animate-pulse'
                  : 'bg-indigo-900/10'
          }`} />

          {/* Top Bar Header */}
          <div className="w-full flex items-center justify-between mb-4 z-10">
            <div className="flex items-center gap-2">
              <PanezaiLogo size="xs" variant="badge" />
            </div>

            {/* Change Voice CTA Button (Prominent & Always Accessible) */}
            <button
              onClick={() => setIsVoicePickerOpen(true)}
              className="py-1.5 px-3 rounded-full bg-purple-950/70 hover:bg-purple-900/90 border border-purple-500/40 text-purple-200 text-xs font-bold flex items-center gap-1.5 shadow-md shadow-purple-950/40 transition hover:scale-105 active:scale-95"
              title="Change AI voice personality (9 voices available)"
            >
              <span className="text-sm">{currentVoice.avatar}</span>
              <span className="font-extrabold">{currentVoice.name}</span>
              <Settings2 size={13} className="text-purple-400 ml-0.5" />
            </button>
          </div>

          {/* Voice Command Banner Notification */}
          {commandNotification && (
            <div className="w-full mb-3 py-1.5 px-3 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-200 text-xs font-semibold flex items-center justify-center gap-2 animate-bounce z-10">
              <Sparkles size={14} className="text-purple-400" />
              <span>{commandNotification}</span>
            </div>
          )}

          {/* Central Animated AI Voice Orb */}
          <div className="relative my-4 sm:my-6 flex items-center justify-center select-none">
            {/* Concentric sound-wave pulses */}
            <div 
              className="absolute rounded-full border border-purple-500/20 transition-all duration-150 pointer-events-none"
              style={{ 
                width: `${170 + audioLevel * 1.5}px`, 
                height: `${170 + audioLevel * 1.5}px`,
                opacity: status === 'speaking' || audioLevel > 10 ? 0.8 : 0.15
              }}
            />
            <div 
              className="absolute rounded-full border border-fuchsia-500/30 transition-all duration-100 pointer-events-none"
              style={{ 
                width: `${140 + audioLevel * 1.0}px`, 
                height: `${140 + audioLevel * 1.0}px`,
                opacity: status === 'speaking' || audioLevel > 15 ? 0.9 : 0.25
              }}
            />

            {/* Main Interactive AI Orb */}
            <div 
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-300 relative group cursor-pointer ${
                status === 'speaking' 
                  ? 'bg-gradient-to-tr from-purple-600 via-fuchsia-600 to-pink-500 scale-105 shadow-purple-600/50' 
                  : status === 'thinking'
                    ? 'bg-gradient-to-tr from-indigo-700 via-purple-600 to-fuchsia-600 animate-pulse shadow-fuchsia-600/40'
                    : status === 'listening'
                      ? 'bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 shadow-indigo-600/35 hover:scale-105'
                      : status === 'paused'
                        ? 'bg-gradient-to-tr from-amber-700 to-yellow-600 shadow-amber-600/30'
                        : 'bg-slate-800 shadow-slate-950/50'
              }`}
              onClick={() => {
                if (status === 'speaking') {
                  stopCurrentAudio();
                  setStatus('listening');
                }
              }}
              title={status === 'speaking' ? "Tap to interrupt & speak" : "AI Voice Orb"}
            >
              {status === 'speaking' ? (
                <>
                  <Volume2 size={44} className="text-white animate-pulse" />
                  <span className="text-[10px] font-black text-white/90 mt-1 uppercase tracking-wider">Speaking</span>
                </>
              ) : status === 'thinking' ? (
                <>
                  <RefreshCw size={40} className="text-white animate-spin" />
                  <span className="text-[10px] font-black text-white/90 mt-1 uppercase tracking-wider">Thinking</span>
                </>
              ) : status === 'listening' ? (
                <>
                  <Mic size={44} className={`text-white transition-transform ${isMuted ? 'opacity-40' : 'animate-bounce'}`} />
                  <span className="text-[10px] font-black text-white/90 mt-1 uppercase tracking-wider">
                    {isMuted ? 'Muted' : 'Listening'}
                  </span>
                </>
              ) : status === 'paused' ? (
                <>
                  <Pause size={40} className="text-amber-200" />
                  <span className="text-[10px] font-black text-amber-100 mt-1 uppercase tracking-wider">Paused</span>
                </>
              ) : (
                <>
                  <AlertCircle size={40} className="text-rose-400" />
                  <span className="text-[10px] font-black text-rose-200 mt-1 uppercase tracking-wider">Issue</span>
                </>
              )}
            </div>
          </div>

          {/* Voice Personality Badge & Tone */}
          <div className="z-10 mb-2">
            <span className="text-[11px] font-semibold text-purple-300 px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30">
              Active Voice: <strong>{currentVoice.name}</strong> • {currentVoice.tone}
            </span>
          </div>

          {/* Live Captions Display Area */}
          <div className="w-full max-w-lg min-h-[64px] bg-slate-950/60 border border-slate-800 rounded-2xl p-3 mb-4 z-10 flex flex-col justify-center text-left">
            {status === 'speaking' && liveAssistantText ? (
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1">
                  <span>{currentVoice.name}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                </span>
                <p className="text-xs text-slate-100 font-medium leading-relaxed line-clamp-3">
                  "{liveAssistantText}"
                </p>
              </div>
            ) : liveUserTranscript ? (
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                  <span>You</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-ping" />
                </span>
                <p className="text-xs text-slate-200 italic line-clamp-2">
                  "{liveUserTranscript}"
                </p>
              </div>
            ) : (
              <div className="text-center text-xs text-slate-500 flex items-center justify-center gap-1.5 py-1">
                <Waves size={14} className="text-purple-400 animate-pulse" />
                <span>Speak naturally with questions, study topics, or commands like <em>"Switch to deep man voice"</em>.</span>
              </div>
            )}
          </div>

          {/* Error Message if any */}
          {errorMessage && (
            <div className="w-full mb-3 p-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs z-10">
              {errorMessage}
            </div>
          )}

          {/* Speech Speed & Quick Commands Ribbon */}
          <div className="w-full max-w-lg flex flex-wrap items-center justify-between gap-2 mb-4 z-10 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Speed:</span>
              <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
                {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map(speed => (
                  <button
                    key={speed}
                    onClick={() => setSpeechSpeed(speed)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold capitalize transition ${
                      speechSpeed === speed 
                        ? 'bg-purple-600 text-white' 
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {speed}
                  </button>
                ))}
              </div>
            </div>

            {/* Transcript Drawer Toggle */}
            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="text-[11px] font-semibold text-slate-400 hover:text-purple-300 flex items-center gap-1 transition"
            >
              <MessageSquare size={13} />
              <span>Transcript ({conversationHistory.length})</span>
              {showTranscript ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

          {/* Collapsible Transcript Drawer */}
          {showTranscript && (
            <div className="w-full max-w-lg max-h-48 overflow-y-auto bg-slate-950/80 border border-purple-500/20 rounded-2xl p-3 mb-4 z-10 text-left text-xs space-y-2">
              <div className="flex items-center justify-between pb-1 border-b border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Continuous Session Transcript</span>
                <button
                  onClick={handleCopyTranscript}
                  className="text-[10px] text-purple-300 hover:text-white flex items-center gap-1"
                >
                  {copiedTranscript ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
                  <span>{copiedTranscript ? 'Copied' : 'Copy All'}</span>
                </button>
              </div>

              {conversationHistory.length === 0 ? (
                <p className="text-[11px] text-slate-500 text-center py-4">No speech exchanged yet.</p>
              ) : (
                conversationHistory.map(msg => (
                  <div key={msg.id} className="space-y-0.5">
                    <span className="text-[10px] font-bold text-purple-400">
                      {msg.sender === 'user' ? 'You' : `PANEZAI AI (${PANEZAI_VOICES.find(v => v.id === msg.voiceId)?.name || 'AI'})`}:
                    </span>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{msg.text}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Primary Controls Row */}
          <div className="w-full flex items-center justify-center gap-3 sm:gap-4 z-10 pt-2 border-t border-slate-800">
            {/* Mute Microphone Toggle */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-center shadow-md ${
                isMuted 
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30' 
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            {/* Interrupt / Stop Speaking Button */}
            {status === 'speaking' ? (
              <button
                onClick={() => {
                  stopCurrentAudio();
                  setStatus('listening');
                }}
                className="px-5 py-3.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-lg shadow-amber-600/30 transition hover:scale-105 active:scale-95"
                title="Interrupt speech and start speaking"
              >
                <StopCircle size={16} /> Stop & Listen
              </button>
            ) : (
              <button
                onClick={() => {
                  if (status === 'paused') {
                    setStatus('listening');
                  } else {
                    setStatus('paused');
                    stopCurrentAudio();
                  }
                }}
                className={`px-5 py-3.5 rounded-2xl border font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 transition ${
                  status === 'paused'
                    ? 'bg-purple-600 text-white border-purple-500'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                }`}
                title={status === 'paused' ? 'Resume voice chat' : 'Pause session'}
              >
                {status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                <span>{status === 'paused' ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            {/* Replay Last Response */}
            <button
              onClick={() => {
                const lastMsg = [...conversationHistory].reverse().find(m => m.sender === 'assistant');
                if (lastMsg) {
                  speakResponse(lastMsg.text, selectedVoiceId);
                }
              }}
              disabled={conversationHistory.filter(m => m.sender === 'assistant').length === 0}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition flex items-center justify-center shadow-md"
              title="Repeat last response"
            >
              <Repeat size={18} />
            </button>

            {/* Change Voice Button */}
            <button
              onClick={() => setIsVoicePickerOpen(true)}
              className="p-3.5 rounded-2xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 transition flex items-center justify-center shadow-md"
              title="Change Voice (Select from 9 AI Personalities)"
            >
              <Settings2 size={18} />
            </button>

            {/* End Conversation Button */}
            <button
              onClick={() => {
                cleanup();
                onClose();
              }}
              className="px-5 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-1.5 shadow-lg shadow-rose-600/30 transition hover:scale-105 active:scale-95"
              title="End conversation"
            >
              <PhoneOff size={16} /> End
            </button>
          </div>

        </div>
      </div>

      {/* 9 Voice Selector Modal */}
      <VoiceSelectorModal
        isOpen={isVoicePickerOpen}
        onClose={() => setIsVoicePickerOpen(false)}
        selectedVoiceId={selectedVoiceId}
        onSelectVoice={(voiceId) => handleVoiceSelection(voiceId, true)}
        token={token}
      />
    </>
  );
}
