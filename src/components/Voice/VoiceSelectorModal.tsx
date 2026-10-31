import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Check, Play, Pause, Volume2, Sparkles, Filter, Info, Shield, 
  RefreshCw, CheckCircle2, ChevronRight, User, Award
} from 'lucide-react';
import { VoiceId, PANEZAI_VOICES, VoiceOption } from '../../types/voices';

interface VoiceSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedVoiceId: VoiceId;
  onSelectVoice: (voiceId: VoiceId) => void;
  token?: string | null;
}

export default function VoiceSelectorModal({
  isOpen,
  onClose,
  selectedVoiceId,
  onSelectVoice,
  token
}: VoiceSelectorModalProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'male' | 'female'>('all');
  const [playingVoiceId, setPlayingVoiceId] = useState<VoiceId | null>(null);
  const [loadingVoiceId, setLoadingVoiceId] = useState<VoiceId | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setPlayingVoiceId(null);
    setLoadingVoiceId(null);
  };

  const handlePlayPreview = async (voice: VoiceOption, e: React.MouseEvent) => {
    e.stopPropagation();

    // If already playing this voice, stop it
    if (playingVoiceId === voice.id) {
      stopAudio();
      return;
    }

    stopAudio();
    setLoadingVoiceId(voice.id);
    setPreviewError(null);

    try {
      // 1. Try server TTS preview
      const res = await fetch('/api/voice/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceId: voice.id })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.audioData) {
          const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
          audioRef.current = audio;
          audio.onended = () => {
            setPlayingVoiceId(null);
            audioRef.current = null;
          };
          audio.onerror = () => {
            fallbackWebSpeech(voice);
          };
          await audio.play();
          setPlayingVoiceId(voice.id);
          setLoadingVoiceId(null);
          return;
        }
      }
      
      // Fallback to Web Speech API
      fallbackWebSpeech(voice);

    } catch (err) {
      console.warn("Server voice preview fallback:", err);
      fallbackWebSpeech(voice);
    }
  };

  const fallbackWebSpeech = (voice: VoiceOption) => {
    setLoadingVoiceId(null);
    if (!window.speechSynthesis) {
      setPreviewError("Audio preview not supported on this browser.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(voice.samplePrompt);
    synthRef.current = utterance;

    // Pitch & Rate tuning according to persona
    if (voice.id === 'young_boy') {
      utterance.pitch = 1.35;
      utterance.rate = 1.1;
    } else if (voice.id === 'teenage_boy') {
      utterance.pitch = 1.1;
      utterance.rate = 1.05;
    } else if (voice.id === 'deep_man') {
      utterance.pitch = 0.75;
      utterance.rate = 0.95;
    } else if (voice.id === 'elderly_man') {
      utterance.pitch = 0.85;
      utterance.rate = 0.88;
    } else if (voice.id === 'young_girl') {
      utterance.pitch = 1.45;
      utterance.rate = 1.1;
    } else if (voice.id === 'teenage_girl') {
      utterance.pitch = 1.2;
      utterance.rate = 1.05;
    } else if (voice.id === 'mature_woman') {
      utterance.pitch = 0.95;
      utterance.rate = 0.92;
    }

    utterance.onend = () => {
      setPlayingVoiceId(null);
    };
    utterance.onerror = () => {
      setPlayingVoiceId(null);
    };

    setPlayingVoiceId(voice.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleSelect = (voiceId: VoiceId) => {
    stopAudio();
    onSelectVoice(voiceId);
  };

  const filteredVoices = PANEZAI_VOICES.filter(v => {
    if (activeFilter === 'male') return v.category === 'male';
    if (activeFilter === 'female') return v.category === 'female';
    return true;
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl max-h-[92vh] bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100 relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="p-5 sm:p-6 border-b border-white/5 bg-slate-950/60 backdrop-blur-md flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-purple-600/30">
              <Volume2 className="text-white" size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                  Choose AI Assistant Voice
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  9 Personalities
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Every user has complete freedom to change and preview voices anytime with natural emotions.
              </p>
            </div>
          </div>

          <button
            onClick={() => { stopAudio(); onClose(); }}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            title="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Filters and Active Selection Summary */}
        <div className="px-5 py-3 border-b border-white/5 bg-slate-950/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition ${
                activeFilter === 'all' 
                  ? 'bg-purple-600 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              All (9)
            </button>
            <button
              onClick={() => setActiveFilter('male')}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition ${
                activeFilter === 'male' 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Male (5)
            </button>
            <button
              onClick={() => setActiveFilter('female')}
              className={`px-3 py-1 rounded-lg font-bold text-xs transition ${
                activeFilter === 'female' 
                  ? 'bg-fuchsia-600 text-white shadow-sm' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Female (4)
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-300">
            <span className="text-slate-400">Current voice:</span>
            <span className="font-bold text-purple-300 px-2 py-0.5 rounded-lg bg-purple-950/60 border border-purple-500/30 flex items-center gap-1">
              <span>{PANEZAI_VOICES.find(v => v.id === selectedVoiceId)?.avatar}</span>
              <span>{PANEZAI_VOICES.find(v => v.id === selectedVoiceId)?.name}</span>
            </span>
          </div>
        </div>

        {/* Error Notification if any */}
        {previewError && (
          <div className="px-5 py-2 bg-rose-950/60 border-b border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
            <span>{previewError}</span>
            <button onClick={() => setPreviewError(null)} className="text-rose-400 hover:text-white">✕</button>
          </div>
        )}

        {/* 9 Voice Cards Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVoices.map((voice) => {
            const isSelected = voice.id === selectedVoiceId;
            const isPlaying = playingVoiceId === voice.id;
            const isLoading = loadingVoiceId === voice.id;

            return (
              <div
                key={voice.id}
                onClick={() => handleSelect(voice.id)}
                className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative flex flex-col justify-between group ${
                  isSelected 
                    ? 'bg-gradient-to-b from-purple-900/40 to-slate-900 border-purple-500 shadow-xl shadow-purple-950/50 ring-2 ring-purple-500/40' 
                    : 'bg-slate-900/60 border-slate-800 hover:border-purple-500/40 hover:bg-slate-800/60'
                }`}
              >
                {/* Active badge */}
                {isSelected && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Check size={10} /> Selected
                  </span>
                )}

                <div>
                  {/* Top Avatar & Name */}
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-md border ${
                      isSelected
                        ? 'bg-purple-600/30 border-purple-400 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-300'
                    }`}>
                      {voice.avatar}
                    </div>

                    <div>
                      <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
                        <span>{voice.name}</span>
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-purple-300 font-semibold px-1.5 py-0.2 rounded bg-purple-950/60 border border-purple-500/30">
                          {voice.gender}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {voice.ageGroup}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-2 font-medium">
                    {voice.description}
                  </p>

                  {/* Personality & Tone */}
                  <div className="mb-3">
                    <span className="inline-block text-[10px] font-semibold text-slate-400 bg-slate-950/60 px-2 py-1 rounded-lg border border-white/5">
                      Tone: <strong className="text-purple-300">{voice.tone}</strong>
                    </span>
                  </div>
                </div>

                {/* Card Action Controls: Audition Preview & Select */}
                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2 mt-auto">
                  {/* Play Preview Button */}
                  <button
                    type="button"
                    onClick={(e) => handlePlayPreview(voice, e)}
                    disabled={isLoading}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      isPlaying
                        ? 'bg-purple-600 text-white animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-purple-200 border border-purple-500/30'
                    }`}
                    title="Audition / Preview this voice"
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw size={12} className="animate-spin text-purple-300" />
                        <span className="text-[11px]">Loading...</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Pause size={12} />
                        <span className="text-[11px]">Stop</span>
                      </>
                    ) : (
                      <>
                        <Play size={12} />
                        <span className="text-[11px]">Preview</span>
                      </>
                    )}
                  </button>

                  {/* Select Voice Button */}
                  <button
                    type="button"
                    onClick={() => handleSelect(voice.id)}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                      isSelected
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                        : 'bg-slate-800/80 hover:bg-purple-600/30 text-slate-300 hover:text-white border border-slate-700'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check size={12} />
                        <span>Active</span>
                      </>
                    ) : (
                      <span>Select</span>
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* Modal Bottom Footer */}
        <div className="p-4 sm:p-5 border-t border-white/5 bg-slate-950/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <Info size={14} className="text-purple-400 shrink-0" />
            <span>Voice settings save automatically to your profile for continuous chats.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { stopAudio(); onClose(); }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold transition shadow-lg shadow-purple-600/25"
            >
              Done
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
