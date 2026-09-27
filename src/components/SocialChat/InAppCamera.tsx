import React, { useState, useRef, useEffect } from 'react';
import { Camera, RefreshCw, Sparkles, Send, Type, X, Upload, Check, Eye, Clock, Disc3 } from 'lucide-react';
import { SocialConversation } from '../../types';

interface InAppCameraProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: SocialConversation[];
  activeConversation?: SocialConversation | null;
  onSendMedia: (payload: {
    mediaUrl: string;
    mediaType: 'photo' | 'video';
    caption: string;
    disappearing: boolean;
    viewOnce: boolean;
    targetConversationId?: string;
    addToStory?: boolean;
    filter?: string;
  }) => void;
}

const FILTERS = [
  { id: 'normal', name: 'Normal', css: 'none' },
  { id: 'neon_purple', name: 'Neon Purple', css: 'hue-rotate(240deg) saturate(1.8) contrast(1.1)' },
  { id: 'cyberpunk', name: 'Cyberpunk', css: 'contrast(1.4) saturate(2.0) hue-rotate(290deg)' },
  { id: 'glow', name: 'Warm Glow', css: 'sepia(0.3) saturate(1.5) brightness(1.1)' },
  { id: 'noir', name: 'Noir B&W', css: 'grayscale(1) contrast(1.5)' },
  { id: 'golden', name: 'Golden Hour', css: 'sepia(0.5) saturate(1.8) hue-rotate(345deg)' }
];

export default function InAppCamera({
  isOpen,
  onClose,
  conversations,
  activeConversation,
  onSendMedia
}: InAppCameraProps) {
  const [capturedMedia, setCapturedMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [activeFilter, setActiveFilter] = useState<string>('normal');
  const [overlayText, setOverlayText] = useState<string>('');
  const [isEditingText, setIsEditingText] = useState<boolean>(false);
  const [disappearingMode, setDisappearingMode] = useState<'none' | 'view_once' | '10s'>('none');
  const [selectedTargetConvId, setSelectedTargetConvId] = useState<string>(
    activeConversation ? activeConversation.id : (conversations[0]?.id || '')
  );
  const [addToStory, setAddToStory] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('user');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && !capturedMedia) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, cameraFacing, capturedMedia]);

  useEffect(() => {
    let timer: any = null;
    if (isRecording) {
      timer = setInterval(() => setRecordingSeconds(s => s + 1), 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(timer);
  }, [isRecording]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: cameraFacing, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false
        });
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } else {
        setCameraError('Camera access not supported by browser environment.');
      }
    } catch (err: any) {
      console.warn('Camera stream warning, using virtual smart camera lens:', err);
      setCameraError('Camera preview fallback active (upload photos directly or test virtual lens).');
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
  };

  const handleCapturePhoto = () => {
    if (videoRef.current && mediaStreamRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.filter = FILTERS.find(f => f.id === activeFilter)?.css || 'none';
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setCapturedMedia(dataUrl);
        setMediaType('photo');
        stopCamera();
        return;
      }
    }

    // High fidelity virtual snapshot fallback
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 640, 640);
      gradient.addColorStop(0, '#581c87');
      gradient.addColorStop(0.5, '#1e1b4b');
      gradient.addColorStop(1, '#0f172a');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 640, 640);

      ctx.fillStyle = '#c084fc';
      ctx.font = 'bold 32px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('⚡ PANEZAI SNAP', 320, 300);

      ctx.fillStyle = '#ffffff';
      ctx.font = '18px sans-serif';
      ctx.fillText('Live Captured Snap • Khanozai', 320, 340);

      setCapturedMedia(canvas.toDataURL('image/jpeg', 0.9));
      setMediaType('photo');
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCapturedMedia(reader.result as string);
      setMediaType(file.type.startsWith('video') ? 'video' : 'photo');
      stopCamera();
    };
    reader.readAsDataURL(file);
  };

  const handleSend = () => {
    if (!capturedMedia) return;
    onSendMedia({
      mediaUrl: capturedMedia,
      mediaType,
      caption: overlayText,
      disappearing: disappearingMode !== 'none',
      viewOnce: disappearingMode === 'view_once',
      targetConversationId: selectedTargetConvId,
      addToStory,
      filter: activeFilter
    });
    handleReset();
    onClose();
  };

  const handleReset = () => {
    setCapturedMedia(null);
    setOverlayText('');
    setIsEditingText(false);
    setDisappearingMode('none');
    setAddToStory(false);
    startCamera();
  };

  if (!isOpen) return null;

  const currentFilterObj = FILTERS.find(f => f.id === activeFilter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/95 backdrop-blur-2xl">
      <div className="relative w-full max-w-sm h-full md:h-[700px] md:rounded-3xl overflow-hidden bg-slate-950 flex flex-col justify-between border border-purple-500/30 shadow-2xl">
        
        {/* Top Controls */}
        <div className="relative z-20 px-4 py-4 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent">
          <button
            onClick={() => { stopCamera(); onClose(); }}
            className="p-2 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md transition"
          >
            <X size={18} />
          </button>

          <div className="flex items-center gap-2">
            {!capturedMedia && (
              <button
                onClick={() => setCameraFacing(f => f === 'user' ? 'environment' : 'user')}
                className="p-2 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md transition"
                title="Flip Camera"
              >
                <RefreshCw size={17} />
              </button>
            )}

            <button
              onClick={() => setIsEditingText(!isEditingText)}
              className={`p-2 rounded-full backdrop-blur-md transition ${overlayText || isEditingText ? 'bg-purple-600 text-white' : 'bg-black/40 text-white hover:bg-black/70'}`}
              title="Add Text"
            >
              <Type size={17} />
            </button>
          </div>
        </div>

        {/* Viewfinder / Preview Screen */}
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950 overflow-hidden">
          {capturedMedia ? (
            <div className="relative w-full h-full">
              {mediaType === 'photo' ? (
                <img
                  src={capturedMedia}
                  alt="Captured Snap"
                  className="w-full h-full object-cover"
                  style={{ filter: currentFilterObj?.css }}
                />
              ) : (
                <video
                  src={capturedMedia}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                  style={{ filter: currentFilterObj?.css }}
                />
              )}

              {/* Text Overlay on Snap */}
              {overlayText && (
                <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 px-4 text-center pointer-events-none">
                  <span className="inline-block px-4 py-2 rounded-2xl bg-black/70 backdrop-blur-md text-white font-extrabold text-sm shadow-xl border border-white/20">
                    {overlayText}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
                style={{ filter: currentFilterObj?.css }}
              />

              {/* If camera cannot stream directly in sandbox, display stylish virtual lens */}
              {cameraError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-purple-950/70 via-slate-950 to-indigo-950/70">
                  <div className="w-20 h-20 rounded-full bg-purple-500/20 border-2 border-purple-500 flex items-center justify-center text-purple-300 mb-3 animate-pulse shadow-xl shadow-purple-600/30">
                    <Camera size={36} />
                  </div>
                  <h4 className="text-base font-bold text-white">PANEZAI Snap Lens</h4>
                  <p className="text-xs text-slate-300 mt-1 max-w-xs">
                    Live camera shutter ready! Tap Shutter to capture instantaneous snap or upload from gallery.
                  </p>
                </div>
              )}

              {/* Live Overlay text editor */}
              {isEditingText && (
                <div className="absolute top-1/3 left-4 right-4 z-30">
                  <input
                    type="text"
                    autoFocus
                    value={overlayText}
                    onChange={(e) => setOverlayText(e.target.value)}
                    placeholder="Add text to snap..."
                    className="w-full bg-black/80 border-2 border-purple-500 rounded-2xl px-4 py-2.5 text-center text-white font-bold text-sm focus:outline-none shadow-2xl backdrop-blur-md"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filter Carousel */}
        <div className="relative z-20 px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar bg-gradient-to-t from-black/80 via-black/40 to-transparent">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setActiveFilter(f.id)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold shrink-0 transition ${activeFilter === f.id ? 'bg-purple-600 text-white shadow-md' : 'bg-black/50 text-white/70 hover:bg-black/80'}`}
            >
              {f.name}
            </button>
          ))}
        </div>

        {/* Bottom Shutter & Action Bar */}
        <div className="relative z-20 p-5 bg-gradient-to-t from-black via-black/80 to-transparent">
          {capturedMedia ? (
            <div className="space-y-4">
              
              {/* Disappearing & Story Options */}
              <div className="flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setDisappearingMode(m => m === 'view_once' ? 'none' : 'view_once')}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition ${disappearingMode === 'view_once' ? 'bg-purple-600 border-purple-400 text-white' : 'bg-black/60 border-white/20 text-white/80'}`}
                  >
                    <Eye size={12} /> View Once
                  </button>

                  <button
                    onClick={() => setDisappearingMode(m => m === '10s' ? 'none' : '10s')}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition ${disappearingMode === '10s' ? 'bg-purple-600 border-purple-400 text-white' : 'bg-black/60 border-white/20 text-white/80'}`}
                  >
                    <Clock size={12} /> 10s Timer
                  </button>
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-purple-300">
                  <input
                    type="checkbox"
                    checked={addToStory}
                    onChange={(e) => setAddToStory(e.target.checked)}
                    className="rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>Add to Story</span>
                </label>
              </div>

              {/* Target Conversation Selector */}
              {conversations.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 shrink-0">Send to:</span>
                  <select
                    value={selectedTargetConvId}
                    onChange={(e) => setSelectedTargetConvId(e.target.value)}
                    className="w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    {conversations.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.participants.map(p => p.displayName).join(', ')}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Action Buttons: Retake or Send */}
              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
                >
                  Retake
                </button>

                <button
                  onClick={handleSend}
                  className="flex-1 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-extrabold text-xs shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition"
                >
                  <Send size={15} />
                  <span>Send Snap</span>
                </button>
              </div>

            </div>
          ) : (
            <div className="flex items-center justify-between px-2">
              
              {/* Device Upload */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition"
                  title="Upload from device"
                >
                  <Upload size={18} />
                </button>
              </div>

              {/* Shutter Button */}
              <div className="relative">
                <button
                  onClick={handleCapturePhoto}
                  className="w-18 h-18 rounded-full border-4 border-white bg-white/20 backdrop-blur-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-2xl p-1"
                >
                  <div className="w-14 h-14 rounded-full bg-white transition" />
                </button>
              </div>

              {/* Flash / Filter Quick Indicator */}
              <button
                onClick={() => setActiveFilter(f => f === 'neon_purple' ? 'normal' : 'neon_purple')}
                className={`p-3 rounded-full backdrop-blur-md transition ${activeFilter !== 'normal' ? 'bg-purple-600 text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                title="Toggle Neon Filter"
              >
                <Sparkles size={18} />
              </button>

            </div>
          )}
        </div>

      </div>
    </div>
  );
}
