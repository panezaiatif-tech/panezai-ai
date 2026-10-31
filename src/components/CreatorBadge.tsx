import React, { useState, useEffect } from 'react';
import { Award, Camera, Check, ExternalLink, Sparkles, Upload, X, Shield, Code } from 'lucide-react';

interface CreatorBadgeProps {
  variant?: 'inline' | 'compact' | 'footer' | 'card';
  className?: string;
}

export default function CreatorBadge({ variant = 'inline', className = '' }: CreatorBadgeProps) {
  const defaultPhoto = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80";
  const [photoUrl, setPhotoUrl] = useState<string>(() => {
    return localStorage.getItem('panezai_creator_photo') || defaultPhoto;
  });
  const [isHovered, setIsHovered] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // Sync photo across browser tabs/components
  useEffect(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem('panezai_creator_photo');
      if (stored) setPhotoUrl(stored);
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setPhotoUrl(result);
        localStorage.setItem('panezai_creator_photo', result);
        setUploadSuccess(true);
        setTimeout(() => {
          setUploadSuccess(false);
          setShowUploadModal(false);
        }, 1500);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetToDefault = () => {
    setPhotoUrl(defaultPhoto);
    localStorage.removeItem('panezai_creator_photo');
    setShowUploadModal(false);
  };

  if (variant === 'compact') {
    return (
      <div 
        className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-900/90 border border-purple-500/30 backdrop-blur-md shadow-md ${className}`}
        title="Created by ATIF PANEZAI FROM KHANOZAI"
      >
        <div className="relative w-6 h-6 rounded-full overflow-hidden border border-purple-400 shrink-0 shadow-sm">
          <img src={photoUrl} alt="ATIF PANEZAI" className="w-full h-full object-cover" />
        </div>
        <span className="text-[10px] font-bold text-slate-200">
          Dev: <span className="text-purple-300 font-extrabold">ATIF PANEZAI</span>
        </span>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-900/70 to-indigo-950/40 border border-purple-500/30 backdrop-blur-md flex flex-wrap items-center justify-between gap-3 shadow-lg ${className}`}>
        <div className="flex items-center gap-3">
          <div className="relative group cursor-pointer" onClick={() => setShowUploadModal(true)}>
            <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-purple-400 shadow-md shadow-purple-600/30 relative">
              <img src={photoUrl} alt="ATIF PANEZAI" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <Camera size={14} className="text-white" />
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center">
              <Check size={9} className="text-white" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white tracking-wide">
                ATIF PANEZAI
              </span>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-purple-600 text-white shadow-sm">
                CREATOR
              </span>
            </div>
            <p className="text-[11px] text-purple-300 font-semibold mt-0.5">
              Professional Web and App Developer of Pakistan • Khanozai
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 text-xs font-bold transition flex items-center gap-1.5"
          >
            <Upload size={12} />
            <span>Update Photo</span>
          </button>
        </div>

        {/* Upload Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowUploadModal(false)}>
            <div className="w-full max-w-sm bg-slate-900 border border-purple-500/40 rounded-3xl p-6 text-center text-slate-100 shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <button onClick={() => setShowUploadModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
                <X size={18} />
              </button>

              <div className="w-20 h-20 mx-auto rounded-3xl overflow-hidden border-2 border-purple-400 shadow-xl mb-4 relative">
                <img src={photoUrl} alt="Creator" className="w-full h-full object-cover" />
              </div>

              <h3 className="text-sm font-extrabold text-white mb-1">Creator / Brand Picture</h3>
              <p className="text-xs text-slate-400 mb-4">
                Made by ATIF PANEZAI — Professional Web & App Developer of Pakistan. Upload your photo to display across all sections.
              </p>

              <label className="block w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition cursor-pointer mb-2 shadow-lg shadow-purple-600/30">
                <Upload size={14} className="inline mr-1.5" />
                Upload New Photo
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>

              <button
                onClick={resetToDefault}
                className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
              >
                Reset Default
              </button>

              {uploadSuccess && (
                <div className="mt-3 text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
                  <Check size={14} /> Photo updated across every page!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Default Card Format
  return (
    <div className={`p-4 rounded-2xl bg-gradient-to-r from-purple-950/50 via-slate-900 to-indigo-950/50 border border-purple-500/30 backdrop-blur-md shadow-lg flex items-center justify-between gap-4 ${className}`}>
      <div className="flex items-center gap-3.5">
        <div className="relative group cursor-pointer" onClick={() => setShowUploadModal(true)}>
          <div className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-purple-400 shadow-md shadow-purple-600/40 relative">
            <img src={photoUrl} alt="ATIF PANEZAI" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
              <Camera size={14} className="text-white" />
            </div>
          </div>
          <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center">
            <Check size={9} className="text-white" />
          </span>
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-white tracking-wide">
              ATIF PANEZAI
            </span>
            <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-purple-600 text-white shadow-sm">
              LEAD ARCHITECT
            </span>
          </div>
          <p className="text-[10px] text-purple-300 font-bold mt-0.5">
            Made by ATIF PANEZAI — Professional Web and App Developer of Pakistan
          </p>
        </div>
      </div>

      <button
        onClick={() => setShowUploadModal(true)}
        className="px-2.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/40 text-purple-200 text-[11px] font-bold transition flex items-center gap-1.5 shrink-0"
      >
        <Camera size={12} />
        <span>Photo</span>
      </button>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowUploadModal(false)}>
          <div className="w-full max-w-sm bg-slate-900 border border-purple-500/40 rounded-3xl p-6 text-center text-slate-100 shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowUploadModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-white">
              <X size={18} />
            </button>

            <div className="w-20 h-20 mx-auto rounded-3xl overflow-hidden border-2 border-purple-400 shadow-xl mb-4">
              <img src={photoUrl} alt="Creator" className="w-full h-full object-cover" />
            </div>

            <h3 className="text-sm font-extrabold text-white mb-1">Creator & Brand Photo</h3>
            <p className="text-xs text-slate-400 mb-4">
              Made by ATIF PANEZAI — Professional Web and App Developer of Pakistan. You can upload any photo to feature on all pages.
            </p>

            <label className="block w-full py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition cursor-pointer mb-2 shadow-lg shadow-purple-600/30">
              <Upload size={14} className="inline mr-1.5" />
              Upload New Photo
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            <button
              onClick={resetToDefault}
              className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Reset Default
            </button>

            {uploadSuccess && (
              <div className="mt-3 text-xs text-emerald-400 font-bold flex items-center justify-center gap-1">
                <Check size={14} /> Photo updated successfully!
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
