import React, { useState } from 'react';
import { 
  Search, Globe, ExternalLink, Sparkles, BookOpen, 
  RefreshCw, Copy, Check, MessageSquare, Volume2, ArrowRight, ShieldCheck 
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';

interface WebResearchStudioProps {
  token: string | null;
  onSendToChat: (query: string, summary: string) => void;
  onSpeak: (text: string) => void;
}

interface Source {
  title: string;
  url: string;
}

export default function WebResearchStudio({ token, onSendToChat, onSpeak }: WebResearchStudioProps) {
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{ summary: string; sources: Source[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const sampleQueries = [
    'Latest discoveries in James Webb Space Telescope 2026',
    'Pakistan renewable energy and solar policy updates',
    'Breakthroughs in CRISPR gene editing and clinical trials',
    'MDCAT 2026 syllabus changes and admission schedule'
  ];

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({ query: searchQuery })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Research failed.');

      setResult({
        summary: data.summary,
        sources: data.sources || []
      });
    } catch (err: any) {
      setError(err.message || 'Failed to complete web research.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-900/60 border border-cyan-500/40 text-cyan-200 text-xs font-bold">
            <Globe size={14} className="text-cyan-400" />
            <span>Page 8 • Live Grounded Intelligence</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Web Research & Knowledge Studio
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Harness real-time Google Search grounding to discover verified facts, peer-reviewed data, and live news with citations and direct sources.
          </p>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/80 border border-cyan-500/30 space-y-4 shadow-xl">
        <form onSubmit={(e) => { e.preventDefault(); handleSearch(query); }} className="relative flex items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter research topic, current news, science discovery, or company breakdown..."
            className="w-full pl-5 pr-32 py-4 rounded-2xl bg-slate-950 border border-cyan-500/40 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 shadow-inner"
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute right-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-cyan-600/30"
          >
            {isLoading ? <RefreshCw size={14} className="animate-spin" /> : <Search size={14} />}
            <span>Research</span>
          </button>
        </form>

        {/* Preset Sample Queries */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-slate-400">Popular Queries:</span>
          {sampleQueries.map((sq, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setQuery(sq); handleSearch(sq); }}
              className="px-2.5 py-1 rounded-xl bg-slate-950 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-500/30 text-[11px] text-slate-300 transition"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="p-12 rounded-3xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <RefreshCw size={36} className="animate-spin text-cyan-400 mx-auto" />
          <h3 className="text-sm font-bold text-white">Synthesizing live Google search results...</h3>
          <p className="text-xs text-slate-400">Extracting verified sources, fact-checking citations, and formatting summary.</p>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs">
          ⚠️ {error}
        </div>
      )}

      {/* Research Results */}
      {result && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* Main Synthesis Card */}
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/5 pb-4">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-cyan-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Verified Intelligence Summary</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSpeak(result.summary)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Volume2 size={13} />
                  <span>Read Aloud</span>
                </button>
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  onClick={() => onSendToChat(query, result.summary)}
                  className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
                >
                  <MessageSquare size={13} />
                  <span>Discuss in Chat</span>
                </button>
              </div>
            </div>

            <div className="text-sm text-slate-200 leading-relaxed font-sans whitespace-pre-line space-y-2">
              {result.summary}
            </div>
          </div>

          {/* Cited Web Sources Grid */}
          {result.sources.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Globe size={14} className="text-cyan-400" />
                <span>Cited Web Sources ({result.sources.length})</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {result.sources.map((source, i) => (
                  <a
                    key={i}
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3.5 rounded-2xl bg-slate-900/60 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/40 transition flex items-center justify-between gap-3 group"
                  >
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-bold text-white group-hover:text-cyan-300 transition truncate">
                        {source.title || 'Source Citation'}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">{source.url}</p>
                    </div>
                    <ExternalLink size={13} className="text-slate-500 group-hover:text-cyan-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
