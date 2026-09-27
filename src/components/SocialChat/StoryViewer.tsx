import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, Send, Eye, ShieldCheck } from 'lucide-react';
import { SocialStory } from '../../types';

interface StoryViewerProps {
  stories: SocialStory[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
  onReplyStory?: (story: SocialStory, message: string) => void;
}

export default function StoryViewer({
  stories,
  initialIndex = 0,
  isOpen,
  onClose,
  onReplyStory
}: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(false);

  const currentStory = stories[currentIndex];

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setProgress(0);
    setIsLiked(false);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen || isPaused || !currentStory) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          // Advance to next story or close
          if (currentIndex < stories.length - 1) {
            setCurrentIndex((idx) => idx + 1);
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + 2; // ~5 seconds duration
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isOpen, isPaused, currentIndex, stories.length, onClose, currentStory]);

  if (!isOpen || !currentStory) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) {
      setCurrentIndex((idx) => idx - 1);
      setProgress(0);
      setIsLiked(false);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < stories.length - 1) {
      setCurrentIndex((idx) => idx + 1);
      setProgress(0);
      setIsLiked(false);
    } else {
      onClose();
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    if (onReplyStory) {
      onReplyStory(currentStory, replyText.trim());
    }
    setReplyText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 md:p-4 bg-black/95 backdrop-blur-2xl select-none">
      
      {/* Story Card Container */}
      <div 
        className="relative w-full max-w-sm h-full md:h-[680px] md:rounded-3xl overflow-hidden bg-slate-950 flex flex-col justify-between shadow-2xl border border-white/10"
        onMouseDown={() => setIsPaused(true)}
        onMouseUp={() => setIsPaused(false)}
        onTouchStart={() => setIsPaused(true)}
        onTouchEnd={() => setIsPaused(false)}
      >
        
        {/* Story Media Background */}
        <div className="absolute inset-0 z-0 bg-slate-950">
          <img
            src={currentStory.mediaUrl}
            alt={currentStory.caption || 'Story media'}
            className="w-full h-full object-cover"
          />
          {/* Subtle gradient vignette */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80" />
        </div>

        {/* Progress Bars (one for each story) */}
        <div className="relative z-10 p-3 pt-4 flex gap-1.5 w-full">
          {stories.map((st, idx) => {
            let fillWidth = 0;
            if (idx < currentIndex) fillWidth = 100;
            else if (idx === currentIndex) fillWidth = progress;
            return (
              <div key={st.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-100 ease-linear rounded-full"
                  style={{ width: `${fillWidth}%` }}
                />
              </div>
            );
          })}
        </div>

        {/* Story Header (Author & Timer) */}
        <div className="relative z-10 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={currentStory.userAvatar}
              alt={currentStory.username}
              className="w-9 h-9 rounded-full object-cover border-2 border-purple-500 shadow-md"
            />
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-white drop-shadow">
                <span>{currentStory.username}</span>
                <span className="text-[10px] text-purple-300 font-normal">• {currentStory.timestamp}</span>
              </div>
              <span className="text-[10px] text-white/70 flex items-center gap-1">
                <Eye size={10} /> {currentStory.viewers?.length || 42} views
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Left / Right Click Navigators */}
        <button 
          onClick={handlePrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white/80 transition"
          title="Previous story"
        >
          <ChevronLeft size={20} />
        </button>
        <button 
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white/80 transition"
          title="Next story"
        >
          <ChevronRight size={20} />
        </button>

        {/* Story Caption & Interactive Bottom Action */}
        <div className="relative z-10 p-4 space-y-3">
          {currentStory.caption && (
            <div className="p-3 rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 text-white text-xs text-center font-medium shadow-lg">
              {currentStory.caption}
            </div>
          )}

          {/* Quick Reaction & Reply bar */}
          <form onSubmit={handleSendReply} className="flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Send reply to ${currentStory.username}...`}
              className="flex-1 bg-black/60 backdrop-blur-md border border-white/20 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/60 focus:outline-none focus:border-purple-400"
            />

            <button
              type="button"
              onClick={() => setIsLiked(!isLiked)}
              className={`p-2.5 rounded-full backdrop-blur-md transition ${isLiked ? 'bg-pink-600 text-white' : 'bg-black/60 text-white hover:bg-black/80'}`}
            >
              <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
            </button>

            <button
              type="submit"
              className="p-2.5 rounded-full bg-purple-600 hover:bg-purple-500 text-white shadow-lg transition"
            >
              <Send size={16} />
            </button>
          </form>

          <div className="text-[10px] text-center text-white/50 flex items-center justify-center gap-1">
            <ShieldCheck size={11} className="text-emerald-400" />
            <span>PANEZAI 24h Expiring Story</span>
          </div>
        </div>

      </div>
    </div>
  );
}
