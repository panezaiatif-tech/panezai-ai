import React, { useState, useEffect, useRef } from 'react';
import { Film, Video, Sparkles, Upload, Download, RefreshCw, Play, Monitor, Smartphone, AlertCircle, CheckCircle2 } from 'lucide-react';

interface VideoStudioProps {
  token: string | null;
}

export default function VideoStudio({ token }: VideoStudioProps) {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/png');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [progressStage, setProgressStage] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  const pollTimerRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  const sampleVideoPrompts = [
    "A cinematic drone shot gliding smoothly over snowy pine mountains of Khanozai at golden sunset, ultra-realistic motion",
    "Futuristic sports car racing down a neon-lit Tokyo highway in heavy rain with realistic reflections and lens flares",
    "Macro shot of a drop of water rippling on a vibrant lotus petal in slow motion, pristine 4k fluid dynamics",
    "Astronaut floating weightlessly inside a futuristic orbital observation cupola looking down at Earth's aurora"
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

  const handleStartGeneration = async () => {
    if (mode === 'text' && !prompt.trim()) return;
    if (mode === 'image' && !uploadedImage) {
      setErrorMessage('Please upload a starting photo to animate.');
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    setVideoUrl(null);
    setProgressPercent(10);
    setProgressStage('Initializing Veo 3 engine...');

    try {
      // 1. Send generation request
      const body: any = {
        aspectRatio,
      };

      if (prompt.trim()) {
        body.prompt = prompt.trim();
      }

      if (mode === 'image' && uploadedImage) {
        body.imageBytes = uploadedImage;
        body.mimeType = uploadedMime;
      }

      const res = await fetch('/api/video/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start video generation');

      const operationName = data.operationName;
      setProgressStage('Synthesizing frames with Veo (this typically takes 1-2 minutes)...');
      setProgressPercent(25);

      // 2. Poll status every 8 seconds
      let attempts = 0;
      pollTimerRef.current = setInterval(async () => {
        attempts++;
        if (attempts > 35) {
          clearInterval(pollTimerRef.current);
          throw new Error('Video generation took longer than expected. Please retry.');
        }

        // Advance simulated progress for user confidence
        setProgressPercent(prev => Math.min(88, prev + 3));

        if (attempts === 3) setProgressStage('Calculating physics, motion vectors and lighting...');
        if (attempts === 7) setProgressStage('Rendering high-frame-rate sequence...');
        if (attempts === 12) setProgressStage('Finalizing temporal coherence & video encoding...');

        try {
          const statusRes = await fetch('/api/video/status', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ operationName })
          });

          const statusData = await statusRes.json();
          if (statusData.error) {
            clearInterval(pollTimerRef.current);
            throw new Error(statusData.error.message || 'Error occurred during Veo video generation');
          }

          if (statusData.done) {
            clearInterval(pollTimerRef.current);
            setProgressStage('Downloading completed video stream...');
            setProgressPercent(95);

            // 3. Download the video binary
            const dlRes = await fetch('/api/video/download', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({ operationName })
            });

            if (!dlRes.ok) throw new Error('Failed to download video file');

            const blob = await dlRes.blob();
            const localUrl = URL.createObjectURL(blob);
            setVideoUrl(localUrl);
            setIsGenerating(false);
            setProgressPercent(100);
            setProgressStage('Completed!');
          }
        } catch (pollErr: any) {
          console.error("Polling error:", pollErr);
          clearInterval(pollTimerRef.current);
          setErrorMessage(pollErr.message || 'Error polling video generation status.');
          setIsGenerating(false);
        }
      }, 7000);

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Video generation failed. Please verify your prompt or API key.');
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-pink-500/10 text-pink-500 dark:text-pink-400">
              <Film size={20} />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              PANEZAI Veo 3 Video Studio
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Generate cinematic videos from text prompts or animate your uploaded photos into dynamic motion.
          </p>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase mt-1">
            Engineered by <span className="text-pink-600 dark:text-pink-400 font-bold">ATIF PANEZAI FROM KHANOZAI</span>
          </div>
        </div>

        {/* Model Badge */}
        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 text-xs font-mono text-pink-600 dark:text-pink-300">
          <Video size={14} className="text-pink-500" />
          veo-3.1-fast-generate-preview
        </div>
      </div>

      {/* Mode Switcher: Text vs Image Animation */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md">
        <button
          onClick={() => setMode('text')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            mode === 'text'
              ? 'bg-white dark:bg-slate-800 text-pink-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles size={14} /> Text to Video
        </button>
        <button
          onClick={() => setMode('image')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            mode === 'image'
              ? 'bg-white dark:bg-slate-800 text-pink-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Film size={14} /> Animate Photo to Video
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Form Controls (7 cols) */}
        <div className="lg:col-span-7 space-y-6">

          {/* Animate Photo Mode: Image Upload Area */}
          {mode === 'image' && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                1. Upload Starting Photo
              </label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-pink-500 rounded-2xl p-4 transition-colors text-center relative group bg-slate-50/50 dark:bg-slate-900/30">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
                {uploadedImage ? (
                  <div className="relative inline-block">
                    <img
                      src={uploadedImage}
                      alt="Starting frame"
                      className="max-h-48 rounded-xl object-contain shadow-md mx-auto"
                    />
                    <span className="inline-block mt-2 text-xs font-medium text-pink-600 dark:text-pink-400">
                      Click to replace photo
                    </span>
                  </div>
                ) : (
                  <div className="py-8 space-y-2">
                    <Upload size={32} className="mx-auto text-slate-400 group-hover:text-pink-500 transition-colors" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Upload starting photo to animate
                    </p>
                    <p className="text-[11px] text-slate-500">Veo will bring this photo to life in motion</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Prompt Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {mode === 'text' ? 'Video Scene Description' : '2. Motion & Camera Directions (Optional)'}
              </label>
              <span className="text-[10px] text-slate-400">Describe camera angle, lighting, dynamic motion</span>
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                mode === 'text'
                  ? "E.g., Cinematic aerial view gliding over the mountains of Khanozai, dramatic lighting, mist rolling across peaks, 4k..."
                  : "E.g., Camera slowly zooms in as soft wind blows through the trees and sunlight filters through..."
              }
              rows={4}
              className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 dark:focus:ring-pink-500/50 resize-none shadow-sm text-slate-900 dark:text-white"
            />

            {/* Quick Prompts for Text Mode */}
            {mode === 'text' && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sample ideas:</span>
                <div className="flex flex-wrap gap-1.5">
                  {sampleVideoPrompts.map((s, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(s)}
                      className="text-left text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 transition line-clamp-1 max-w-full"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Aspect Ratio Toggle (16:9 Landscape vs 9:16 Portrait) */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Aspect Ratio Format
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setAspectRatio('16:9')}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  aspectRatio === '16:9'
                    ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-500 text-pink-900 dark:text-pink-200 shadow-sm'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="p-2 rounded-xl bg-pink-500/10 text-pink-500">
                  <Monitor size={18} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">16:9 Landscape</div>
                  <div className="text-[10px] text-slate-400">Cinematic, Desktop, YouTube</div>
                </div>
              </button>

              <button
                onClick={() => setAspectRatio('9:16')}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  aspectRatio === '9:16'
                    ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-500 text-pink-900 dark:text-pink-200 shadow-sm'
                    : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                }`}
              >
                <div className="p-2 rounded-xl bg-pink-500/10 text-pink-500">
                  <Smartphone size={18} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">9:16 Portrait</div>
                  <div className="text-[10px] text-slate-400">Shorts, Reels, Stories</div>
                </div>
              </button>
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-center gap-2">
              <AlertCircle size={16} className="shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={handleStartGeneration}
            disabled={isGenerating || (mode === 'text' && !prompt.trim()) || (mode === 'image' && !uploadedImage)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-600 via-rose-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-xl shadow-pink-600/20 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isGenerating ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Generating Video with Veo 3...
              </>
            ) : (
              <>
                <Film size={18} />
                {mode === 'text' ? 'Generate Veo 3 Video' : 'Animate Photo with Veo 3'}
              </>
            )}
          </button>

        </div>

        {/* Right Output Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Video Canvas Output
          </label>

          <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-4 bg-slate-50 dark:bg-slate-900/60 min-h-[380px] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
            
            {videoUrl ? (
              <div className="w-full space-y-4">
                <div className={`relative rounded-2xl overflow-hidden shadow-2xl bg-black border border-slate-800 mx-auto ${aspectRatio === '9:16' ? 'max-w-xs' : 'w-full'}`}>
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full h-auto max-h-[460px] object-contain mx-auto"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={videoUrl}
                    download={`panezai-veo-${Date.now()}.mp4`}
                    className="flex-1 py-3 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-pink-600/20"
                  >
                    <Download size={14} /> Download MP4 Video
                  </a>
                </div>
              </div>
            ) : isGenerating ? (
              <div className="text-center space-y-4 p-6 w-full max-w-sm">
                <div className="w-16 h-16 rounded-full border-4 border-pink-500 border-t-transparent animate-spin mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {progressStage}
                  </p>
                  <p className="text-xs text-slate-500">
                    Veo generates high-fidelity physics and lighting. Please keep this tab open.
                  </p>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-pink-500 to-indigo-500 h-2 rounded-full transition-all duration-500" 
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-400 font-mono">
                  {progressPercent}% Complete
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2 p-8 text-slate-400">
                <Video size={48} className="mx-auto opacity-30" />
                <p className="text-xs font-semibold">Your generated video will play here.</p>
                <p className="text-[11px] text-slate-500">Select 16:9 or 9:16 and generate with Veo 3.</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
