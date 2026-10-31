import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, 
  X, Sparkles, Layers, Info, CheckCircle2, ChevronRight, ChevronLeft,
  FastForward, BookOpen, ExternalLink, HelpCircle, Eye, EyeOff
} from 'lucide-react';
import ThreeEducationalCanvas, { 
  EducationalModelType, EDUCATIONAL_MODELS, EducationalModelConfig 
} from './ThreeEducationalCanvas';
import { VoiceId } from '../types/voices';

export interface EducationalAnimationOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  initialModelType?: EducationalModelType;
  subject?: string;
  topic?: string;
  questionText?: string;
  explanationText?: string;
  structuredAnswer?: any;
  selectedVoiceId?: VoiceId;
  token?: string | null;
  onAskFollowUp?: (prompt: string) => void;
}

export default function EducationalAnimationModal({
  isOpen,
  onClose,
  initialModelType = 'heart',
  subject = 'Biology',
  topic = 'Human Heart',
  questionText,
  explanationText,
  structuredAnswer,
  selectedVoiceId = 'adult_woman',
  token,
  onAskFollowUp
}: EducationalAnimationOverlayProps) {
  const [activeModel, setActiveModel] = useState<EducationalModelType>(initialModelType);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<'video' | 'explanation' | 'diagram' | 'quiz'>('video');
  const [aiScenePlan, setAiScenePlan] = useState<any>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);

  // Audio voiceover
  const [isNarrating, setIsNarrating] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null);

  // Sync initialModelType
  useEffect(() => {
    if (initialModelType) {
      setActiveModel(initialModelType);
    }
  }, [initialModelType]);

  const currentConfig: EducationalModelConfig = EDUCATIONAL_MODELS[activeModel] || EDUCATIONAL_MODELS.heart;
  const stages = currentConfig.stages || [];
  const currentStage = stages[currentStageIdx] || stages[0];

  // Fetch or synthesize detailed animation scene plan if available
  useEffect(() => {
    if (!isOpen) {
      stopVoiceover();
      return;
    }

    let isMounted = true;
    async function fetchPlan() {
      setIsLoadingPlan(true);
      try {
        const authToken = token || localStorage.getItem('panezai_token');
        const res = await fetch('/api/study/animation-plan', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
          },
          body: JSON.stringify({
            question: questionText || topic,
            subject,
            topic,
            modelType: activeModel,
            voiceId: selectedVoiceId
          })
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.plan) {
            setAiScenePlan(data.plan);
          }
        }
      } catch (e) {
        console.warn('Animation plan request failed, using standard model stages:', e);
      } finally {
        if (isMounted) setIsLoadingPlan(false);
      }
    }

    fetchPlan();

    return () => {
      isMounted = false;
      stopVoiceover();
    };
  }, [isOpen, activeModel, topic, subject]);

  const stopVoiceover = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsNarrating(false);
  };

  const handlePlayVoiceover = async (textToNarrate: string) => {
    if (isNarrating) {
      stopVoiceover();
      return;
    }

    setIsNarrating(true);
    const cleanText = textToNarrate.replace(/[*#_`]/g, '').slice(0, 450);

    try {
      const authToken = token || localStorage.getItem('panezai_token');
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
        },
        body: JSON.stringify({
          text: cleanText,
          voiceId: selectedVoiceId,
          speed: playbackSpeed === 1 ? 'normal' : playbackSpeed < 1 ? 'slow' : 'fast'
        })
      });

      const data = await res.json();
      if (res.ok && data.audioData) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
        audio.onended = () => setIsNarrating(false);
        audio.onerror = () => fallbackSpeak(cleanText);
        audioRef.current = audio;
        audio.play().catch(() => fallbackSpeak(cleanText));
      } else {
        fallbackSpeak(cleanText);
      }
    } catch {
      fallbackSpeak(cleanText);
    }
  };

  const fallbackSpeak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = playbackSpeed;
      u.onend = () => setIsNarrating(false);
      u.onerror = () => setIsNarrating(false);
      window.speechSynthesis.speak(u);
    } else {
      setIsNarrating(false);
    }
  };

  const toggleFullscreen = () => {
    if (!modalContainerRef.current) return;
    if (!document.fullscreenElement) {
      modalContainerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-200">
      <div 
        ref={modalContainerRef}
        className={`relative w-full max-w-7xl h-[94vh] flex flex-col rounded-3xl bg-slate-950 border border-purple-500/40 shadow-2xl overflow-hidden transition-all duration-300 ${
          isFullscreen ? 'h-full max-w-full rounded-none border-none' : ''
        }`}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900/90 border-b border-purple-500/20 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 shadow-md">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-purple-900/60 text-[10px] font-bold text-purple-300 border border-purple-500/30 uppercase tracking-wider">
                  3D Educational Video Player
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {subject} • {topic}
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-black text-white truncate max-w-md sm:max-w-xl">
                {currentConfig.title}
              </h2>
            </div>
          </div>

          {/* Quick Model Selector Pills & Header Buttons */}
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">Switch 3D Scene:</span>
              {(['heart', 'brain', 'cell', 'dna', 'atom', 'molecule', 'projectile', 'waves'] as EducationalModelType[]).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setActiveModel(key);
                    setCurrentStageIdx(0);
                    stopVoiceover();
                  }}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition capitalize ${
                    activeModel === key
                      ? 'bg-purple-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-900'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition"
              title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              onClick={() => {
                stopVoiceover();
                onClose();
              }}
              className="p-2 rounded-xl bg-slate-900 hover:bg-rose-600/80 text-slate-300 hover:text-white border border-slate-800 transition"
              title="Close Player"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Player Layout: Split View (Interactive 3D Video on Left, Educational Text & Breakdown on Right) */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 bg-slate-950">
          
          {/* LEFT 7 COLS: 3D Animated Video Stage & Player Overlay */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col border-b lg:border-b-0 lg:border-r border-slate-800/80 relative bg-slate-950">
            
            {/* Visual Canvas Area */}
            <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-slate-950 via-[#070714] to-slate-950">
              <ThreeEducationalCanvas
                modelType={activeModel}
                selectedVoiceId={selectedVoiceId}
                token={token}
                onSelectModel={(m) => {
                  setActiveModel(m);
                  setCurrentStageIdx(0);
                }}
                className="w-full h-full"
              />

              {/* Subtitles Overlay Bar (Cinema Style) */}
              {showSubtitles && (
                <div className="absolute bottom-16 inset-x-4 pointer-events-none flex justify-center">
                  <div className="max-w-2xl px-5 py-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-purple-500/40 text-center shadow-2xl">
                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 block mb-0.5">
                      {currentStage.title}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-100 font-medium leading-relaxed drop-shadow">
                      {currentStage.narrationText}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Custom Video Player Control Bar */}
            <div className="p-3 bg-slate-900/95 border-t border-purple-500/20 backdrop-blur-md flex flex-col gap-2 shrink-0">
              
              {/* Progress Timeline / Chapter Bar */}
              <div className="flex items-center gap-1.5 w-full">
                {stages.map((stg, sIdx) => (
                  <button
                    key={stg.stageNumber}
                    onClick={() => {
                      setCurrentStageIdx(sIdx);
                      stopVoiceover();
                    }}
                    className={`flex-1 h-2 rounded-full transition relative group ${
                      sIdx === currentStageIdx 
                        ? 'bg-gradient-to-r from-purple-500 to-indigo-500 shadow-md shadow-purple-500/50' 
                        : sIdx < currentStageIdx 
                        ? 'bg-purple-800' 
                        : 'bg-slate-800 hover:bg-slate-700'
                    }`}
                  >
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow border border-slate-700 whitespace-nowrap z-20">
                      Stage {stg.stageNumber}: {stg.title.split(':')[1] || stg.title}
                    </span>
                  </button>
                ))}
              </div>

              {/* Bottom Video Controls Row */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {/* Prev / Next Stage */}
                  <button
                    onClick={() => {
                      if (currentStageIdx > 0) {
                        setCurrentStageIdx(prev => prev - 1);
                        stopVoiceover();
                      }
                    }}
                    disabled={currentStageIdx === 0}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500 text-slate-300 hover:text-white disabled:opacity-40 transition"
                    title="Previous Stage"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Play / Pause Voiceover */}
                  <button
                    onClick={() => handlePlayVoiceover(currentStage.narrationText)}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition border ${
                      isNarrating
                        ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-600/40 animate-pulse'
                        : 'bg-slate-950 border-slate-800 hover:border-purple-500 text-slate-200'
                    }`}
                  >
                    {isNarrating ? <Pause size={14} /> : <Play size={14} />}
                    <span>{isNarrating ? 'Pause Voice' : 'Play Narration'}</span>
                  </button>

                  <button
                    onClick={() => {
                      if (currentStageIdx < stages.length - 1) {
                        setCurrentStageIdx(prev => prev + 1);
                        stopVoiceover();
                      }
                    }}
                    disabled={currentStageIdx === stages.length - 1}
                    className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-purple-500 text-slate-300 hover:text-white disabled:opacity-40 transition"
                    title="Next Stage"
                  >
                    <ChevronRight size={16} />
                  </button>

                  {/* Stage Label */}
                  <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-300 font-semibold px-2">
                    <span className="text-purple-400 font-mono font-bold">Stage {currentStageIdx + 1}/{stages.length}:</span>
                    <span className="truncate max-w-[180px] text-white">{currentStage.title.split(':')[1] || currentStage.title}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Subtitles Toggle */}
                  <button
                    onClick={() => setShowSubtitles(!showSubtitles)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold border transition ${
                      showSubtitles 
                        ? 'bg-purple-900/50 border-purple-500/50 text-purple-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                    title="Toggle Subtitles"
                  >
                    CC
                  </button>

                  {/* Speed Controls */}
                  <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[10px]">
                    {[0.75, 1, 1.5].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => setPlaybackSpeed(spd)}
                        className={`px-1.5 py-0.5 rounded font-bold transition ${
                          playbackSpeed === spd ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  {/* Voice Personality Badge */}
                  <div className="hidden md:flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[10px] text-purple-300 font-medium">
                    <Volume2 size={12} className="text-purple-400" />
                    <span className="capitalize">{selectedVoiceId.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 5 COLS: Educational Text, Step-by-Step Breakdown, Definitions & Q&A */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col bg-slate-900/60 overflow-hidden">
            
            {/* Header Tabs on Right Panel */}
            <div className="flex items-center border-b border-purple-500/20 bg-slate-950/80 p-2 gap-1 shrink-0">
              <button
                onClick={() => setActiveTab('video')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition text-center ${
                  activeTab === 'video' 
                    ? 'bg-purple-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Simulation Steps
              </button>

              <button
                onClick={() => setActiveTab('explanation')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition text-center ${
                  activeTab === 'explanation' 
                    ? 'bg-purple-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Detailed Notes
              </button>

              <button
                onClick={() => setActiveTab('diagram')}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition text-center ${
                  activeTab === 'diagram' 
                    ? 'bg-purple-600 text-white shadow-md' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Key Parts ({currentConfig.parts.length})
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              
              {/* TAB A: Simulation Step-by-step breakdown */}
              {activeTab === 'video' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-purple-400">
                      Current Stage Visual Action
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      {currentStage.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {currentStage.actionDescription}
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Synchronized Spoken Script
                      </span>
                      <button
                        onClick={() => handlePlayVoiceover(currentStage.narrationText)}
                        className="text-[11px] font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1"
                      >
                        <Volume2 size={13} />
                        <span>Speak</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed font-sans italic">
                      "{currentStage.narrationText}"
                    </p>
                  </div>

                  {/* All Stages List */}
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                      All Simulation Stages:
                    </span>
                    {stages.map((st, idx) => (
                      <button
                        key={st.stageNumber}
                        onClick={() => {
                          setCurrentStageIdx(idx);
                          stopVoiceover();
                        }}
                        className={`w-full text-left p-3 rounded-xl border text-xs transition flex items-start justify-between gap-2 ${
                          idx === currentStageIdx 
                            ? 'bg-purple-900/40 border-purple-500/60 text-white font-bold' 
                            : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                        }`}
                      >
                        <div>
                          <span className="text-purple-400 font-mono mr-1.5">0{idx + 1}.</span>
                          <span>{st.title.split(':')[1] || st.title}</span>
                        </div>
                        {idx === currentStageIdx && (
                          <CheckCircle2 size={14} className="text-purple-400 shrink-0 mt-0.5" />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* AI Generated Custom Plan if exists */}
                  {aiScenePlan && aiScenePlan.scenes && (
                    <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-500/30 space-y-2 text-xs">
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-300 flex items-center gap-1">
                        <Sparkles size={12} />
                        Custom AI Learning Plan
                      </span>
                      <p className="text-slate-200">{aiScenePlan.overview}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB B: Detailed Educational Notes & Explanation */}
              {activeTab === 'explanation' && (
                <div className="space-y-4">
                  {questionText && (
                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Student Question</span>
                      <p className="text-xs text-white font-semibold">{questionText}</p>
                    </div>
                  )}

                  {explanationText ? (
                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-slate-200 leading-relaxed whitespace-pre-line space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 block mb-1">
                        Comprehensive Scientific Explanation
                      </span>
                      {explanationText}
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 text-xs text-slate-200 leading-relaxed space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-400 block mb-1">
                        About {currentConfig.title}
                      </span>
                      <p>{currentConfig.shortDescription}</p>
                      <p className="text-slate-400 pt-2">
                        This interactive 3D model allows you to visualize microscopic biochemical structures and anatomical mechanisms in complete spatial detail. Rotate the camera, inspect labeled landmarks, and step through chronological phases.
                      </p>
                    </div>
                  )}

                  {/* Structured Key Definitions if available */}
                  {structuredAnswer?.keyDefinitions && structuredAnswer.keyDefinitions.length > 0 && (
                    <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/30 space-y-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                        <BookOpen size={12} />
                        Key Definitions & Formulas
                      </span>
                      <ul className="list-disc pl-4 space-y-1 text-xs text-purple-200">
                        {structuredAnswer.keyDefinitions.map((d: string, i: number) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {structuredAnswer?.summary && (
                    <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-200">
                      <span className="font-bold text-emerald-300 block mb-0.5">Summary:</span>
                      {structuredAnswer.summary}
                    </div>
                  )}
                </div>
              )}

              {/* TAB C: Anatomical / Scientific Key Parts List */}
              {activeTab === 'diagram' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                      Component Landmarks & Structures
                    </span>
                    <span className="text-xs font-mono text-purple-400">{currentConfig.parts.length} parts</span>
                  </div>

                  <div className="space-y-2">
                    {currentConfig.parts.map((part) => (
                      <div 
                        key={part.id} 
                        className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-purple-500/50 transition space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span 
                              className="w-3 h-3 rounded-full shrink-0 shadow-sm"
                              style={{ backgroundColor: part.color }} 
                            />
                            <h4 className="text-xs font-extrabold text-white">
                              {part.name}
                            </h4>
                          </div>
                          <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                            Part
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {part.scientificRole}
                        </p>

                        <div className="pt-1 border-t border-white/5 text-[10px] text-purple-300 font-mono">
                          ⚡ {part.formulaOrFact}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Follow-up Prompt Bar */}
            <div className="p-3 bg-slate-950 border-t border-purple-500/20 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-slate-400 truncate">
                  Need more clarity?
                </span>
                {onAskFollowUp && (
                  <button
                    onClick={() => {
                      onAskFollowUp(`Explain in more detail how ${currentConfig.title} works in this 3D model stage: ${currentStage.title}`);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow"
                  >
                    <span>Ask AI Tutor</span>
                    <ChevronRight size={13} />
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
