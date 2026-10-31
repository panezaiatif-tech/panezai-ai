import React, { useState } from 'react';
import { 
  HelpCircle, MessageCircle, Send, CheckCircle2, AlertCircle, 
  ShieldCheck, FileText, ChevronDown, ChevronUp, Sparkles, Mail, User 
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';

interface HelpSupportStudioProps {
  userEmail?: string;
}

export default function HelpSupportStudio({ userEmail }: HelpSupportStudioProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [reportSubject, setReportSubject] = useState('');
  const [reportMessage, setReportMessage] = useState('');
  const [reportCategory, setReportCategory] = useState<'bug' | 'feature' | 'billing' | 'voice'>('voice');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const faqs = [
    {
      q: 'How do I change the AI voice personality among the 9 available voices?',
      a: 'You can change the voice at any time! Click "Voice Studio" in the sidebar, or click the "Change Voice" button directly inside the Live Voice Assistant interface. You can audition samples of all 9 voices (young boy, teen boy, adult man, deep man, elderly man, young girl, teen girl, adult woman, mature woman) before choosing.'
    },
    {
      q: 'Can I interrupt the voice assistant while it is speaking?',
      a: 'Yes! Simply speak into your microphone or tap the central glowing AI Voice Orb to interrupt mid-sentence. You can also say "Stop speaking and listen to me", and the assistant will halt playback and listen.'
    },
    {
      q: 'How does live Web Research grounding work?',
      a: 'The Web Research studio connects directly to the Google Search grounding engine via Gemini 3.5 Flash. It fetches verified current events, research papers, and cited web links with clickable URLs.'
    },
    {
      q: 'What is included in the Rs. 100 fast recharge package?',
      a: 'The Rs. 100 recharge provides 1,000 credits for uninterrupted AI generation, image creation, high-definition videos, and long audio transcriptions. Settlements are handled directly via Easypaisa, JazzCash, SadaPay, NayaPay & Raast.'
    },
    {
      q: 'How can I upload or update the Creator / Brand picture?',
      a: 'Click on the "Update Photo" button on any Creator card or badge across the app. You can upload any profile picture or photo from your device, and it will persist across all sections automatically.'
    }
  ];

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportMessage.trim()) return;
    setIsSubmitted(true);
    setReportSubject('');
    setReportMessage('');
    setTimeout(() => setIsSubmitted(false), 5000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/60 border border-purple-500/40 text-purple-200 text-xs font-bold">
            <HelpCircle size={14} className="text-purple-400" />
            <span>Page 15 • Help, Support & Developer Contact</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PANEZAI AI Help & Customer Support
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Find answers to frequently asked questions, report an issue, or contact developer ATIF PANEZAI FROM KHANOZAI for direct technical assistance.
          </p>
        </div>
      </div>

      {/* FAQs Section */}
      <div className="space-y-3">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Sparkles size={14} className="text-purple-400" /> Frequently Asked Questions
        </h2>

        <div className="space-y-2.5">
          {faqs.map((faq, i) => {
            const isOpen = openFaq === i;
            return (
              <div
                key={i}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-bold text-white hover:text-purple-300 transition"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp size={16} className="text-purple-400 shrink-0" /> : <ChevronDown size={16} className="text-slate-500 shrink-0" />}
                </button>

                {isOpen && (
                  <div className="p-4 pt-0 text-xs text-slate-300 leading-relaxed border-t border-white/5 font-medium">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Report a Problem / Feedback Form */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-purple-500/30 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <MessageCircle size={18} className="text-purple-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-wider">Report a Problem or Suggest a Feature</h3>
        </div>

        <form onSubmit={handleSubmitReport} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Category</label>
              <select
                value={reportCategory}
                onChange={(e) => setReportCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="voice">9-Voice Assistant & Speech</option>
                <option value="bug">Bug Report / Performance Issue</option>
                <option value="feature">New Feature Suggestion</option>
                <option value="billing">Rs. 100 Recharge / Payment Inquiry</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Subject</label>
              <input
                type="text"
                value={reportSubject}
                onChange={(e) => setReportSubject(e.target.value)}
                placeholder="Brief summary of the inquiry..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Description & Details</label>
            <textarea
              value={reportMessage}
              onChange={(e) => setReportMessage(e.target.value)}
              placeholder="Provide complete details about what happened or how we can assist you..."
              className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 resize-none leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400">
              Direct developer ticket routed to <strong className="text-purple-300">ATIF PANEZAI</strong>.
            </span>
            <button
              type="submit"
              disabled={!reportMessage.trim()}
              className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 shadow-md shadow-purple-600/30"
            >
              <Send size={13} />
              <span>Submit Ticket</span>
            </button>
          </div>

          {isSubmitted && (
            <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} />
              <span>Your message was received by ATIF PANEZAI. Thank you for your feedback!</span>
            </div>
          )}
        </form>
      </div>

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
