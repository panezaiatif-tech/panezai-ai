import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, Square, Play, Pause, Upload, FileAudio, Copy, Check, 
  Download, ArrowRight, Volume2, Sparkles, RefreshCw, Trash2, 
  Info, AlertCircle, Waves, Languages, FileText
} from 'lucide-react';
import PanezaiLogo from './PanezaiLogo';

interface TranscribeStudioProps {
  token: string | null;
  onSendToChat?: (transcript: string) => void;
}

export default function TranscribeStudio({ token, onSendToChat }: TranscribeStudioProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordDuration, setRecordDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  // TTS playback
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const [ttsAudio, setTtsAudio] = useState<HTMLAudioElement | null>(null);

  // Refs for recording & audio visualizer
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopRecordingCleanup();
      if (ttsAudio) {
        ttsAudio.pause();
      }
    };
  }, []);

  const stopRecordingCleanup = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
    }
  };

  // Start microphone recording with live waveform visualizer
  const handleStartRecording = async () => {
    setErrorMessage(null);
    setAudioBlob(null);
    setAudioUrl(null);
    setFileName(null);
    setRecordDuration(0);
    audioChunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup Web Audio API Analyser for real-time waveform
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioContextRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Setup MediaRecorder
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
          ? 'audio/webm'
          : 'audio/mp4';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const finalBlob = new Blob(audioChunksRef.current, { type: mimeType });
        setAudioBlob(finalBlob);
        setAudioUrl(URL.createObjectURL(finalBlob));
        setFileName('Microphone_Recording.webm');
        stream.getTracks().forEach(t => t.stop());
      };

      mediaRecorder.start(250);
      setIsRecording(true);
      setIsPaused(false);

      // Start duration timer
      timerIntervalRef.current = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);

      // Start visualizer animation loop
      drawWaveform();

    } catch (err: any) {
      console.error('Microphone error:', err);
      setErrorMessage(
        err.name === 'NotAllowedError'
          ? 'Microphone permission denied. Please allow microphone access in your browser.'
          : 'Could not access microphone: ' + (err.message || 'Unknown device error.')
      );
    }
  };

  const drawWaveform = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animationFrameRef.current = requestAnimationFrame(render);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height * 0.9;
        
        // Gradient from cyan to purple to fuchsia
        const grad = ctx.createLinearGradient(0, canvas.height, 0, 0);
        grad.addColorStop(0, '#6366f1');
        grad.addColorStop(0.5, '#a855f7');
        grad.addColorStop(1, '#ec4899');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(x, (canvas.height - barHeight) / 2, barWidth - 1, Math.max(barHeight, 4), 2);
        ctx.fill();

        x += barWidth + 1;
      }
    };

    render();
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const handleTogglePause = () => {
    if (!mediaRecorderRef.current) return;
    if (isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerIntervalRef.current = setInterval(() => {
        setRecordDuration(prev => prev + 1);
      }, 1000);
    } else {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
  };

  // Handle local file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setFileName(file.name);
    setAudioBlob(file);
    setAudioUrl(URL.createObjectURL(file));
    setRecordDuration(0);
  };

  // Trigger Gemini-3.5-transcribe model API
  const handleTranscribeAudio = async () => {
    if (!audioBlob) {
      setErrorMessage('Please record your voice with the microphone or upload an audio file first.');
      return;
    }

    setIsTranscribing(true);
    setErrorMessage(null);

    try {
      // Convert blob to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);

      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        const mimeType = audioBlob.type || 'audio/webm';

        const res = await fetch('/api/voice/transcribe', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
          },
          body: JSON.stringify({
            base64Audio: base64Data,
            mimeType: mimeType
          })
        });

        const data = await res.json();
        if (res.ok && data.text) {
          setTranscription(data.text);
        } else {
          throw new Error(data.error || 'Audio transcription failed. Please verify that your audio contains clear speech.');
        }
        setIsTranscribing(false);
      };

      reader.onerror = () => {
        throw new Error('Failed to read audio data from device.');
      };

    } catch (err: any) {
      console.error('Transcription error:', err);
      setErrorMessage(err.message || 'Speech transcription failed.');
      setIsTranscribing(false);
    }
  };

  // Sample quick test
  const handleLoadSample = (sampleText: string) => {
    setTranscription(sampleText);
    setFileName('Sample_Audio_Voice_Note.mp3');
    setErrorMessage(null);
  };

  const handleCopyTranscript = () => {
    if (!transcription) return;
    navigator.clipboard.writeText(transcription);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!transcription) return;
    const blob = new Blob([transcription], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `PANEZAI_Transcription_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Play text using PANEZAI AI TTS
  const handleTTS = async () => {
    if (!transcription) return;

    if (isPlayingTTS && ttsAudio) {
      ttsAudio.pause();
      setIsPlayingTTS(false);
      return;
    }

    try {
      const res = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({ text: transcription })
      });
      const data = await res.json();
      if (res.ok && data.audioData) {
        const audio = new Audio(`data:audio/wav;base64,${data.audioData}`);
        setTtsAudio(audio);
        setIsPlayingTTS(true);
        audio.play();
        audio.onended = () => setIsPlayingTTS(false);
      } else {
        throw new Error('TTS audio unavailable');
      }
    } catch (e) {
      if (window.speechSynthesis) {
        const clean = transcription.slice(0, 400);
        const utt = new SpeechSynthesisUtterance(clean);
        setIsPlayingTTS(true);
        utt.onend = () => setIsPlayingTTS(false);
        utt.onerror = () => setIsPlayingTTS(false);
        window.speechSynthesis.speak(utt);
      }
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const wordCount = transcription ? transcription.trim().split(/\s+/).length : 0;
  const charCount = transcription ? transcription.length : 0;

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto">
      {/* Studio Header */}
      <div className="p-6 border-b border-purple-500/20 bg-slate-900/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 via-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/25">
            <Mic className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black text-white tracking-tight">Audio Transcription Studio</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
                gemini-3.5-transcribe
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Input voice with your microphone or upload audio files to transcribe with high-accuracy AI.
            </p>
          </div>
        </div>

        {/* Action quick badge */}
        <div className="flex items-center gap-2">
          <PanezaiLogo variant="badge" size="sm" />
        </div>
      </div>

      {/* Main Studio Body */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 space-y-6">
        
        {/* Error Notification */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-3 shadow-lg">
            <AlertCircle size={18} className="text-rose-400 shrink-0" />
            <span className="flex-1 font-medium">{errorMessage}</span>
            <button onClick={() => setErrorMessage(null)} className="text-rose-400 hover:text-white">✕</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT COLUMN: AUDIO INPUT & MICROPHONE (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Microphone Recording Card */}
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/20 backdrop-blur-xl shadow-xl flex flex-col items-center text-center relative overflow-hidden">
              
              {/* Radial glow when active */}
              {isRecording && (
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-600/15 to-purple-600/10 pointer-events-none animate-pulse" />
              )}

              <div className="flex items-center justify-between w-full mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${isRecording ? (isPaused ? 'bg-amber-400' : 'bg-rose-500 animate-ping') : 'bg-slate-600'}`} />
                  {isRecording ? (isPaused ? 'Recording Paused' : 'Live Recording') : 'Microphone Ready'}
                </span>
                
                <span className="font-mono text-sm font-bold text-purple-300 px-2.5 py-1 rounded-xl bg-purple-950/60 border border-purple-500/30">
                  {formatTimer(recordDuration)}
                </span>
              </div>

              {/* Waveform Canvas */}
              <div className="w-full h-24 bg-slate-950/80 rounded-2xl border border-slate-800 flex items-center justify-center p-2 mb-6 relative overflow-hidden">
                <canvas 
                  ref={canvasRef} 
                  width={340} 
                  height={90} 
                  className="w-full h-full"
                />
                {!isRecording && (
                  <div className="absolute inset-0 flex items-center justify-center gap-1 text-slate-600 text-xs font-semibold">
                    <Waves size={16} />
                    <span>Tap record and speak into your microphone</span>
                  </div>
                )}
              </div>

              {/* Central Mic Button */}
              <div className="flex items-center justify-center gap-4 mb-4">
                {!isRecording ? (
                  <button
                    onClick={handleStartRecording}
                    className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white flex flex-col items-center justify-center shadow-xl shadow-purple-600/30 hover:scale-105 active:scale-95 transition-all group"
                    title="Start Recording"
                  >
                    <Mic size={32} className="group-hover:scale-110 transition-transform" />
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleTogglePause}
                      className="w-12 h-12 rounded-full bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 flex items-center justify-center transition"
                      title={isPaused ? "Resume" : "Pause"}
                    >
                      {isPaused ? <Play size={20} /> : <Pause size={20} />}
                    </button>
                    <button
                      onClick={handleStopRecording}
                      className="w-20 h-20 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex flex-col items-center justify-center shadow-xl shadow-rose-600/30 hover:scale-105 active:scale-95 transition-all"
                      title="Stop Recording"
                    >
                      <Square size={28} />
                    </button>
                  </div>
                )}
              </div>

              <span className="text-xs font-medium text-slate-300 mb-1">
                {isRecording 
                  ? (isPaused ? 'Click play to resume speaking' : 'Listening... Speak clearly into microphone') 
                  : 'Click the microphone to start recording'}
              </span>
              <span className="text-[10px] text-slate-400">
                PANEZAI AI uses modern Gemini 3.5 audio processing
              </span>

              {/* Audio Playback if recorded */}
              {audioUrl && (
                <div className="w-full mt-5 pt-4 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs text-purple-300">
                    <span className="font-semibold truncate max-w-[200px]">{fileName}</span>
                    <button 
                      onClick={() => { setAudioBlob(null); setAudioUrl(null); setFileName(null); }}
                      className="text-slate-400 hover:text-rose-400 text-[11px] flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Clear
                    </button>
                  </div>
                  <audio src={audioUrl} controls className="w-full h-8 rounded-lg" />
                </div>
              )}
            </div>

            {/* File Upload Option */}
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Upload size={14} className="text-indigo-400" /> Or Upload Audio File
                </span>
                <span className="text-[10px] text-slate-400 font-medium">MP3, WAV, M4A, WEBM</span>
              </div>

              <input 
                ref={fileInputRef}
                type="file" 
                accept="audio/*" 
                onChange={handleFileUpload} 
                className="hidden" 
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-4 px-4 rounded-2xl border-2 border-dashed border-slate-800 hover:border-purple-500/40 bg-slate-950/40 hover:bg-slate-950/80 text-slate-400 hover:text-white flex flex-col items-center justify-center gap-1.5 transition duration-200"
              >
                <FileAudio size={24} className="text-purple-400" />
                <span className="text-xs font-bold text-slate-300">Choose Audio File from Device</span>
                <span className="text-[10px] text-slate-400">Supports recordings, meetings, voice notes, and lectures</span>
              </button>
            </div>

            {/* Quick Demo Pre-sets */}
            <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/20 space-y-2">
              <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider block">
                Quick Sample Audio (No mic needed to test):
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleLoadSample("PANEZAI AI is a next-generation multimodal assistant built by Atif Panezai from Khanozai. It delivers instant AI chat, real-time voice, video generation, and seamless social messaging.")}
                  className="px-2.5 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-800/60 border border-purple-500/30 text-[11px] font-semibold text-purple-200 transition"
                >
                  🚀 PANEZAI AI Intro
                </button>
                <button
                  onClick={() => handleLoadSample("Wa Alaikum Assalam! Today we are discussing exam preparation for MDCAT Biology and ECAT Physics. Make sure to solve previous years' MCQs and focus on conceptual clarity.")}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-500/30 text-[11px] font-semibold text-indigo-200 transition"
                >
                  📚 Lecture Note
                </button>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              onClick={handleTranscribeAudio}
              disabled={!audioBlob || isTranscribing}
              className={`w-full py-3.5 px-4 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center gap-2 shadow-xl transition-all ${
                !audioBlob || isTranscribing
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white shadow-purple-600/30 hover:scale-[1.02] active:scale-[0.98]'
              }`}
            >
              {isTranscribing ? (
                <>
                  <RefreshCw size={18} className="animate-spin text-purple-300" />
                  <span>Transcribing with gemini-3.5-transcribe...</span>
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  <span>Transcribe Audio Now</span>
                </>
              )}
            </button>

          </div>

          {/* RIGHT COLUMN: TRANSCRIPTION RESULTS & ACTIONS (7 cols) */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            
            <div className="flex-1 p-6 rounded-3xl bg-slate-900/90 border border-purple-500/20 backdrop-blur-xl shadow-xl flex flex-col justify-between min-h-[460px]">
              
              {/* Results Top Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-purple-400" />
                  <h3 className="text-sm font-bold text-white">Transcribed Output</h3>
                  {transcription && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                      Complete
                    </span>
                  )}
                </div>

                {/* Metrics */}
                {transcription && (
                  <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
                    <span>{wordCount} words</span>
                    <span>•</span>
                    <span>{charCount} chars</span>
                  </div>
                )}
              </div>

              {/* Transcript Text Body */}
              <div className="flex-1 py-6 overflow-y-auto">
                {isTranscribing ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                    <div className="w-16 h-16 rounded-2xl bg-purple-600/20 border border-purple-500/40 flex items-center justify-center animate-spin">
                      <RefreshCw size={28} className="text-purple-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Analyzing Audio Stream...</h4>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm">
                        Feeding speech recording through Google Gemini-3.5-transcribe model for speech-to-text conversion.
                      </p>
                    </div>
                  </div>
                ) : transcription ? (
                  <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-sm leading-relaxed text-slate-100 whitespace-pre-wrap select-text font-sans selection:bg-purple-600 selection:text-white">
                    {transcription}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-16 text-slate-500">
                    <div className="w-14 h-14 rounded-2xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-center text-slate-400">
                      <Mic size={24} />
                    </div>
                    <div className="max-w-xs">
                      <p className="text-xs font-semibold text-slate-400">No transcription yet</p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Record voice or pick a file on the left, then click "Transcribe Audio Now" to generate high-accuracy text.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyTranscript}
                    disabled={!transcription}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      !transcription
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                    }`}
                  >
                    {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={handleDownloadTxt}
                    disabled={!transcription}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      !transcription
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700'
                    }`}
                  >
                    <Download size={14} />
                    <span>Download TXT</span>
                  </button>

                  <button
                    onClick={handleTTS}
                    disabled={!transcription}
                    className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      !transcription
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : isPlayingTTS
                          ? 'bg-purple-600 text-white'
                          : 'bg-purple-950/60 hover:bg-purple-900/80 text-purple-300 border border-purple-500/30'
                    }`}
                  >
                    <Volume2 size={14} />
                    <span>{isPlayingTTS ? 'Stop Reading' : 'Read Aloud'}</span>
                  </button>
                </div>

                {/* Send directly to AI Chat to summarize or rewrite */}
                {onSendToChat && (
                  <button
                    onClick={() => {
                      if (transcription) {
                        onSendToChat(transcription);
                      }
                    }}
                    disabled={!transcription}
                    className={`py-2 px-3.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                      !transcription
                        ? 'bg-slate-800/50 text-slate-600 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-md shadow-indigo-600/20'
                    }`}
                  >
                    <span>Analyze in AI Chat</span>
                    <ArrowRight size={14} />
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
