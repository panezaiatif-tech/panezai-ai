import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Volume2, ShieldCheck } from 'lucide-react';
import { SocialUser } from '../../types';

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: SocialUser;
  callType: 'voice' | 'video';
}

export default function CallModal({ isOpen, onClose, user, callType }: CallModalProps) {
  const [callState, setCallState] = useState<'calling' | 'connected' | 'ended'>('calling');
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCallState('calling');
      setSeconds(0);
      return;
    }

    // Auto connect after 2 seconds for a realistic smooth call experience
    const connectTimer = setTimeout(() => {
      setCallState('connected');
    }, 2200);

    return () => clearTimeout(connectTimer);
  }, [isOpen]);

  useEffect(() => {
    let interval: any = null;
    if (callState === 'connected') {
      interval = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  if (!isOpen) return null;

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    setCallState('ended');
    setTimeout(() => {
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-md h-[550px] rounded-3xl bg-slate-900 border border-purple-500/30 overflow-hidden shadow-2xl flex flex-col justify-between p-6">
        
        {/* Background Visual Effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/30 via-slate-950/80 to-slate-950 pointer-events-none" />
        {callType === 'video' && !isVideoOff && (
          <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-purple-600 via-transparent to-transparent animate-pulse" />
        )}

        {/* Top Info */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[11px] font-semibold text-purple-300">
            <ShieldCheck size={13} className="text-emerald-400" />
            <span>PANEZAI End-to-End Encrypted</span>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">
            {callState === 'connected' ? formatDuration(seconds) : 'Connecting...'}
          </span>
        </div>

        {/* Middle Caller Avatar & Status */}
        <div className="relative z-10 text-center space-y-4 my-auto">
          <div className="relative inline-block">
            {callState === 'calling' && (
              <span className="absolute -inset-4 rounded-full border-2 border-purple-500/40 animate-ping" />
            )}
            <img
              src={user.avatar}
              alt={user.displayName}
              className="w-28 h-28 rounded-full object-cover border-4 border-purple-500/50 shadow-xl shadow-purple-600/30 mx-auto"
            />
            {user.verified && (
              <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold border-2 border-slate-900">
                ✓
              </span>
            )}
          </div>

          <div>
            <h3 className="text-xl font-black text-white">{user.displayName}</h3>
            <p className="text-xs text-purple-300 font-semibold mt-0.5">@{user.username}</p>
            <p className="text-xs text-slate-400 mt-2">
              {callState === 'calling' ? `Ringing ${callType === 'video' ? 'Video' : 'Voice'} Call...` : callState === 'connected' ? 'Connected • HD Audio' : 'Call Ended'}
            </p>
          </div>

          {/* Voice Wave Animation when Connected */}
          {callState === 'connected' && (
            <div className="flex items-center justify-center gap-1.5 h-8">
              {[40, 75, 100, 60, 90, 45, 80, 50, 70].map((h, i) => (
                <div
                  key={i}
                  className="w-1 bg-gradient-to-t from-purple-500 to-pink-400 rounded-full animate-pulse"
                  style={{
                    height: `${isMuted ? 10 : h}%`,
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: '0.8s'
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom Call Action Controls */}
        <div className="relative z-10 flex items-center justify-center gap-5 pt-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className={`p-4 rounded-full transition shadow-lg ${isMuted ? 'bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff size={22} /> : <Mic size={22} />}
          </button>

          {callType === 'video' && (
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-4 rounded-full transition shadow-lg ${isVideoOff ? 'bg-rose-600 text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
              title={isVideoOff ? 'Turn Camera On' : 'Turn Camera Off'}
            >
              {isVideoOff ? <VideoOff size={22} /> : <Video size={22} />}
            </button>
          )}

          <button
            onClick={handleEndCall}
            className="p-4 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-xl shadow-rose-600/40 transition hover:scale-105 active:scale-95"
            title="End Call"
          >
            <PhoneOff size={24} />
          </button>
        </div>

      </div>
    </div>
  );
}
