import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, PhoneOff, Sparkles, Volume2, Radio, AlertCircle } from 'lucide-react';

interface LiveVoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  token: string | null;
}

export default function LiveVoiceModal({ isOpen, onClose, token }: LiveVoiceModalProps) {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'listening' | 'speaking' | 'error' | 'closed'>('connecting');
  const [isMuted, setIsMuted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const isMutedRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);

  isMutedRef.current = isMuted;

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
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }

    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }

    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }

    setStatus('closed');
    setAudioLevel(0);
  };

  const startSession = async () => {
    setStatus('connecting');
    setErrorMessage(null);

    try {
      // 1. Establish WebSocket to /api/live-ws
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      // 2. Setup Web Audio Contexts
      // Input: 16kHz for mic capture (Gemini Live expects audio/pcm;rate=16000)
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      inputAudioCtxRef.current = inputCtx;

      // Output: 24kHz for Gemini Live audio playback
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      // 3. Request Mic Stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true
        } 
      });
      micStreamRef.current = stream;

      const source = inputCtx.createMediaStreamSource(stream);
      const analyser = inputCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      // Animation loop for audio level visualizer
      const pcmData = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        analyser.getByteFrequencyData(pcmData);
        let sum = 0;
        for (let i = 0; i < pcmData.length; i++) {
          sum += pcmData[i];
        }
        const avg = sum / pcmData.length;
        setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();

      // ScriptProcessor for Float32 -> 16-bit PCM conversion
      const processor = inputCtx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;
      source.connect(processor);
      processor.connect(inputCtx.destination);

      processor.onaudioprocess = (e) => {
        if (isMutedRef.current) return;
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

        const float32 = e.inputBuffer.getChannelData(0);
        const base64Audio = pcmFloat32ToBase64(float32);

        wsRef.current.send(JSON.stringify({ audio: base64Audio }));
      };

      // 4. WebSocket Message Handlers
      ws.onopen = () => {
        setStatus('connected');
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.status === 'connected') {
            setStatus('listening');
          }

          if (data.interrupted) {
            // Stop scheduled audio and catch up
            if (outputAudioCtxRef.current) {
              nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
            }
            setStatus('listening');
          }

          if (data.audio && outputAudioCtxRef.current) {
            setStatus('speaking');
            playPCMChunk(outputAudioCtxRef.current, data.audio, nextStartTimeRef);
            // Reset to listening after audio plays out
            setTimeout(() => {
              setStatus(prev => prev === 'speaking' ? 'listening' : prev);
            }, 800);
          }

          if (data.error) {
            setErrorMessage(data.error);
            setStatus('error');
          }
        } catch (err) {
          console.error("Live WS parse error:", err);
        }
      };

      ws.onerror = (e) => {
        console.error("Live WS Error:", e);
        setErrorMessage("Connection to live server failed. Ensure network connectivity.");
        setStatus('error');
      };

      ws.onclose = () => {
        setStatus('closed');
      };

    } catch (err: any) {
      console.error("Mic or Live init error:", err);
      setErrorMessage(err.message || "Failed to initialize microphone or connection.");
      setStatus('error');
    }
  };

  const pcmFloat32ToBase64 = (float32Array: Float32Array): string => {
    const int16Array = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      int16Array[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    const bytes = new Uint8Array(int16Array.buffer);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const playPCMChunk = (
    audioCtx: AudioContext, 
    base64: string, 
    nextStartTime: React.MutableRefObject<number>
  ) => {
    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const int16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(int16.length);
      for (let i = 0; i < int16.length; i++) {
        float32[i] = int16[i] / 32768.0;
      }

      const buffer = audioCtx.createBuffer(1, float32.length, 24000);
      buffer.copyToChannel(float32, 0);

      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);

      const currentTime = audioCtx.currentTime;
      if (nextStartTime.current < currentTime) {
        nextStartTime.current = currentTime;
      }
      source.start(nextStartTime.current);
      nextStartTime.current += buffer.duration;
    } catch (e) {
      console.error("Playback error:", e);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col items-center text-center overflow-hidden">
        
        {/* Glow backdrop behind visualizer */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="w-full flex items-center justify-between mb-8 z-10">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-300 tracking-wider uppercase">
              PANEZAI Live Voice
            </span>
          </div>
          <div className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-[11px] font-mono text-indigo-300 flex items-center gap-1.5">
            <Radio size={12} className="text-indigo-400 animate-pulse" />
            gemini-3.8-live
          </div>
        </div>

        {/* Central Glowing Orb & Audio Visualizer */}
        <div className="relative my-6 flex items-center justify-center">
          {/* Animated concentric rings */}
          <div 
            className="absolute rounded-full border border-indigo-500/20 transition-all duration-100"
            style={{ 
              width: `${140 + audioLevel * 1.2}px`, 
              height: `${140 + audioLevel * 1.2}px`,
              opacity: status === 'speaking' || audioLevel > 15 ? 0.8 : 0.2
            }}
          />
          <div 
            className="absolute rounded-full border border-purple-500/30 transition-all duration-150"
            style={{ 
              width: `${120 + audioLevel * 0.8}px`, 
              height: `${120 + audioLevel * 0.8}px`,
              opacity: status === 'speaking' || audioLevel > 20 ? 0.9 : 0.3
            }}
          />

          {/* Main Voice Orb */}
          <div 
            className={`w-28 h-28 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
              status === 'speaking' 
                ? 'bg-gradient-to-tr from-purple-600 via-indigo-500 to-pink-500 scale-110 shadow-indigo-500/50' 
                : status === 'listening'
                ? 'bg-gradient-to-tr from-indigo-600 to-cyan-500 shadow-indigo-500/30'
                : 'bg-slate-800 shadow-slate-950/50'
            }`}
          >
            {status === 'speaking' ? (
              <Volume2 size={40} className="text-white animate-pulse" />
            ) : status === 'listening' ? (
              <Mic size={40} className={`text-white transition-transform ${isMuted ? 'opacity-40' : 'animate-bounce'}`} />
            ) : status === 'connecting' ? (
              <Sparkles size={36} className="text-indigo-300 animate-spin" />
            ) : (
              <MicOff size={36} className="text-slate-400" />
            )}
          </div>
        </div>

        {/* Status Text & State indicator */}
        <div className="my-4 space-y-1 z-10">
          <h3 className="text-base font-bold text-white">
            {status === 'connecting' && 'Connecting to Gemini 3.8 Live API...'}
            {status === 'listening' && (isMuted ? 'Microphone Muted' : 'Listening to your voice...')}
            {status === 'speaking' && 'PANEZAI AI is answering...'}
            {status === 'error' && 'Connection Issue'}
            {status === 'closed' && 'Voice Session Ended'}
          </h3>
          <p className="text-xs text-slate-400">
            {status === 'listening' && !isMuted && 'Speak naturally. Real-time audio streaming active.'}
            {status === 'speaking' && 'Listening while speaking. Interrupt anytime by speaking.'}
            {status === 'connecting' && 'Establishing low-latency WebSocket connection...'}
            {status === 'error' && (errorMessage || 'Please check your microphone permission.')}
          </p>
        </div>

        {/* Creator Attribution Tag */}
        <div className="text-[10px] text-slate-500 font-medium tracking-wide uppercase mt-1 mb-6">
          Created with precision by <span className="text-indigo-400 font-bold">ATIF PANEZAI FROM KHANOZAI</span>
        </div>

        {/* Controls Row */}
        <div className="w-full flex items-center justify-center gap-4 z-10 pt-2 border-t border-slate-800/80">
          {/* Mute Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-3.5 rounded-full border transition-all duration-200 flex items-center justify-center ${
              isMuted 
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300 hover:bg-rose-500/30' 
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
            title={isMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>

          {/* End Call Button */}
          <button
            onClick={() => {
              cleanup();
              onClose();
            }}
            className="px-6 py-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <PhoneOff size={16} /> End Call
          </button>
        </div>

      </div>
    </div>
  );
}
