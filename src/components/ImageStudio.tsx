import React, { useState } from 'react';
import { Image, Sparkles, Upload, Download, Copy, Check, RefreshCw, Wand2, ArrowRight, CornerDownLeft, Layers, Sliders } from 'lucide-react';

interface ImageStudioProps {
  token: string | null;
  onSendToChat?: (imageUrl: string, prompt: string) => void;
}

export default function ImageStudio({ token, onSendToChat }: ImageStudioProps) {
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [selectedStyle, setSelectedStyle] = useState('Photorealistic');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [uploadedMime, setUploadedMime] = useState<string>('image/png');
  const [isProcessing, setIsProcessing] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);

  const stylePresets = [
    { label: 'Photorealistic', desc: 'Ultra-detailed real-world photography' },
    { label: 'Cinematic', desc: 'Dramatic lighting, anamorphic movie lens' },
    { label: 'Digital Art', desc: 'Vibrant concept illustration' },
    { label: 'Anime & Manga', desc: 'High-detail modern Japanese animation' },
    { label: 'Cyberpunk', desc: 'Neon glow, futuristic night aesthetic' },
    { label: 'Pencil Sketch', desc: 'Hand-drawn charcoal & graphite lines' },
  ];

  const aspectRatios: Array<{ value: '1:1' | '16:9' | '9:16' | '4:3' | '3:4'; label: string; desc: string }> = [
    { value: '1:1', label: '1:1 Square', desc: 'Social & Avatars' },
    { value: '16:9', label: '16:9 Landscape', desc: 'Banners & Wallpapers' },
    { value: '9:16', label: '9:16 Portrait', desc: 'Reels & Mobile' },
    { value: '4:3', label: '4:3 Standard', desc: 'Classic Display' },
    { value: '3:4', label: '3:4 Tall', desc: 'Editorial Photography' },
  ];

  const samplePrompts = [
    "Futuristic cybernetic explorer standing on a snowy ridge overlooking Khanozai valley at dusk, glowing teal visor, dramatic cinematic rim lighting",
    "A sleek glass terrarium containing a miniature glowing solar system with floating bioluminescent planets, 8k resolution",
    "A majestic snow leopard wearing ornate brass armor resting in an ancient marble palace, soft studio lighting",
    "Modern minimalist architectural villa perched on rugged mountains with floor-to-ceiling glass and ambient warm lighting"
  ];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedMime(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateOrEdit = async () => {
    if (!prompt.trim()) return;

    setIsProcessing(true);
    setErrorMessage(null);
    setIsQuotaExceeded(false);

    try {
      if (mode === 'create') {
        const res = await fetch('/api/image/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            prompt: prompt.trim(),
            aspectRatio,
            style: selectedStyle
          })
        });

        const data = await res.json();
        if (res.status === 429 || data.isQuotaExceeded) {
          setIsQuotaExceeded(true);
          throw new Error(data.error || 'Gemini Image Generation rate limit reached. Please wait a moment.');
        }
        if (!res.ok) throw new Error(data.error || 'Failed to generate image');

        setResultImage(data.imageUrl);
      } else {
        // Edit mode
        if (!uploadedImage) {
          throw new Error('Please upload an image to edit first');
        }

        const res = await fetch('/api/image/edit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            prompt: prompt.trim(),
            imageBase64: uploadedImage,
            mimeType: uploadedMime,
            aspectRatio
          })
        });

        const data = await res.json();
        if (res.status === 429 || data.isQuotaExceeded) {
          setIsQuotaExceeded(true);
          throw new Error(data.error || 'Gemini Image Editing rate limit reached. Please wait a moment.');
        }
        if (!res.ok) throw new Error(data.error || 'Failed to edit image');

        setResultImage(data.imageUrl);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Image processing failed. Verify network or API key.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyImage = () => {
    if (!resultImage) return;
    navigator.clipboard.writeText(resultImage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-500 dark:text-indigo-400">
              <Sparkles size={20} />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              PANEZAI Image Studio
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Create high-fidelity visual concepts and edit images with natural language prompts.
          </p>
          <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold tracking-wide uppercase mt-1">
            Architected by <span className="text-indigo-600 dark:text-indigo-400 font-bold">ATIF PANEZAI FROM KHANOZAI</span>
          </div>
        </div>

        {/* Model Specs Tag */}
        <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/60 text-xs font-mono text-indigo-600 dark:text-indigo-300">
          <Wand2 size={14} className="text-indigo-500" />
          gemini-3.1-flash-lite-image
        </div>
      </div>

      {/* Mode Selector Tabs: Create vs Edit */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md">
        <button
          onClick={() => setMode('create')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            mode === 'create'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles size={14} /> Create from Text
        </button>
        <button
          onClick={() => setMode('edit')}
          className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs transition-all duration-200 flex items-center justify-center gap-2 ${
            mode === 'edit'
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sliders size={14} /> Edit Existing Image
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Form Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Edit Mode: Image Upload Area */}
          {mode === 'edit' && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                1. Upload Source Image to Edit
              </label>
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500/60 rounded-2xl p-4 transition-colors text-center relative group bg-slate-50/50 dark:bg-slate-900/30">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                />
                {uploadedImage ? (
                  <div className="relative inline-block">
                    <img
                      src={uploadedImage}
                      alt="Source preview"
                      className="max-h-48 rounded-xl object-contain shadow-md mx-auto"
                    />
                    <span className="inline-block mt-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      Click or drag to change image
                    </span>
                  </div>
                ) : (
                  <div className="py-8 space-y-2">
                    <Upload size={32} className="mx-auto text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      Drop an image here, or browse files
                    </p>
                    <p className="text-[11px] text-slate-500">Supports PNG, JPG, WebP</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Prompt Input Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {mode === 'create' ? 'Prompt Description' : '2. Edit Instructions'}
              </label>
              <span className="text-[10px] text-slate-400">Be descriptive for best results</span>
            </div>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  mode === 'create'
                    ? "E.g., A cybernetic explorer on a snow ridge overlooking Khanozai at dusk, glowing visor, 8k cinematic..."
                    : "E.g., Add stylish neon sunglasses, change the background to an aurora night sky..."
                }
                rows={4}
                className="w-full p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-500/50 resize-none shadow-sm text-slate-900 dark:text-white"
              />
            </div>

            {/* Prompt suggestions (Create mode) */}
            {mode === 'create' && (
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Quick ideas:</span>
                <div className="flex flex-wrap gap-1.5">
                  {samplePrompts.map((s, i) => (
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

          {/* Aspect Ratio Picker */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {aspectRatios.map((ar) => (
                <button
                  key={ar.value}
                  onClick={() => setAspectRatio(ar.value)}
                  className={`p-3 rounded-xl border text-left transition-all duration-150 ${
                    aspectRatio === ar.value
                      ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-900 dark:text-indigo-200 shadow-sm'
                      : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <div className="text-xs font-bold">{ar.label}</div>
                  <div className="text-[10px] text-slate-400">{ar.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Style Presets (Create mode) */}
          {mode === 'create' && (
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Visual Aesthetic
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {stylePresets.map((st) => (
                  <button
                    key={st.label}
                    onClick={() => setSelectedStyle(st.label)}
                    className={`p-2.5 rounded-xl border text-left transition-all duration-150 ${
                      selectedStyle === st.label
                        ? 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-500 text-indigo-900 dark:text-indigo-200'
                        : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    <div className="text-xs font-bold">{st.label}</div>
                    <div className="text-[10px] text-slate-400 line-clamp-1">{st.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quota Exceeded Friendly Helper Banner */}
          {isQuotaExceeded && (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-2 shadow-lg">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <span>⏱️ API Rate Limit / Quota Exceeded</span>
              </div>
              <p className="text-[11px] text-amber-300/80 leading-relaxed">
                The Gemini free-tier quota for image generation is currently exhausted. Please wait 30–60 seconds before trying again, or upgrade your key in <strong>Settings &gt; Secrets</strong>.
              </p>
              <div className="pt-1 flex items-center gap-2">
                <button
                  onClick={handleGenerateOrEdit}
                  disabled={isProcessing}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[11px] font-bold transition flex items-center gap-1.5"
                >
                  <RefreshCw size={12} className={isProcessing ? 'animate-spin' : ''} />
                  Retry Generation
                </button>
              </div>
            </div>
          )}

          {/* Standard Error Message */}
          {errorMessage && !isQuotaExceeded && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
              ⚠️ {errorMessage}
            </div>
          )}

          {/* Action Button */}
          <button
            onClick={handleGenerateOrEdit}
            disabled={isProcessing || !prompt.trim() || (mode === 'edit' && !uploadedImage)}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
          >
            {isProcessing ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                {mode === 'create' ? 'Generating with gemini-3.1-flash-lite-image...' : 'Editing with gemini-3.1-flash-lite-image...'}
              </>
            ) : (
              <>
                <Wand2 size={18} />
                {mode === 'create' ? 'Generate Image' : 'Apply Image Edits'}
              </>
            )}
          </button>

        </div>

        {/* Right Preview Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Preview & Output
          </label>

          <div className="border border-slate-200 dark:border-slate-800 rounded-3xl p-4 bg-slate-50 dark:bg-slate-900/60 min-h-[380px] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
            
            {resultImage ? (
              <div className="w-full space-y-4">
                <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-black border border-slate-800">
                  <img
                    src={resultImage}
                    alt={prompt}
                    className="w-full h-auto max-h-[460px] object-contain mx-auto"
                  />
                </div>

                {/* Output Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <a
                    href={resultImage}
                    download={`panezai-image-${Date.now()}.png`}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition shadow"
                  >
                    <Download size={14} /> Download PNG
                  </a>

                  <button
                    onClick={handleCopyImage}
                    className="py-2.5 px-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-100 transition"
                  >
                    {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>

                  {/* Send to Edit Mode */}
                  <button
                    onClick={() => {
                      setUploadedImage(resultImage);
                      setUploadedMime('image/png');
                      setMode('edit');
                      setPrompt('');
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center gap-1 hover:bg-slate-300 transition"
                    title="Send this image into Edit mode"
                  >
                    <Sliders size={14} /> Edit This
                  </button>
                </div>
              </div>
            ) : isProcessing ? (
              <div className="text-center space-y-3 p-8">
                <div className="w-16 h-16 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin mx-auto" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  Synthesizing pixels...
                </p>
                <p className="text-xs text-slate-400 max-w-xs">
                  gemini-3.1-flash-image-preview is crafting your high-detail visuals.
                </p>
              </div>
            ) : (
              <div className="text-center space-y-2 p-8 text-slate-400">
                <Image size={48} className="mx-auto opacity-30" />
                <p className="text-xs font-semibold">Your generated or edited image will appear here.</p>
                <p className="text-[11px] text-slate-500">Pick an aspect ratio, write a prompt, and click Generate.</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
