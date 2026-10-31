import React, { useState } from 'react';
import { 
  Code, Play, Copy, Check, Sparkles, Terminal, 
  Layout, RefreshCw, Bug, FileCode, CheckCircle2, AlertCircle, ArrowRight 
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';

interface CodingStudioProps {
  token: string | null;
  onSendToChat?: (code: string) => void;
}

export default function CodingStudio({ token, onSendToChat }: CodingStudioProps) {
  const [language, setLanguage] = useState<'html' | 'javascript' | 'python' | 'react' | 'sql'>('html');
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'analysis'>('editor');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  // Sample starter code
  const [code, setCode] = useState<string>(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>PANEZAI Super Web Preview</title>
  <style>
    body {
      margin: 0;
      padding: 40px;
      background: linear-gradient(135deg, #090414 0%, #170d2c 100%);
      color: #ffffff;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      text-align: center;
    }
    .card {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(168, 85, 247, 0.3);
      border-radius: 24px;
      padding: 32px;
      max-width: 480px;
      margin: 0 auto;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    }
    h1 {
      color: #c084fc;
      margin-top: 0;
    }
    .badge {
      display: inline-block;
      padding: 6px 14px;
      background: #7c3aed;
      color: white;
      border-radius: 20px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    button {
      margin-top: 20px;
      padding: 12px 24px;
      background: linear-gradient(to right, #9333ea, #6366f1);
      border: none;
      border-radius: 12px;
      color: white;
      font-weight: bold;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">Created with PANEZAI AI</div>
    <h1>Next-Gen Website</h1>
    <p>This interactive component was rendered live in the PANEZAI AI Coding Sandbox.</p>
    <button onclick="alert('PANEZAI AI - Code executed successfully!')">Click To Test</button>
  </div>
</body>
</html>`);

  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          message: `Write high-quality, production-ready ${language} code for: "${prompt}".
IMPORTANT: Return ONLY the raw code inside a single standard markdown code block. Do not add markdown introductory text or meta commentary.`
        })
      });

      const data = await res.json();
      if (res.ok && data.reply) {
        // Extract code block
        const codeMatch = data.reply.match(/```(?:[a-z]+)?\n([\s\S]*?)```/);
        const extracted = codeMatch ? codeMatch[1] : data.reply;
        setCode(extracted.trim());
        if (language === 'html') setActiveTab('preview');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnalyzeCode = async () => {
    setIsAnalyzing(true);
    setActiveTab('analysis');
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/code/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          code,
          language
        })
      });

      const data = await res.json();
      if (res.ok) {
        setAnalysisResult(data.analysis);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-indigo-950/60 border border-emerald-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-500/40 text-emerald-200 text-xs font-bold">
            <Code size={14} className="text-emerald-400" />
            <span>Page 10 • Developer Workspace & Website Builder</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PANEZAI AI Coding & Web Sandbox
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Generate clean algorithms, responsive HTML/CSS/JavaScript websites, React templates, and Python scripts. Preview interactive components live in the sandbox.
          </p>
        </div>
      </div>

      {/* Code Generation Prompt Bar */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/80 border border-emerald-500/30 space-y-4 shadow-xl">
        <form onSubmit={handleGenerateCode} className="relative flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full sm:w-44 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-bold uppercase"
            >
              <option value="html">HTML / CSS / JS</option>
              <option value="react">React Component</option>
              <option value="javascript">JavaScript / Node</option>
              <option value="python">Python Script</option>
              <option value="sql">SQL Query</option>
            </select>
          </div>

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to build (e.g., 'Modern glassmorphism pricing table with 3 tiers')..."
            className="flex-1 w-full px-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 shadow-inner"
          />

          <button
            type="submit"
            disabled={isGenerating || !prompt.trim()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 shrink-0"
          >
            {isGenerating ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            <span>{isGenerating ? 'Synthesizing...' : 'Generate'}</span>
          </button>
        </form>
      </div>

      {/* Editor & Preview Workspace */}
      <div className="rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
        {/* Workspace Toolbar */}
        <div className="p-3 bg-slate-950 border-b border-white/5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'editor' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileCode size={14} />
              <span>Source Editor</span>
            </button>

            {language === 'html' && (
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'preview' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layout size={14} />
                <span>Live Website Preview</span>
              </button>
            )}

            <button
              onClick={handleAnalyzeCode}
              disabled={isAnalyzing}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'analysis' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {isAnalyzing ? <RefreshCw size={14} className="animate-spin" /> : <Bug size={14} />}
              <span>Diagnose & Debug</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 hover:text-white transition flex items-center gap-1.5"
            >
              {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        {/* Workspace Panels */}
        <div className="min-h-[420px] flex-1">
          {activeTab === 'editor' && (
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="w-full h-[420px] p-5 bg-slate-950 font-mono text-xs sm:text-sm text-emerald-300 focus:outline-none resize-none leading-relaxed"
            />
          )}

          {activeTab === 'preview' && language === 'html' && (
            <iframe
              srcDoc={code}
              title="PANEZAI Sandbox Preview"
              sandbox="allow-scripts allow-modals"
              className="w-full h-[420px] bg-white border-0"
            />
          )}

          {activeTab === 'analysis' && (
            <div className="p-6 bg-slate-950 min-h-[420px] space-y-4 text-xs">
              {isAnalyzing ? (
                <div className="text-center py-16 space-y-2">
                  <RefreshCw size={28} className="animate-spin text-purple-400 mx-auto" />
                  <p className="text-slate-400">Evaluating AST, runtime complexity, and safety checks...</p>
                </div>
              ) : analysisResult ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 font-bold text-white text-sm">
                    {analysisResult.isValid ? (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 size={16} /> Syntax Valid
                      </span>
                    ) : (
                      <span className="text-rose-400 flex items-center gap-1.5">
                        <AlertCircle size={16} /> Issues Detected
                      </span>
                    )}
                    <span className="text-slate-500">• Complexity: {analysisResult.complexity || 'O(1)'}</span>
                  </div>

                  {analysisResult.simulatedOutput && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-purple-300">
                      <span className="text-slate-500 block mb-1 font-bold">Simulated Output:</span>
                      {analysisResult.simulatedOutput}
                    </div>
                  )}

                  {analysisResult.errors?.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 space-y-1">
                      <span className="font-bold block text-rose-200">Warnings & Bugs:</span>
                      {analysisResult.errors.map((err: string, i: number) => (
                        <p key={i}>• {err}</p>
                      ))}
                    </div>
                  )}

                  {analysisResult.optimizations?.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 space-y-1">
                      <span className="font-bold block text-indigo-200">Recommended Optimizations:</span>
                      {analysisResult.optimizations.map((opt: string, i: number) => (
                        <p key={i}>• {opt}</p>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-slate-500 text-center py-12">Click "Diagnose & Debug" to inspect this script.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
