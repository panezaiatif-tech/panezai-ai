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

type VoiceStatus = 'connecting' | 'listening' | 'thinking' | 'speaking' | 'paused' | 'error' | 'closed';

const LANGUAGE_OPTIONS = [
  { code: 'auto', label: 'Auto' },
  { code: 'en-US', label: 'EN' },
  { code: 'ur-PK', label: 'UR' },
  { code: 'ps-AF', label: 'PS' },
  { code: 'ar-SA', label: 'AR' },
] as const;

// Downsample Float32 audio from hardware sample rate to 16kHz Int16 PCM base64
function downsampleTo16kPcmBase64(input: Float32Array, inputSampleRate: number): string {
  const targetRate = 16000;
  let samples: Float32Array;

  if (inputSampleRate === targetRate) {
    samples = input;
  } else {
    const ratio = inputSampleRate / targetRate;
    const newLength = Math.max(1, Math.round(input.length / ratio));
    samples = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const idx = i * ratio;
      const idx0 = Math.floor(idx);
      const idx1 = Math.min(idx0 + 1, input.length - 1);
      const frac = idx - idx0;
      samples[i] = input[idx0] * (1 - frac) + input[idx1] * frac;
    }
  }

  const pcm16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// Decode base64 headerless L16 PCM (24kHz, mono, 16-bit LE) into Float32Array
function decodePcm16Base64ToFloat32(base64: string, carryByteRef: React.MutableRefObject<number | null>): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const offset = carryByteRef.current !== null ? 1 : 0;
  const totalBytes = binary.length + offset;
  const evenBytes = totalBytes & ~1;
  const buffer = new Uint8Array(evenBytes);

  let writeIdx = 0;
  if (carryByteRef.current !== null && evenBytes > 0) {
    buffer[writeIdx++] = carryByteRef.current;
    carryByteRef.current = null;
  }

  const copyLen = evenBytes - writeIdx;
  for (let i = 0; i < copyLen; i++) {
    buffer[writeIdx + i] = binary.charCodeAt(i);
  }

  if (binary.length > copyLen) {
    carryByteRef.current = binary.charCodeAt(copyLen);
  }

  const sampleCount = evenBytes / 2;
  const out = new Float32Array(new ArrayBuffer(sampleCount * 4));
  const view = new DataView(buffer.buffer);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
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
  const [selectedLanguage, setSelectedLanguage] = useState<string>('auto');

  // Status & Audio
  const [status, setStatus] = useState<VoiceStatus>('listening');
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

  // Mirror refs to eliminate stale closures inside audio/WebSocket/SpeechRecognition callbacks
  const statusRef = useRef<VoiceStatus>('listening');
  const isOpenRef = useRef(isOpen);
  const isMutedRef = useRef(isMuted);
  const selectedVoiceIdRef = useRef<VoiceId>(selectedVoiceId);
  const speechSpeedRef = useRef<SpeechSpeed>(speechSpeed);
  const volumeRef = useRef<number>(volume);
  const selectedLanguageRef = useRef<string>(selectedLanguage);
  const conversationHistoryRef = useRef<VoiceConversationMessage[]>([]);
  const tokenRef = useRef<string | null>(token);

  statusRef.current = status;
  isOpenRef.current = isOpen;
  isMutedRef.current = isMuted;
  selectedVoiceIdRef.current = selectedVoiceId;
  speechSpeedRef.current = speechSpeed;
  volumeRef.current = volume;
  selectedLanguageRef.current = selectedLanguage;
  conversationHistoryRef.current = conversationHistory;
  tokenRef.current = token;

  // Primary engine: persistent Gemini 4 Live API WebSocket (/api/live-ws)
  const liveWsRef = useRef<WebSocket | null>(null);
  const liveConnectedRef = useRef(false);
  const liveUserTurnBufRef = useRef('');
  const liveAssistantTurnBufRef = useRef('');
  const liveTurnCompleteRef = useRef(true);
  const liveIntentionalCloseRef = useRef(false);

  // Fallback engine: Turn coordination, STT WebSocket / Web Speech, & SSE streaming
  const turnIdRef = useRef(0);
  const activeAbortRef = useRef<AbortController | null>(null);
  const lastSubmittedRef = useRef<{ text: string; at: number }>({ text: '', at: 0 });
  const endpointTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingUtteranceRef = useRef<string>('');
  const interimUtteranceRef = useRef<string>('');
  const streamDoneRef = useRef(true);
  const lastBcp47Ref = useRef<string>('en-US');

  // Audio playback refs (gapless 24kHz PCM + fallback HTMLAudio)
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputGainRef = useRef<GainNode | null>(null);
  const scheduledSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);
  const pcmCarryByteRef = useRef<number | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Mic capture, visualizer & fallback STT refs
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const sttWsRef = useRef<WebSocket | null>(null);
  const recognitionRef = useRef<any>(null);
  const usingFallbackModeRef = useRef(false);
  const usingWsSttRef = useRef(false);
  const sttRetryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentVoice: VoiceOption = PANEZAI_VOICES.find(v => v.id === selectedVoiceId) || PANEZAI_VOICES[7];

  useEffect(() => {
    if (initialVoiceId) {
      setSelectedVoiceId(initialVoiceId);
    }
  }, [initialVoiceId]);

  useEffect(() => {
    if (outputGainRef.current && outputAudioCtxRef.current) {
      outputGainRef.current.gain.setTargetAtTime(
        Math.max(0, Math.min(1, volume / 100)),
        outputAudioCtxRef.current.currentTime,
        0.02
      );
    }
    if (activeAudioRef.current) {
      activeAudioRef.current.volume = Math.max(0, Math.min(1, volume / 100));
    }
  }, [volume]);

  // Reconnect cleanly when language or speed changes while open
  useEffect(() => {
    if (!isOpen || !micStreamRef.current) return;
    if (!usingFallbackModeRef.current) {
      connectLiveApiWs(true);
    } else {
      stopFallbackSttEngines();
      resetUtteranceBuffers();
      connectLiveTranscribeWs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLanguage]);

  useEffect(() => {
    if (!isOpen) {
      cleanup();
      return;
    }

    startSession();

    return () => {
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const resetUtteranceBuffers = () => {
    pendingUtteranceRef.current = '';
    interimUtteranceRef.current = '';
    if (endpointTimerRef.current) {
      clearTimeout(endpointTimerRef.current);
      endpointTimerRef.current = null;
    }
  };

  const commitLiveTurnToHistory = () => {
    const userText = liveUserTurnBufRef.current.trim();
    const assistantText = liveAssistantTurnBufRef.current.trim();
    liveUserTurnBufRef.current = '';
    liveAssistantTurnBufRef.current = '';
    if (!userText && !assistantText) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const additions: VoiceConversationMessage[] = [];
    if (userText) {
      additions.push({ id: `msg-u-${Date.now()}-${Math.random()}`, sender: 'user', text: userText, timestamp: nowLabel });
    }
    if (assistantText) {
      additions.push({
        id: `msg-a-${Date.now()}-${Math.random()}`,
        sender: 'assistant',
        text: assistantText,
        voiceId: selectedVoiceIdRef.current,
        timestamp: nowLabel
      });
    }
    if (additions.length > 0) {
      conversationHistoryRef.current = [...conversationHistoryRef.current, ...additions];
      setConversationHistory(conversationHistoryRef.current);

      // Lightweight client-side voice command sync if spoken in Live mode
      if (userText) {
        checkAndApplyLocalVoiceCommand(userText, false);
      }
    }
  };

  const checkAndApplyLocalVoiceCommand = (text: string, announce: boolean): boolean => {
    const lower = text.toLowerCase();
    const switchIntent = /\b(switch|change|use|set|make|talk in|speak in)\b/.test(lower);
    if (switchIntent) {
      const voiceRules: Array<{ pattern: RegExp; id: VoiceId; name: string }> = [
        { pattern: /\bdeep man\b|\bdeep male\b|\bdeep voice\b/, id: 'deep_man', name: 'Deep Man' },
        { pattern: /\byoung boy\b|\bboy voice\b/, id: 'young_boy', name: 'Young Boy' },
        { pattern: /\bteenage boy\b|\bteen boy\b/, id: 'teenage_boy', name: 'Teenage Boy' },
        { pattern: /\badult man\b|\bman voice\b/, id: 'adult_man', name: 'Adult Man' },
        { pattern: /\belderly man\b|\bold man\b|\bwise man\b/, id: 'elderly_man', name: 'Elderly Man' },
        { pattern: /\byoung girl\b|\blittle girl\b/, id: 'young_girl', name: 'Young Girl' },
        { pattern: /\bteenage girl\b|\bteen girl\b/, id: 'teenage_girl', name: 'Teenage Girl' },
        { pattern: /\badult woman\b|\bwoman voice\b|\bfemale voice\b/, id: 'adult_woman', name: 'Adult Woman' },
        { pattern: /\bmature woman\b|\bteacher woman\b/, id: 'mature_woman', name: 'Mature Woman' },
      ];
      for (const rule of voiceRules) {
        if (rule.pattern.test(lower) && rule.id !== selectedVoiceIdRef.current) {
          handleVoiceSelection(rule.id, announce);
          setCommandNotification(`Voice switched to ${rule.name}`);
          setTimeout(() => setCommandNotification(null), 3500);
          return true;
        }
      }
    }
    if (/\b(speak more slowly|speak slower|talk slower|slow down)\b/.test(lower)) {
      setSpeechSpeed('slow');
      setCommandNotification('Speed set to slow');
      setTimeout(() => setCommandNotification(null), 3000);
      return true;
    }
    if (/\b(speak faster|talk faster|speed up)\b/.test(lower)) {
      setSpeechSpeed('fast');
      setCommandNotification('Speed set to fast');
      setTimeout(() => setCommandNotification(null), 3000);
      return true;
    }
    if (/\b(normal speed|speak normally)\b/.test(lower)) {
      setSpeechSpeed('normal');
      setCommandNotification('Speed set to normal');
      setTimeout(() => setCommandNotification(null), 3000);
      return true;
    }
    return false;
  };

  const ensureOutputAudioContext = () => {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!outputAudioCtxRef.current || outputAudioCtxRef.current.state === 'closed') {
      const ctx = new AudioCtx({ sampleRate: 24000 });
      const gain = ctx.createGain();
      gain.gain.value = Math.max(0, Math.min(1, volumeRef.current / 100));
      gain.connect(ctx.destination);
      outputAudioCtxRef.current = ctx;
      outputGainRef.current = gain;
      nextStartTimeRef.current = 0;
    }
    if (outputAudioCtxRef.current.state === 'suspended') {
      outputAudioCtxRef.current.resume().catch(() => {});
    }
    return outputAudioCtxRef.current;
  };

  const abortActiveTurn = () => {
    turnIdRef.current += 1;
    if (activeAbortRef.current) {
      try {
        activeAbortRef.current.abort();
      } catch {}
      activeAbortRef.current = null;
    }
    streamDoneRef.current = true;
  };

  const stopCurrentAudio = () => {
    scheduledSourcesRef.current.forEach((src) => {
      try {
        src.onended = null;
        src.stop();
        src.disconnect();
      } catch {}
    });
    scheduledSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    pcmCarryByteRef.current = null;

    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
      } catch {}
      activeAudioRef.current = null;
    }

    if (window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  };

  const interruptAndListen = () => {
    abortActiveTurn();
    stopCurrentAudio();
    resetUtteranceBuffers();
    commitLiveTurnToHistory();
    liveTurnCompleteRef.current = true;
    setLiveAssistantText('');
    setLiveUserTranscript('');
    if (isOpenRef.current) {
      setStatus('listening');
    }
  };

  const closeLiveWs = () => {
    liveIntentionalCloseRef.current = true;
    liveConnectedRef.current = false;
    if (liveWsRef.current) {
      try {
        liveWsRef.current.onclose = null;
        liveWsRef.current.onerror = null;
        liveWsRef.current.onmessage = null;
        liveWsRef.current.close();
      } catch {}
      liveWsRef.current = null;
    }
  };

  const stopFallbackSttEngines = () => {
    usingWsSttRef.current = false;
    if (sttRetryTimerRef.current) {
      clearTimeout(sttRetryTimerRef.current);
      sttRetryTimerRef.current = null;
    }
    if (sttWsRef.current) {
      try {
        sttWsRef.current.onclose = null;
        sttWsRef.current.onerror = null;
        sttWsRef.current.onmessage = null;
        sttWsRef.current.close();
      } catch {}
      sttWsRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
  };

  const cleanup = () => {
    abortActiveTurn();
    stopCurrentAudio();
    closeLiveWs();
    stopFallbackSttEngines();
    resetUtteranceBuffers();
    usingFallbackModeRef.current = false;
    liveUserTurnBufRef.current = '';
    liveAssistantTurnBufRef.current = '';

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (scriptProcessorRef.current) {
      try {
        scriptProcessorRef.current.onaudioprocess = null;
        scriptProcessorRef.current.disconnect();
      } catch {}
      scriptProcessorRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }

    if (inputAudioCtxRef.current && inputAudioCtxRef.current.state !== 'closed') {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current && outputAudioCtxRef.current.state !== 'closed') {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
      outputGainRef.current = null;
    }

    setAudioLevel(0);
    setStatus('closed');
  };

  // Start Voice Session — connects straight to Gemini 4 Live API (~300ms connect, ~500ms first audio)
  const startSession = async () => {
    setStatus('connecting');
    setErrorMessage(null);
    setLiveUserTranscript('');
    setLiveAssistantText('');
    usingFallbackModeRef.current = false;
    resetUtteranceBuffers();

    try {
      ensureOutputAudioContext();

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const inputCtx = new AudioCtx();
      inputAudioCtxRef.current = inputCtx;
      if (inputCtx.state === 'suspended') {
        await inputCtx.resume().catch(() => {});
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      if (!isOpenRef.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      micStreamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.6;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Capture 16kHz PCM stream (~45ms frames) for ultra-low-latency voice streaming
      const processor = inputCtx.createScriptProcessor(2048, 1, 1);
      scriptProcessorRef.current = processor;
      source.connect(processor);
      const silentGain = inputCtx.createGain();
      silentGain.gain.value = 0;
      processor.connect(silentGain);
      silentGain.connect(inputCtx.destination);

      processor.onaudioprocess = (e) => {
        if (!isOpenRef.current || isMutedRef.current) return;
        const st = statusRef.current;
        if (st === 'paused' || st === 'closed' || st === 'error') return;

        // Primary path: Gemini 4 Live API (full duplex with native barge-in!)
        if (liveConnectedRef.current && liveWsRef.current?.readyState === WebSocket.OPEN) {
          const base64 = downsampleTo16kPcmBase64(e.inputBuffer.getChannelData(0), inputCtx.sampleRate);
          liveWsRef.current.send(JSON.stringify({ audio: base64 }));
          return;
        }

        // Fallback path: gemini-3.5-transcribe-live WebSocket
        if (st === 'listening' && usingWsSttRef.current && sttWsRef.current?.readyState === WebSocket.OPEN) {
          const base64 = downsampleTo16kPcmBase64(e.inputBuffer.getChannelData(0), inputCtx.sampleRate);
          sttWsRef.current.send(JSON.stringify({ audio: base64 }));
        }
      };

      const pcmData = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!analyserRef.current || !isOpenRef.current) return;
        analyserRef.current.getByteFrequencyData(pcmData);
        let sum = 0;
        for (let i = 0; i < pcmData.length; i++) sum += pcmData[i];
        const avg = sum / pcmData.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      // Connect primary Gemini 4 Live WebSocket
      connectLiveApiWs(false);
    } catch (err: any) {
      console.error("Voice initialization error:", err);
      setErrorMessage(
        err?.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access to talk.'
          : 'Failed to access microphone: ' + (err?.message || 'Unknown device error.')
      );
      setStatus('error');
    }
  };

  // PRIMARY ENGINE: Persistent Gemini 4 Live API WebSocket (~500ms first response, native EN/UR/PS/AR auto-detect)
  const connectLiveApiWs = (preserveContext: boolean) => {
    closeLiveWs();
    stopFallbackSttEngines();
    liveIntentionalCloseRef.current = false;
    usingFallbackModeRef.current = false;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const params = new URLSearchParams({
      voice: selectedVoiceIdRef.current,
      lang: selectedLanguageRef.current || 'auto',
      speed: speechSpeedRef.current || 'normal'
    });
    const wsUrl = `${protocol}//${window.location.host}/api/live-ws?${params.toString()}`;

    let established = false;
    try {
      const ws = new WebSocket(wsUrl);
      liveWsRef.current = ws;

      const fallbackTimeout = setTimeout(() => {
        if (!established && liveWsRef.current === ws && isOpenRef.current) {
          console.warn("Live API connection timed out; switching to streaming SSE fallback.");
          activateFallbackPipeline();
        }
      }, 3500);

      ws.onmessage = (event) => {
        if (!isOpenRef.current || liveWsRef.current !== ws) return;
        let msg: any;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.status === 'connected') {
          established = true;
          clearTimeout(fallbackTimeout);
          liveConnectedRef.current = true;
          liveTurnCompleteRef.current = true;
          streamDoneRef.current = true;
          if (statusRef.current === 'connecting') {
            setStatus('listening');
          }
          // Preserve conversation context seamlessly across voice/language switches
          if (preserveContext && conversationHistoryRef.current.length > 0) {
            const recentSummary = conversationHistoryRef.current
              .slice(-8)
              .map(m => `${m.sender === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
              .join('\n');
            ws.send(JSON.stringify({
              text: `[Context from earlier in this call — keep this in mind quietly without repeating it]:\n${recentSummary}`
            }));
          }
          return;
        }

        if (msg.interrupted) {
          stopCurrentAudio();
          commitLiveTurnToHistory();
          liveTurnCompleteRef.current = true;
          if (statusRef.current === 'speaking' || statusRef.current === 'thinking') {
            setStatus('listening');
          }
          return;
        }

        if (msg.inputTranscript) {
          const t = String(msg.inputTranscript);
          liveUserTurnBufRef.current += t;
          setLiveUserTranscript(liveUserTurnBufRef.current.trim());
          if (statusRef.current === 'speaking' || statusRef.current === 'thinking') {
            // Do not overwrite user transcript
          }
        }

        if (msg.outputTranscript) {
          const t = String(msg.outputTranscript);
          liveTurnCompleteRef.current = false;
          liveAssistantTurnBufRef.current += t;
          setLiveAssistantText(liveAssistantTurnBufRef.current.trim());
        }

        if (msg.audio) {
          liveTurnCompleteRef.current = false;
          streamDoneRef.current = false;
          enqueuePcmChunk(msg.audio, turnIdRef.current);
        }

        if (msg.turnComplete) {
          liveTurnCompleteRef.current = true;
          streamDoneRef.current = true;
          commitLiveTurnToHistory();
          if (scheduledSourcesRef.current.size === 0 && statusRef.current === 'speaking') {
            setStatus('listening');
          }
        }

        if (msg.error) {
          console.warn("Gemini Live API notice:", msg.error);
          if (!established) {
            clearTimeout(fallbackTimeout);
            activateFallbackPipeline();
          }
        }
      };

      ws.onerror = () => {
        clearTimeout(fallbackTimeout);
        if (!established && isOpenRef.current) {
          activateFallbackPipeline();
        }
      };

      ws.onclose = () => {
        clearTimeout(fallbackTimeout);
        if (liveWsRef.current === ws) {
          liveWsRef.current = null;
        }
        liveConnectedRef.current = false;
        if (!isOpenRef.current || liveIntentionalCloseRef.current) return;
        activateFallbackPipeline();
      };
    } catch {
      activateFallbackPipeline();
    }
  };

  // FALLBACK ENGINE: gemini-3.5-transcribe-live / Browser SpeechRecognition -> /api/voice/chat/stream SSE
  const activateFallbackPipeline = () => {
    if (!isOpenRef.current || usingFallbackModeRef.current) return;
    closeLiveWs();
    usingFallbackModeRef.current = true;
    setStatus('listening');
    connectLiveTranscribeWs();
  };

  const scheduleUtteranceSubmit = (delayMs: number) => {
    if (endpointTimerRef.current) clearTimeout(endpointTimerRef.current);
    endpointTimerRef.current = setTimeout(() => {
      endpointTimerRef.current = null;
      if (!isOpenRef.current || isMutedRef.current || statusRef.current !== 'listening') return;
      const combined = (pendingUtteranceRef.current || interimUtteranceRef.current).trim();
      if (!combined || combined.length < 2) return;
      pendingUtteranceRef.current = '';
      interimUtteranceRef.current = '';
      handleUserSpeechTurn(combined);
    }, delayMs);
  };

  const connectLiveTranscribeWs = () => {
    if (!isOpenRef.current) return;
    stopFallbackSttEngines();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const langParam = encodeURIComponent(selectedLanguageRef.current || 'auto');
    const wsUrl = `${protocol}//${window.location.host}/api/live-transcribe-ws?lang=${langParam}`;

    let opened = false;
    try {
      const ws = new WebSocket(wsUrl);
      sttWsRef.current = ws;

      const connectTimeout = setTimeout(() => {
        if (!opened && sttWsRef.current === ws) {
          ws.close();
          setupBrowserSpeechRecognition();
        }
      }, 3500);

      ws.onmessage = (event) => {
        if (!isOpenRef.current) return;
        try {
          const msg = JSON.parse(event.data);
          if (msg.status === 'connected') {
            opened = true;
            clearTimeout(connectTimeout);
            usingWsSttRef.current = true;
            return;
          }
          if (msg.error) {
            if (!msg.transcript && !msg.interimTranscript) {
              clearTimeout(connectTimeout);
              ws.close();
              setupBrowserSpeechRecognition();
            }
            return;
          }
          if (isMutedRef.current || statusRef.current !== 'listening') return;
          if (msg.interimTranscript) {
            interimUtteranceRef.current = String(msg.interimTranscript).trim();
            const display = [pendingUtteranceRef.current, interimUtteranceRef.current].filter(Boolean).join(' ');
            if (display) {
              setLiveUserTranscript(display);
              if (!pendingUtteranceRef.current) scheduleUtteranceSubmit(1400);
            }
          }
          if (msg.transcript) {
            const chunk = String(msg.transcript).trim();
            if (chunk) {
              pendingUtteranceRef.current = [pendingUtteranceRef.current, chunk].filter(Boolean).join(' ').trim();
              interimUtteranceRef.current = '';
              setLiveUserTranscript(pendingUtteranceRef.current);
              scheduleUtteranceSubmit(520);
            }
          }
        } catch {}
      };

      ws.onerror = () => {
        clearTimeout(connectTimeout);
        if (isOpenRef.current && !usingWsSttRef.current) setupBrowserSpeechRecognition();
      };

      ws.onclose = () => {
        clearTimeout(connectTimeout);
        if (sttWsRef.current === ws) sttWsRef.current = null;
        usingWsSttRef.current = false;
        if (isOpenRef.current && usingFallbackModeRef.current) setupBrowserSpeechRecognition();
      };
    } catch {
      setupBrowserSpeechRecognition();
    }
  };

  const setupBrowserSpeechRecognition = () => {
    if (!isOpenRef.current || recognitionRef.current || !usingFallbackModeRef.current) return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    const lang = selectedLanguageRef.current;
    recognition.lang = lang && lang !== 'auto' ? lang : (navigator.language || 'en-US');

    recognition.onresult = (event: any) => {
      if (!isOpenRef.current || isMutedRef.current || statusRef.current !== 'listening') return;
      let interim = '';
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finalTranscript += ' ' + transcript;
        else interim += transcript;
      }
      if (interim.trim()) {
        interimUtteranceRef.current = interim.trim();
        setLiveUserTranscript([pendingUtteranceRef.current, interimUtteranceRef.current].filter(Boolean).join(' '));
      }
      if (finalTranscript.trim()) {
        pendingUtteranceRef.current = [pendingUtteranceRef.current, finalTranscript.trim()].filter(Boolean).join(' ').trim();
        interimUtteranceRef.current = '';
        setLiveUserTranscript(pendingUtteranceRef.current);
        scheduleUtteranceSubmit(450);
      }
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (isOpenRef.current && usingFallbackModeRef.current && statusRef.current !== 'paused' && statusRef.current !== 'closed' && !usingWsSttRef.current) {
        sttRetryTimerRef.current = setTimeout(() => {
          if (isOpenRef.current && usingFallbackModeRef.current && !usingWsSttRef.current) {
            setupBrowserSpeechRecognition();
          }
        }, 150);
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
    } catch {}
  };

  // Gapless 24kHz PCM AudioContext scheduler
  const enqueuePcmChunk = (base64Pcm: string, turnId: number) => {
    if (turnId !== turnIdRef.current || !isOpenRef.current) return;

    const ctx = ensureOutputAudioContext();
    const gain = outputGainRef.current;
    if (!gain) return;

    const float32 = decodePcm16Base64ToFloat32(base64Pcm, pcmCarryByteRef);
    if (float32.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    const speed = speechSpeedRef.current;
    const rate = speed === 'slow' ? 0.94 : speed === 'fast' ? 1.08 : 1.0;
    source.playbackRate.value = rate;
    source.connect(gain);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.01, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + audioBuffer.duration / rate;

    scheduledSourcesRef.current.add(source);
    if (statusRef.current !== 'speaking') {
      setStatus('speaking');
    }

    source.onended = () => {
      scheduledSourcesRef.current.delete(source);
      if (turnId !== turnIdRef.current || !isOpenRef.current) return;
      if (streamDoneRef.current && liveTurnCompleteRef.current && scheduledSourcesRef.current.size === 0) {
        nextStartTimeRef.current = 0;
        if (statusRef.current === 'speaking') {
          setStatus('listening');
        }
      }
    };

    try {
      source.start(startAt);
    } catch {
      scheduledSourcesRef.current.delete(source);
    }
  };

  // Fallback SSE Turn Handler
  const handleUserSpeechTurn = async (spokenText: string) => {
    const cleanText = spokenText.trim();
    if (!cleanText) return;

    const now = Date.now();
    if (
      lastSubmittedRef.current.text.toLowerCase() === cleanText.toLowerCase() &&
      now - lastSubmittedRef.current.at < 1800
    ) {
      return;
    }
    lastSubmittedRef.current = { text: cleanText, at: now };

    abortActiveTurn();
    stopCurrentAudio();
    const myTurnId = turnIdRef.current;

    const lower = cleanText.toLowerCase();
    if (/\b(stop speaking|be quiet|stop talking|shut up)\b/.test(lower)) {
      setStatus('listening');
      setCommandNotification("Voice command: Stopped speaking.");
      setTimeout(() => setCommandNotification(null), 2500);
      return;
    }

    if (/\b(repeat your last answer|say that again|repeat that)\b/.test(lower)) {
      const lastAssistantMsg = [...conversationHistoryRef.current].reverse().find(m => m.sender === 'assistant');
      if (lastAssistantMsg) {
        playTextViaStreamOrFallback(lastAssistantMsg.text, selectedVoiceIdRef.current, lastBcp47Ref.current);
        return;
      }
    }

    const userMsg: VoiceConversationMessage = {
      id: `msg-u-${Date.now()}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const historyForRequest = [...conversationHistoryRef.current];
    conversationHistoryRef.current = [...historyForRequest, userMsg];
    setConversationHistory(conversationHistoryRef.current);

    setLiveUserTranscript(cleanText);
    setLiveAssistantText('');
    setStatus('thinking');
    streamDoneRef.current = false;

    const controller = new AbortController();
    activeAbortRef.current = controller;
    const reqTimeout = setTimeout(() => {
      if (activeAbortRef.current === controller) controller.abort();
    }, 25000);

    let streamedText = '';
    let receivedAudio = false;
    let activeVoiceForTurn = selectedVoiceIdRef.current;
    let detectedBcp47 = lastBcp47Ref.current;

    try {
      ensureOutputAudioContext();

      const res = await fetch('/api/voice/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenRef.current || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          message: cleanText,
          voiceId: selectedVoiceIdRef.current,
          speed: speechSpeedRef.current,
          language: selectedLanguageRef.current,
          conversationHistory: historyForRequest.slice(-16),
          enableTts: true
        }),
        signal: controller.signal
      });

      if (!res.ok || !res.body) throw new Error('Failed to process voice response.');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';

      const handleSseEvent = (eventName: string, payloadRaw: string) => {
        if (myTurnId !== turnIdRef.current || !isOpenRef.current) return;
        let data: any;
        try { data = JSON.parse(payloadRaw); } catch { return; }

        if (eventName === 'meta') {
          if (data.voiceId) activeVoiceForTurn = data.voiceId;
          if (data.bcp47) { detectedBcp47 = data.bcp47; lastBcp47Ref.current = data.bcp47; }
          const cmds = Array.isArray(data.commands) ? data.commands : (data.executedCommand ? [data.executedCommand] : []);
          const notices: string[] = [];
          for (const cmd of cmds) {
            if (cmd.type === 'switch_voice' && cmd.voiceId) {
              handleVoiceSelection(cmd.voiceId, false);
              notices.push(`Voice switched to ${cmd.voiceName || cmd.voiceId}`);
            } else if (cmd.type === 'adjust_speed' && cmd.speed) {
              setSpeechSpeed(cmd.speed);
              notices.push(`Speed set to ${cmd.speed}`);
            }
          }
          if (notices.length > 0) {
            setCommandNotification(notices.join(' • '));
            setTimeout(() => setCommandNotification(null), 3500);
          }
        } else if (eventName === 'text_delta' && data.text) {
          streamedText += data.text;
          setLiveAssistantText(streamedText);
        } else if (eventName === 'audio' && data.audio) {
          receivedAudio = true;
          enqueuePcmChunk(data.audio, myTurnId);
        } else if (eventName === 'done') {
          const finalText = (data.text || streamedText || '').trim();
          if (finalText) {
            streamedText = finalText;
            setLiveAssistantText(finalText);
            conversationHistoryRef.current = [...conversationHistoryRef.current, {
              id: `msg-a-${Date.now()}`,
              sender: 'assistant',
              text: finalText,
              voiceId: data.voiceId || activeVoiceForTurn,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }];
            setConversationHistory(conversationHistoryRef.current);
          }
          streamDoneRef.current = true;
          if (!receivedAudio && !data.ttsAudioSent && finalText) {
            speakResponse(finalText, data.voiceId || activeVoiceForTurn, data.bcp47 || detectedBcp47);
          } else if (scheduledSourcesRef.current.size === 0 && statusRef.current !== 'paused') {
            setStatus('listening');
          }
        } else if (eventName === 'error') {
          throw new Error(data.error || 'Voice stream failed.');
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done || myTurnId !== turnIdRef.current) break;
        sseBuffer += decoder.decode(value, { stream: true });
        let boundaryIdx = sseBuffer.indexOf('\n\n');
        while (boundaryIdx !== -1) {
          const block = sseBuffer.slice(0, boundaryIdx);
          sseBuffer = sseBuffer.slice(boundaryIdx + 2);
          let eventName = 'message';
          const dataLines: string[] = [];
          for (const line of block.split('\n')) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (dataLines.length > 0) handleSseEvent(eventName, dataLines.join('\n'));
          boundaryIdx = sseBuffer.indexOf('\n\n');
        }
      }
      streamDoneRef.current = true;
    } catch (err: any) {
      if (err?.name === 'AbortError' || myTurnId !== turnIdRef.current) return;
      streamDoneRef.current = true;
      if (streamedText && !receivedAudio) {
        speakResponse(streamedText, activeVoiceForTurn, detectedBcp47);
      } else {
        setErrorMessage(err?.message || "Connection interrupted. Please try speaking again.");
        setTimeout(() => setErrorMessage(null), 4000);
        setStatus('listening');
      }
    } finally {
      clearTimeout(reqTimeout);
      if (activeAbortRef.current === controller) activeAbortRef.current = null;
    }
  };

  // Replay or confirm text via streaming TTS PCM (with Web Speech fallback)
  const playTextViaStreamOrFallback = async (text: string, voiceIdToUse: VoiceId, bcp47 = 'en-US') => {
    abortActiveTurn();
    stopCurrentAudio();
    const myTurnId = turnIdRef.current;
    streamDoneRef.current = false;
    setLiveAssistantText(text);
    setStatus('speaking');

    const controller = new AbortController();
    activeAbortRef.current = controller;
    let receivedAny = false;

    try {
      ensureOutputAudioContext();
      const res = await fetch('/api/voice/tts/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${tokenRef.current || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({ text, voiceId: voiceIdToUse, speed: speechSpeedRef.current, language: bcp47 }),
        signal: controller.signal
      });
      if (!res.ok || !res.body) throw new Error('TTS stream unavailable');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done || myTurnId !== turnIdRef.current) break;
        buf += decoder.decode(value, { stream: true });
        let idx = buf.indexOf('\n\n');
        while (idx !== -1) {
          const block = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          let ev = 'message';
          let payload = '';
          for (const line of block.split('\n')) {
            if (line.startsWith('event:')) ev = line.slice(6).trim();
            else if (line.startsWith('data:')) payload += line.slice(5).trim();
          }
          if (ev === 'audio' && payload) {
            try {
              const d = JSON.parse(payload);
              if (d.audio) { receivedAny = true; enqueuePcmChunk(d.audio, myTurnId); }
            } catch {}
          }
          idx = buf.indexOf('\n\n');
        }
      }
      streamDoneRef.current = true;
      if (!receivedAny && myTurnId === turnIdRef.current) {
        speakResponse(text, voiceIdToUse, bcp47);
      } else if (scheduledSourcesRef.current.size === 0 && myTurnId === turnIdRef.current) {
        setStatus('listening');
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' || myTurnId !== turnIdRef.current) return;
      streamDoneRef.current = true;
      speakResponse(text, voiceIdToUse, bcp47);
    } finally {
      if (activeAbortRef.current === controller) activeAbortRef.current = null;
    }
  };

  const speakResponse = (text: string, voiceIdToUse: VoiceId, bcp47 = 'en-US') => {
    stopCurrentAudio();
    if (!isOpenRef.current) return;
    setStatus('speaking');
    setLiveAssistantText(text);
    if (!window.speechSynthesis) { setStatus('listening'); return; }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.volume = Math.max(0, Math.min(1, volumeRef.current / 100));

    const voices = window.speechSynthesis.getVoices?.() || [];
    const langPrefix = bcp47.split('-')[0].toLowerCase();
    const matched = voices.find(v => v.lang?.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find(v => v.lang?.toLowerCase().startsWith(langPrefix));
    if (matched) utterance.voice = matched;

    const speed = speechSpeedRef.current;
    utterance.rate = speed === 'slow' ? 0.85 : speed === 'fast' ? 1.2 : 1.0;

    if (voiceIdToUse === 'young_boy') utterance.pitch = 1.3;
    else if (voiceIdToUse === 'teenage_boy') utterance.pitch = 1.08;
    else if (voiceIdToUse === 'deep_man') utterance.pitch = 0.78;
    else if (voiceIdToUse === 'elderly_man') utterance.pitch = 0.88;
    else if (voiceIdToUse === 'young_girl') utterance.pitch = 1.38;
    else if (voiceIdToUse === 'teenage_girl') utterance.pitch = 1.16;
    else if (voiceIdToUse === 'mature_woman') utterance.pitch = 0.96;

    utterance.onend = () => { if (isOpenRef.current && statusRef.current === 'speaking') setStatus('listening'); };
    utterance.onerror = () => { if (isOpenRef.current && statusRef.current === 'speaking') setStatus('listening'); };
    window.speechSynthesis.speak(utterance);
  };

  const handleVoiceSelection = (newVoiceId: VoiceId, triggerSample: boolean = true) => {
    setSelectedVoiceId(newVoiceId);
    selectedVoiceIdRef.current = newVoiceId;
    setIsVoicePickerOpen(false);
    if (onVoiceChange) onVoiceChange(newVoiceId);
    localStorage.setItem('panezai_preferred_voice', newVoiceId);

    if (tokenRef.current) {
      fetch('/api/auth/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${tokenRef.current}` },
        body: JSON.stringify({ voice: newVoiceId })
      }).catch(() => {});
    }

    // Reconnect active Live API session so the new Gemini voice takes effect immediately
    if (isOpenRef.current && !usingFallbackModeRef.current && micStreamRef.current) {
      connectLiveApiWs(true);
    }

    if (triggerSample) {
      const chosen = PANEZAI_VOICES.find(v => v.id === newVoiceId);
      playTextViaStreamOrFallback(`Voice switched to ${chosen?.name || 'new voice'}. I am ready to continue!`, newVoiceId, 'en-US');
    }
  };

  const handleCopyTranscript = () => {
    const transcriptText = conversationHistoryRef.current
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

          {/* Central Interactive AI Voice Orb */}
          <div className="relative my-4 sm:my-6 flex items-center justify-center select-none">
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
                if (status === 'speaking' || status === 'thinking') {
                  interruptAndListen();
                } else if (status === 'paused') {
                  setStatus('listening');
                }
              }}
              title={status === 'speaking' || status === 'thinking' ? "Tap to interrupt & speak" : "AI Voice Orb"}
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
              ) : status === 'connecting' ? (
                <>
                  <Radio size={40} className="text-white animate-pulse" />
                  <span className="text-[10px] font-black text-white/90 mt-1 uppercase tracking-wider">Starting</span>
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
            {(status === 'speaking' || status === 'thinking') && liveAssistantText ? (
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
                <span>Speak naturally in English, Urdu, Pashto, or Arabic — or say <em>"Switch to deep man voice"</em>.</span>
              </div>
            )}
          </div>

          {errorMessage && (
            <div className="w-full mb-3 p-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs z-10">
              {errorMessage}
            </div>
          )}

          {/* Speech Speed, Language & Quick Commands Ribbon */}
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

            <div className="flex items-center gap-1">
              <Globe size={12} className="text-purple-400" />
              <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
                {LANGUAGE_OPTIONS.map(opt => (
                  <button
                    key={opt.code}
                    onClick={() => setSelectedLanguage(opt.code)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition ${
                      selectedLanguage === opt.code
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                    title={opt.code === 'auto' ? 'Auto-detect language' : `Language: ${opt.label}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowTranscript(!showTranscript)}
              className="text-[11px] font-semibold text-slate-400 hover:text-purple-300 flex items-center gap-1 transition"
            >
              <MessageSquare size={13} />
              <span>Transcript ({conversationHistory.length})</span>
              {showTranscript ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          </div>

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
            <button
              onClick={() => {
                setIsMuted(prev => {
                  const next = !prev;
                  if (next) resetUtteranceBuffers();
                  return next;
                });
              }}
              className={`p-3.5 rounded-2xl border transition-all duration-200 flex items-center justify-center shadow-md ${
                isMuted 
                  ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30' 
                  : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
              }`}
              title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            {status === 'speaking' || status === 'thinking' ? (
              <button
                onClick={interruptAndListen}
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
                    abortActiveTurn();
                    stopCurrentAudio();
                    resetUtteranceBuffers();
                    setStatus('paused');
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

            <button
              onClick={() => {
                const lastMsg = [...conversationHistoryRef.current].reverse().find(m => m.sender === 'assistant');
                if (lastMsg) {
                  playTextViaStreamOrFallback(lastMsg.text, selectedVoiceIdRef.current, lastBcp47Ref.current);
                }
              }}
              disabled={conversationHistory.filter(m => m.sender === 'assistant').length === 0}
              className="p-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition flex items-center justify-center shadow-md"
              title="Repeat last response"
            >
              <Repeat size={18} />
            </button>

            <button
              onClick={() => setIsVoicePickerOpen(true)}
              className="p-3.5 rounded-2xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 transition flex items-center justify-center shadow-md"
              title="Change Voice (Select from 9 AI Personalities)"
            >
              <Settings2 size={18} />
            </button>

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
