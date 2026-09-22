import React, { useState, useRef } from 'react';
import { Music, Disc3, Sparkles, Upload, Download, Play, Pause, RefreshCw, Volume2, Mic2, Radio, CheckCircle, FileAudio } from 'lucide-react';

interface MusicStudioProps {
  token: string | null;
}

export default function MusicStudio({ token }: MusicStudioProps) {
  const [modelType, setModelType] = useState<'clip' | 'pro'>('clip');
  const [prompt, setPrompt] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/jpeg');

  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [lyrics, setLyrics] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const genrePresets = [
    { label: 'Cinematic Orchestral', prompt: 'Epic cinematic orchestral soundtrack with soaring strings, deep percussion, and emotional brass' },
    { label: 'Lo-Fi Chillhop', prompt: 'Relaxing lo-fi hip hop beat with warm rhodes piano, vinyl crackle, and smooth chill bassline' },
    { label: 'Pakistani / Sufi Fusion', prompt: 'Soulful Pakistani traditional rubab and flute melody fused with ambient acoustic guitar and tabla percussion' },
    { label: 'Cyberpunk Synthwave', prompt: 'Fast-paced retro 80s synthwave with analog synthesizer arpeggios, pulsing bass, and driving electronic drums' },
    { label: 'Ambient Meditation', prompt: 'Peaceful ambient meditation music with Tibetan singing bowls, ethereal pads, and gentle flowing water' },
    { label: 'Acoustic Indie Folk', prompt: 'Warm acoustic fingerpicked guitar with gentle rhythmic tambourine and uplifting heartfelt melody' },
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateMusic = async () => {
    if (!prompt.trim() && !uploadedImage) return;

    setIsGenerating(true);
    setErrorMessage(null);
    setAudioUrl(null);
    setLyrics('');

    try {
      const res = await fetch('/api/music/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          modelType,
          imageBytes: uploadedImage,
          mimeType: uploadedMime
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate music');

      // Decode base64 audio into playable Blob URL
      const binary = atob(data.audioData);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
      const url = URL.createObjectURL(blob);

      setAudioUrl(url);
      setLyrics(data.lyrics || '');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Music generation failed. Please verify API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 dark:text-emerald-400">
              <Disc3 size={20} className="animate-spin-slow" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              PANEZAI Lyria Music Studio
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Compose original high-fidelity music, cinematic themes, or instrumental clips with Lyria 3.
          </p>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase mt-1">
            Crafted by <span className="text-emerald-600 dark:text-emerald-400 font-bold">ATIF PANEZAI FROM KHANOZAI</span>
          </div>
        </div>

        {/* Model Selector Tag */}
        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 text-xs font-mono text-emerald-600 dark:text-emerald-300">
          <Music size={14} className="text-emerald-500" />
          {modelType === 'pro' ? 'lyria-3-pro-preview (Full Track)' : 'lyria-3-clip-preview (30s Clip)'}
        </div>
      </div>

      {/* Track Length Toggle */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md">
        <button
          onClick={() => setModelType('clip')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            modelType === 'clip'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles size={14} /> Short Clip (up to 30s)
        </button>
        <button
          onClick={() => setModelType('pro')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            modelType === 'pro'
              ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Radio size={14} /> Full-Length Track
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Inputs (7 cols) */}
        <div className="lg:col-span-7 space-y-6">

          {/* Prompt */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Music Description & Style
              </label>
              <span className="text-[10px] text-slate-400">Describe mood, instruments, rhythm, tempo</span>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., A 30-second cinematic soundtrack with soaring orchestral strings, deep drums, and uplifting melody..."
              rows={4}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-500/50 resize-none shadow-sm text-slate-900 dark:text-white"
            />
          </div>

          {/* Genre Chips */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Style Inspiration Presets
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {genrePresets.map((g) => (
                <button
                  key={g.label}
                  onClick={() => setPrompt(g.prompt)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-emerald-500/60 text-left transition-all group"
                >
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-emerald-500">
                    {g.label}
                  </div>
                  <div className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                    {g.prompt}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Optional Visual Image Inspiration */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Optional Image Inspiration (Image-to-Music)
            </label>
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-emerald-500 rounded-2xl p-3 text-center relative group bg-slate-50/50 dark:bg-slate-900/30">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
              />
              {uploadedImage ? (
                <div className="flex items-center justify-center gap-3">
                  <img src={uploadedImage} alt="Inspiration" className="h-12 w-12 rounded-lg object-cover shadow" />
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    Image attached! Lyria will score music inspired by this visual.
                  </span>
                </div>
              ) : (
                <div className="py-2 flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Upload size={16} /> Drop an image to inspire the melody (Optional)
                </div>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleGenerateMusic}
            disabled={isGenerating || (!prompt.trim() && !uploadedImage)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isGenerating ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Composing with {modelType === 'pro' ? 'Lyria 3 Pro' : 'Lyria 3 Clip'}...
              </>
            ) : (
              <>
                <Music size={18} />
                Generate {modelType === 'pro' ? 'Full Track' : '30s Clip'}
              </>
            )}
          </button>

        </div>

        {/* Right Output Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Music Player & Output
          </label>

          <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-6 bg-slate-50 dark:bg-slate-900/60 min-h-[380px] flex flex-col items-center justify-center relative overflow-hidden shadow-inner text-center">
            
            {audioUrl ? (
              <div className="w-full space-y-6">
                
                {/* Vinyl Disc Animation */}
                <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                  <div className={`w-32 h-32 rounded-full bg-slate-950 border-4 border-slate-800 shadow-2xl flex items-center justify-center ${isPlaying ? 'animate-spin-slow' : ''}`}>
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center">
                      <Disc3 size={24} className="text-emerald-400" />
                    </div>
                  </div>
                </div>

                {/* Animated Equalizer Bars */}
                <div className="flex items-center justify-center gap-1.5 h-10">
                  {[40, 75, 55, 90, 65, 30, 85, 45, 70, 95, 50, 80].map((h, i) => (
                    <span
                      key={i}
                      className="w-1.5 bg-emerald-500 rounded-full transition-all duration-150"
                      style={{
                        height: isPlaying ? `${h}%` : '20%',
                        opacity: isPlaying ? 0.9 : 0.4
                      }}
                    />
                  ))}
                </div>

                {/* Audio Element */}
                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="w-full mt-2"
                  controls
                />

                {/* Lyrics / Metadata */}
                {lyrics && (
                  <div className="text-left p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-h-36 overflow-y-auto">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 block mb-1">
                      Lyrics / Notes:
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line font-serif italic">
                      "{lyrics}"
                    </p>
                  </div>
                )}

                {/* Download Button */}
                <a
                  href={audioUrl}
                  download={`panezai-music-${Date.now()}.wav`}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-600/20"
                >
                  <Download size={14} /> Download WAV Audio
                </a>

              </div>
            ) : isGenerating ? (
              <div className="text-center space-y-3 p-6">
                <div className="w-16 h-16 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin mx-auto" />
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Composing soundtrack...
                </p>
                <p className="text-xs text-slate-500 max-w-xs">
                  Streaming audio waveforms from Lyria 3 model.
                </p>
              </div>
            ) : (
              <div className="text-center space-y-2 p-8 text-slate-400">
                <Music size={48} className="mx-auto opacity-30" />
                <p className="text-xs font-semibold">Your synthesized music track will appear here.</p>
                <p className="text-[11px] text-slate-500">Select a genre preset, write a prompt, and start composing.</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
