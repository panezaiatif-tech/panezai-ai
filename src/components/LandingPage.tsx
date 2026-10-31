import React, { useState } from 'react';
import { Sparkles, ArrowRight, Brain, Code, PenTool, Search, MessageSquare, Mic, FileText, Image, Shield, Users, Mail, Lock, Globe, AudioLines, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';
import PanezaiLogo from './PanezaiLogo';
import CreatorBadge from './CreatorBadge';

interface LandingPageProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export default function LandingPage({ onLoginSuccess }: LandingPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState('panezaiatif@gmail.com');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isForgot 
        ? '/api/auth/reset-password'
        : isLogin 
          ? '/api/auth/login' 
          : '/api/auth/register';

      const body = isForgot 
        ? { email, newPassword: password }
        : isLogin 
          ? { email, password } 
          : { email, password, name };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Operation failed');
      }

      if (isForgot) {
        setIsForgot(false);
        setIsLogin(true);
        setError('Password has been reset successfully. Please log in.');
      } else if (isLogin) {
        onLoginSuccess(data.token, data.user);
      } else {
        // Registered successfully, auto-login
        setIsLogin(true);
        setPassword('');
        setError('Account created! Please log in with your credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'Connection failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    // Elegant simulation of Google authentication popup
    setLoading(true);
    setTimeout(() => {
      onLoginSuccess('panezaiatif@gmail.com', {
        email: 'panezaiatif@gmail.com',
        name: 'Atif Panezai',
        profilePic: 'avatar_futuristic',
        responseStyle: 'professional',
        language: 'English',
        theme: 'dark',
        voice: 'Zephyr',
        notifications: true,
        stats: {
          totalChats: 2,
          totalMessages: 6,
          filesAnalyzed: 1,
          imagesCreated: 1
        }
      });
      setLoading(false);
    }, 800);
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden flex flex-col justify-between">
      {/* Dynamic Animated AI Synapses Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full ai-glow-1 blur-[120px]" />
        <div className="absolute bottom-1/3 right-1/4 w-[600px] h-[600px] rounded-full ai-glow-2 blur-[150px]" />
        
        {/* Futuristic Grid Line overlays */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#020617_100%)] bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* Header Bar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center border-b border-white/5 bg-slate-950/20 backdrop-blur-md">
        <PanezaiLogo size="md" />
        <div className="flex items-center gap-4">
          <a href="#features" className="text-xs text-slate-400 hover:text-white transition font-medium hidden sm:inline-block">Features</a>
          <a href="#auth-section" className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold tracking-wide transition">
            Access System
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-10 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center flex-grow">
        
        {/* Hero Copy (Left side) */}
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-600/15 border border-purple-500/35 text-purple-300 text-xs font-bold shadow-sm">
            <Sparkles size={14} className="animate-pulse text-purple-400" />
            Next-Generation Multimodal AI & 3D Interactive Science Lab
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            PANEZAI AI
            <span className="block mt-2 text-2xl md:text-3xl lg:text-4xl font-semibold bg-gradient-to-r from-purple-300 via-fuchsia-200 to-indigo-300 bg-clip-text text-transparent italic font-serif">
              "Your AI. Your Ideas. Your Future."
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
            State-of-the-art multimodal AI featuring instant voice conversation, interactive 3D science simulations (Heart, Brain, Cells, DNA, Physics, Astronomy), Veo 3 video, Lyria music generation, and comprehensive MDCAT / ECAT test preparation.
          </p>

          {/* Official Visual Graphic Feature */}
          <div className="relative group max-w-lg mx-auto lg:mx-0 my-4 rounded-2xl overflow-hidden border border-purple-500/30 bg-slate-900/60 shadow-2xl shadow-purple-950/40">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
            <div className="relative flex flex-col sm:flex-row items-center gap-4 p-3 bg-slate-950/80 rounded-2xl backdrop-blur-xl">
              <div className="relative w-full sm:w-44 h-44 shrink-0 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                <img 
                  src="/panezai-hero.png" 
                  alt="PANEZAI AI - Next-Generation AI Assistant created by Atif Panezai" 
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[9px] font-bold text-purple-300 border border-purple-500/40">
                  Official Visual
                </span>
              </div>
              <div className="text-left space-y-1.5 p-1 flex-1">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  PANEZAI AI — Official Platform
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Created by <strong>ATIF PANEZAI FROM KHANOZAI</strong>. Next-generation multimodal AI with live voice, interactive 3D science labs, and creative engines.
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-medium border border-purple-500/30">3D Science Lab</span>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-medium border border-indigo-500/30">9-Voice Assistant</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-medium border border-emerald-500/30">Rs. 100 Recharge</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <a 
              href="#auth-section" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-lg shadow-purple-900/40 transition duration-300"
            >
              Start Experience <ArrowRight size={16} className="stroke-[3]" />
            </a>
            <a 
              href="#features" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white/5 border border-purple-500/30 hover:bg-purple-600/10 hover:border-purple-400 text-sm font-bold text-purple-200 tracking-wide flex items-center justify-center transition"
            >
              Explore Capabilities
            </a>
          </div>

          {/* Quick Metrics display */}
          <div className="grid grid-cols-4 gap-4 pt-4 border-t border-white/5 max-w-lg mx-auto lg:mx-0">
            <div>
              <div className="text-xl font-bold text-white">3D Lab</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">Science & Anatomy</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Live Voice</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">9 AI Voices</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Veo 3</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">AI Video</div>
            </div>
            <div>
              <div className="text-xl font-bold text-white">Rs. 100</div>
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">Easypaisa / Jazz</div>
            </div>
          </div>
        </div>

        {/* Beautiful Auth Panel (Right side) */}
        <div id="auth-section" className="lg:col-span-5 w-full max-w-md mx-auto relative">
          <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 opacity-20 blur-lg" />
          
          <div className="relative rounded-2xl bg-slate-900/80 backdrop-blur-xl border border-white/10 p-8 shadow-2xl">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-white">
                {isForgot ? 'Reset Password' : isLogin ? 'Sign In to PANEZAI' : 'Create AI Account'}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {isForgot 
                  ? 'Enter details to change secure password' 
                  : isLogin 
                    ? 'Welcome back! Log in to access your dashboard' 
                    : 'Get started with next-gen smart assistance'}
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs text-center font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && !isForgot && (
                <div>
                  <label className="block text-[11px] text-slate-400 font-medium tracking-wide uppercase mb-1.5">Full Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3 text-slate-500"><Users size={16} /></span>
                    <input 
                      type="text" 
                      placeholder="Atif Panezai"
                      value={name} 
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" 
                      required
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] text-slate-400 font-medium tracking-wide uppercase mb-1.5">Email Address</label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500"><Mail size={16} /></span>
                  <input 
                    type="email" 
                    placeholder="panezaiatif@gmail.com"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" 
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 font-medium tracking-wide uppercase mb-1.5">
                  {isForgot ? 'New Password' : 'Password'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-slate-500"><Lock size={16} /></span>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition" 
                    required
                  />
                </div>
              </div>

              {!isForgot && isLogin && (
                <div className="text-right">
                  <button 
                    type="button" 
                    onClick={() => { setIsForgot(true); setError(''); }}
                    className="text-[10px] text-indigo-400 hover:underline hover:text-indigo-300 font-medium"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-xs font-bold tracking-wide shadow-lg transition duration-200 flex items-center justify-center gap-2"
              >
                {loading ? 'Processing Securely...' : isForgot ? 'Update Password' : isLogin ? 'Access App' : 'Create Account'}
              </button>
            </form>

            <div className="relative my-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/5" /></div>
              <span className="relative px-3 bg-slate-900 text-[10px] text-slate-500 font-bold uppercase tracking-widest">Or Connect With</span>
            </div>

            {/* Google OAuth Simulation button */}
            <button 
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-white font-semibold transition flex items-center justify-center gap-3"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
              </svg>
              Google Authentication
            </button>

            {/* Switch authentication action */}
            <div className="mt-6 text-center text-xs text-slate-400 font-medium">
              {isForgot ? (
                <button type="button" onClick={() => { setIsForgot(false); setIsLogin(true); setError(''); }} className="text-indigo-400 hover:underline">
                  Back to Sign In
                </button>
              ) : isLogin ? (
                <>
                  New to PANEZAI?{' '}
                  <button type="button" onClick={() => { setIsLogin(false); setError(''); }} className="text-indigo-400 hover:underline">
                    Create Account
                  </button>
                </>
              ) : (
                <>
                  Already registered?{' '}
                  <button type="button" onClick={() => { setIsLogin(true); setError(''); }} className="text-indigo-400 hover:underline">
                    Sign In
                  </button>
                </>
              )}
            </div>

            {/* Quick-fill button */}
            <div className="mt-4 p-2 rounded-lg bg-slate-950/40 border border-indigo-500/10 text-[10px] text-slate-400 text-center">
              💡 Demopass: <span className="text-indigo-400 font-bold">panezaiatif@gmail.com</span> / <span className="text-indigo-400 font-bold">password123</span>
            </div>
          </div>
        </div>
      </main>

      {/* Feature section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16 md:py-24 border-t border-white/5">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Empowered with Unprecedented AI
          </h2>
          <p className="mt-4 text-sm text-slate-400 leading-relaxed">
            PANEZAI AI unifies core productivity, creativity, coding, education, and analytical features in an elegant, lightning-fast dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          
          {/* Card 1 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 text-indigo-400">
              <MessageSquare size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Conversational AI Chat</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seamless multi-turn chats with response regeneration, message editing, thumbs feedback, and custom response styling.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0 text-purple-400">
              <Brain size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Smart Study Assistant</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Step-by-step solutions, explanations, active quizzes, and practice MCQs across multiple science, English, and technical subjects.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400">
              <Code size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Advanced Coding Mode</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Code generation, line-by-line explaining, instant debugging, conversions, and optimized styling scripts.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center shrink-0 text-pink-400">
              <Image size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Creative Image Creator</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Convert rich textual descriptions into beautiful artistic base64 images natively displayed in your active workspace.
              </p>
            </div>
          </div>

          {/* Card 5 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400">
              <FileText size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">File Intelligence Analyzer</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Upload PDFs, DOCX, TXT, CSV, or spreadsheets to summarize complex paragraphs, evaluate data tables, or generate reports.
              </p>
            </div>
          </div>

          {/* Card 6 */}
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-indigo-500/20 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0 text-sky-400">
              <Globe size={22} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white mb-2">Web Grounded Search</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Activate real-time Google Search integration to discover current online trends, complete with detailed sources and references.
              </p>
            </div>
          </div>

          {/* Card 7: 3D Interactive Science Lab */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900/40 via-slate-900/40 to-indigo-900/30 border border-purple-500/40 hover:border-purple-400/60 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 text-purple-300">
              <GraduationCap size={22} className="text-purple-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-bold text-white">Interactive 3D Science Lab</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-600 text-white uppercase tracking-wider">3D Anatomy</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Realistic 3D human anatomy (Heart, Brain, Eye, Kidneys, Skeleton), Cell Biology (Mitosis, Meiosis, DNA), Physics, Astronomy, and Chemistry with 360° orbit, exploded views, cross-sections, and interactive quizzes.
              </p>
            </div>
          </div>

          {/* Card 8: Audio Transcription (gemini-3.5-transcribe) */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-900/30 via-slate-900/40 to-purple-900/20 border border-indigo-500/30 hover:border-indigo-400/50 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center shrink-0 text-indigo-300">
              <AudioLines size={22} className="text-indigo-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-bold text-white">Audio Transcription Studio</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-indigo-500 text-white uppercase tracking-wider">gemini-3.5-transcribe</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Input live voice via microphone with animated audio waveforms or upload audio files to convert speech into high-accuracy structured text and summaries.
              </p>
            </div>
          </div>

          {/* Card 9: 9-Voice AI Conversation Assistant */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-900/40 via-slate-900/40 to-indigo-900/30 border border-purple-500/40 hover:border-purple-400/60 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 text-purple-300">
              <span className="text-xl">🎙️</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-bold text-white">9 AI Voice Assistant</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-600 text-white uppercase tracking-wider">9 Personalities</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Audition & switch between 9 lifelike voices (young boy, teen, deep man, elderly, adult woman, etc.) with real-time continuous speech, animated AI orb, and voice commands.
              </p>
            </div>
          </div>

          {/* Card 10: Rs. 100 Instant Recharge */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-900/30 via-slate-900/40 to-teal-900/20 border border-emerald-500/30 hover:border-emerald-400/50 hover:bg-white/10 transition duration-300 flex gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0 text-emerald-300">
              <span className="text-xl">💳</span>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-sm font-bold text-white">Rs. 100 Fast Recharge</h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-600 text-white uppercase tracking-wider">Instant</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Easypaisa, JazzCash, SadaPay, NayaPay & Raast integration settling directly to verified merchant account of <strong>ATIF PANEZAI FROM KHANOZAI</strong>.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-8 border-t border-white/5 text-center text-slate-500 text-xs">
        <div className="max-w-xl mx-auto mb-6 text-left">
          <CreatorBadge variant="card" />
        </div>
        <p>© 2026 PANEZAI AI. Designed with absolute precision. All rights reserved.</p>
        <p className="mt-2 text-[11px] font-bold text-indigo-400 tracking-wider uppercase">
          PANEZAI AI was created by ATIF PANEZAI FROM KHANOZAI.
        </p>
        <div className="flex justify-center gap-6 mt-4">
          <a href="#" className="hover:text-slate-300">Privacy Policy</a>
          <a href="#" className="hover:text-slate-300">Terms of Service</a>
          <a href="#" className="hover:text-slate-300">Security Architecture</a>
        </div>
      </footer>
    </div>
  );
}
