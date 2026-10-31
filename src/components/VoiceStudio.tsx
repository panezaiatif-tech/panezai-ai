import React, { useState, useRef, useEffect } from 'react';
import { 
  Volume2, Play, Pause, Check, Mic, Sparkles, Filter, 
  Settings2, RefreshCw, Send, Globe, Gauge, User, ShieldCheck, ChevronRight
} from 'lucide-react';
import { VoiceId, PANEZAI_VOICES, VoiceOption, SpeechSpeed } from '../types/voices';
import CreatorBadge from './CreatorBadge';

interface VoiceStudioProps {
  currentVoiceId: VoiceId;
  onSelectVoice: (id: VoiceId) => void;
  onOpenLiveVoice: () => void;
  token?: string | null;
}

export default function VoiceStudio({
  currentVoiceId,
  onSelectVoice,
  onOpenLiveVoice,
  token
}: VoiceStudioProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | 'male' | 'female'>('all');
  const [playingVoiceId, setPlayingVoiceId] = useState<VoiceId | null>(null);
  const [loadingVoiceId, setLoadingVoiceId] = useState<VoiceId | null>(null);
  const [speechSpeed, setSpeechSpeed] = useState<SpeechSpeed>('normal');
  const [testPhrase, setTestPhrase] = useState('');
  const [isSpeakingTest, setIsSpeakingTest] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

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
    setIsSpeakingTest(false);
  };

  const handlePlayPreview = async (voice: VoiceOption) => {
    if (playingVoiceId === voice.id) {
      stopAudio();
      return;
    }

    stopAudio();
    setLoadingVoiceId(voice.id);

    try {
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
          audio.onerror = () => fallbackWebSpeech(voice.samplePrompt, voice.id);
          await audio.play();
          setPlayingVoiceId(voice.id);
          setLoadingVoiceId(null);
          return;
        }
      }
      fallbackWebSpeech(voice.samplePrompt, voice.id);
    } catch (err) {
      fallbackWebSpeech(voice.samplePrompt, voice.id);
    }
  };

  const fallbackWebSpeech = (text: string, voiceId: VoiceId) => {
    setLoadingVoiceId(null);
    if (!window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    if (voiceId === 'young_boy') utterance.pitch = 1.35;
    else if (voiceId === 'teenage_boy') utterance.pitch = 1.1;
    else if (voiceId === 'deep_man') utterance.pitch = 0.72;
    else if (voiceId === 'elderly_man') utterance.pitch = 0.85;
    else if (voiceId === 'young_girl') utterance.pitch = 1.45;
    else if (voiceId === 'teenage_girl') utterance.pitch = 1.2;
    else if (voiceId === 'mature_woman') utterance.pitch = 0.95;

    if (speechSpeed === 'slow') utterance.rate = 0.82;
    else if (speechSpeed === 'fast') utterance.rate = 1.25;

    utterance.onend = () => {
      setPlayingVoiceId(null);
      setIsSpeakingTest(false);
    };
    utterance.onerror = () => {
      setPlayingVoiceId(null);
      setIsSpeakingTest(false);
    };

    setPlayingVoiceId(voiceId);
    window.speechSynthesis.speak(utterance);
  };

  const handleTestCustomSpeech = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = testPhrase.trim() || PANEZAI_VOICES.find(v => v.id === currentVoiceId)?.samplePrompt || "Hello from PANEZAI AI!";
    stopAudio();
    setIsSpeakingTest(true);

    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          text,
          voiceId: currentVoiceId,
          speed: speechSpeed
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.audioData) {
          const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
          audioRef.current = audio;
          audio.onended = () => setIsSpeakingTest(false);
          await audio.play();
          return;
        }
      }
      fallbackWebSpeech(text, currentVoiceId);
    } catch (err) {
      fallbackWebSpeech(text, currentVoiceId);
    }
  };

  const filteredVoices = PANEZAI_VOICES.filter(v => {
    if (activeFilter === 'male') return v.category === 'male';
    if (activeFilter === 'female') return v.category === 'female';
    return true;
  });

  const activeVoiceObj = PANEZAI_VOICES.find(v => v.id === currentVoiceId) || PANEZAI_VOICES[7];

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Studio Header */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold">
            <Volume2 size={14} className="text-purple-400" />
            <span>Page 5 • Global Voice Personalities</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PANEZAI AI Multi-Voice Studio
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Every user has complete freedom to select from 9 distinct AI voices with natural emotional inflections. Changes apply instantly to Live Voice and read-aloud responses across all pages.
          </p>
        </div>

        <button
          onClick={onOpenLiveVoice}
          className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-xl shadow-purple-600/30 transition hover:scale-105 active:scale-95 shrink-0"
        >
          <Mic size={16} />
          <span>Launch Live Voice Chat</span>
        </button>
      </div>

      {/* Interactive Speech Simulator Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/80 border border-purple-500/30 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl p-2 rounded-2xl bg-purple-950 border border-purple-500/40 shadow-inner">
              {activeVoiceObj.avatar}
            </span>
            <div>
              <span className="text-xs text-purple-400 font-bold uppercase tracking-wider">Active Assistant Voice:</span>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <span>{activeVoiceObj.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-900/70 border border-purple-500/40 text-purple-300 font-bold">
                  {activeVoiceObj.tone}
                </span>
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 uppercase px-2">Speed:</span>
              {(['slow', 'normal', 'fast'] as SpeechSpeed[]).map((spd) => (
                <button
                  key={spd}
                  onClick={() => setSpeechSpeed(spd)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition ${
                    speechSpeed === spd 
                      ? 'bg-purple-600 text-white' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {spd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live speech test form */}
        <form onSubmit={handleTestCustomSpeech} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={testPhrase}
            onChange={(e) => setTestPhrase(e.target.value)}
            placeholder={`Type any sentence to hear ${activeVoiceObj.name} speak... (e.g., "Welcome to PANEZAI AI")`}
            className="flex-1 w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
          />
          <button
            type="submit"
            disabled={isSpeakingTest}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold tracking-wider uppercase flex items-center justify-center gap-2 transition shadow-lg shadow-purple-600/25 shrink-0"
          >
            {isSpeakingTest ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                <span>Speaking...</span>
              </>
            ) : (
              <>
                <Volume2 size={14} />
                <span>Test Voice</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* 9 Voice Cards Section */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-purple-400" />
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
              Select From All 9 AI Personalities
            </h2>
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeFilter === 'all' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              All (9)
            </button>
            <button
              onClick={() => setActiveFilter('male')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeFilter === 'male' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Male (5)
            </button>
            <button
              onClick={() => setActiveFilter('female')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeFilter === 'female' ? 'bg-fuchsia-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Female (4)
            </button>
          </div>
        </div>

        {/* 9 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVoices.map((voice) => {
            const isSelected = voice.id === currentVoiceId;
            const isPlaying = playingVoiceId === voice.id;
            const isLoading = loadingVoiceId === voice.id;

            return (
              <div
                key={voice.id}
                onClick={() => onSelectVoice(voice.id)}
                className={`p-5 rounded-2xl border transition-all duration-300 cursor-pointer relative flex flex-col justify-between group ${
                  isSelected
                    ? 'bg-gradient-to-b from-purple-900/50 to-slate-900 border-purple-500 shadow-xl shadow-purple-950/60 ring-2 ring-purple-500/40'
                    : 'bg-slate-900/70 border-slate-800 hover:border-purple-500/40 hover:bg-slate-850'
                }`}
              >
                {isSelected && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[9px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Check size={10} /> Selected
                  </span>
                )}

                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-md border ${
                      isSelected ? 'bg-purple-600/30 border-purple-400 text-white' : 'bg-slate-800 border-slate-700'
                    }`}>
                      {voice.avatar}
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                        <span>{voice.name}</span>
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-purple-300 font-semibold px-2 py-0.2 rounded-full bg-purple-950/70 border border-purple-500/30">
                          {voice.gender}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {voice.ageGroup}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-medium mb-3">
                    {voice.description}
                  </p>

                  <div className="mb-4">
                    <span className="inline-block text-[10px] font-semibold text-slate-400 bg-slate-950/60 px-2.5 py-1 rounded-lg border border-white/5">
                      Tone: <strong className="text-purple-300">{voice.tone}</strong>
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2 mt-auto">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayPreview(voice);
                    }}
                    disabled={isLoading}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      isPlaying
                        ? 'bg-purple-600 text-white animate-pulse'
                        : 'bg-slate-800 hover:bg-slate-700 text-purple-200 border border-purple-500/30'
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw size={12} className="animate-spin text-purple-300" />
                        <span>Loading...</span>
                      </>
                    ) : isPlaying ? (
                      <>
                        <Pause size={12} />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Play size={12} />
                        <span>Audition Sample</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectVoice(voice.id)}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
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
      </div>

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
