import React, { useState } from 'react';
import { 
  Languages, Volume2, Copy, Check, ArrowRightLeft, 
  Sparkles, RefreshCw, Mic, BookOpen, CheckCircle2 
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';

interface TranslationStudioProps {
  token: string | null;
  onSpeak: (text: string) => void;
}

export default function TranslationStudio({ token, onSpeak }: TranslationStudioProps) {
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Urdu');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [culturalNotes, setCulturalNotes] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [copied, setCopied] = useState(false);

  const supportedLanguages = [
    { code: 'en', name: 'English' },
    { code: 'ur', name: 'Urdu (اردو)' },
    { code: 'ps', name: 'Pashto (پښتو)' },
    { code: 'ar', name: 'Arabic (العربية)' },
    { code: 'es', name: 'Spanish (Español)' },
    { code: 'fr', name: 'French (Français)' },
    { code: 'de', name: 'German (Deutsch)' },
    { code: 'zh', name: 'Chinese (中文)' },
    { code: 'hi', name: 'Hindi (हिन्दी)' }
  ];

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    setIsTranslating(true);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('panezai_token')}`
        },
        body: JSON.stringify({
          text: inputText,
          sourceLang,
          targetLang
        })
      });

      const data = await res.json();
      if (res.ok) {
        setTranslatedText(data.translation || '');
        setPronunciation(data.pronunciation || '');
        setCulturalNotes(data.culturalNotes || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const swapLanguages = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    setInputText(translatedText);
    setTranslatedText(inputText);
  };

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard.writeText(translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-blue-950/60 via-slate-900 to-indigo-950/60 border border-blue-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-900/60 border border-blue-500/40 text-blue-200 text-xs font-bold">
            <Languages size={14} className="text-blue-400" />
            <span>Page 11 • Multilingual Translation & Cultural Nuance</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PANEZAI AI Language & Translation Hub
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Translate accurately between English, Urdu, Pashto, Arabic, and 9+ languages with Roman Urdu transliteration, grammar corrections, and natural spoken pronunciation.
          </p>
        </div>
      </div>

      {/* Language Selector Ribbon */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-slate-900 border border-slate-800">
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
        >
          {supportedLanguages.map(l => (
            <option key={l.code} value={l.name}>{l.name}</option>
          ))}
        </select>

        <button
          onClick={swapLanguages}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          title="Swap Languages"
        >
          <ArrowRightLeft size={16} />
        </button>

        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-white focus:outline-none focus:border-blue-500"
        >
          {supportedLanguages.map(l => (
            <option key={l.code} value={l.name}>{l.name}</option>
          ))}
        </select>
      </div>

      {/* Translation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Source Text Input */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-3">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Source: {sourceLang}</span>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Enter text in ${sourceLang} to translate...`}
              className="w-full h-44 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <span className="text-[10px] text-slate-500">{inputText.length} characters</span>
            <button
              onClick={() => handleTranslate()}
              disabled={isTranslating || !inputText.trim()}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-blue-600/30"
            >
              {isTranslating ? <RefreshCw size={13} className="animate-spin" /> : <Sparkles size={13} />}
              <span>Translate</span>
            </button>
          </div>
        </div>

        {/* Target Translation Output */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-blue-500/30 flex flex-col justify-between space-y-3 shadow-xl">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Translation: {targetLang}</span>
              {translatedText && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onSpeak(translatedText)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-purple-300"
                    title="Pronounce translation"
                  >
                    <Volume2 size={13} />
                  </button>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Copy translation"
                  >
                    {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                  </button>
                </div>
              )}
            </div>

            <div className="h-44 overflow-y-auto text-sm text-white font-medium leading-relaxed">
              {translatedText ? (
                <p>{translatedText}</p>
              ) : (
                <span className="text-slate-500 italic">Translated text will appear here...</span>
              )}
            </div>
          </div>

          {pronunciation && (
            <div className="pt-3 border-t border-white/5 text-xs text-blue-300 font-mono">
              <span className="text-[10px] text-slate-500 block uppercase">Pronunciation Guide:</span>
              "{pronunciation}"
            </div>
          )}
        </div>
      </div>

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
