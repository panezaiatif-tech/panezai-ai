import React, { useState } from 'react';
import { 
  AlertTriangle, PhoneCall, ShieldAlert, HeartPulse, 
  MapPin, Clock, CheckCircle2, AlertCircle, RefreshCw, Sparkles, ExternalLink 
} from 'lucide-react';
import CreatorBadge from './CreatorBadge';

interface EmergencyStudioProps {
  token: string | null;
}

export default function EmergencyStudio({ token }: EmergencyStudioProps) {
  const [situation, setSituation] = useState('');
  const [isConsulting, setIsConsulting] = useState(false);
  const [guidance, setGuidance] = useState<any>(null);

  const emergencyContacts = [
    { name: 'Rescue 1122', service: 'Medical, Disaster & Trauma Care', number: '1122', icon: '🚑', color: 'bg-rose-500' },
    { name: 'Police Helpline', service: 'Immediate Law & Order Response', number: '15', icon: '🚓', color: 'bg-blue-600' },
    { name: 'Fire Brigade', service: 'Fire Outbreak & Emergency Rescue', number: '16', icon: '🚒', color: 'bg-amber-600' },
    { name: 'Edhi Foundation', service: 'Nationwide Ambulance Network', number: '115', icon: '🚐', color: 'bg-emerald-600' },
    { name: 'NDMA Disaster Cell', service: 'National Flood & Weather Emergencies', number: '1129', icon: '🚨', color: 'bg-purple-600' },
    { name: 'Chhipa Emergency', service: '24/7 Rapid Ambulance Service', number: '1020', icon: '🏥', color: 'bg-teal-600' }
  ];

  const firstAidQuickGuides = [
    { title: 'CPR Protocol', steps: '1. Call 1122. 2. Place hands on center of chest. 3. Push hard & fast (100–120 bpm) until help arrives.' },
    { title: 'Severe Bleeding', steps: '1. Apply firm direct pressure with clean cloth. 2. Elevate limb above heart if possible. 3. Do not remove dressing; add more on top.' },
    { title: 'Choking / Airway Block', steps: '1. Stand behind person. 2. Lean them forward. 3. Perform 5 sharp back blows, then 5 abdominal thrusts (Heimlich).' },
    { title: 'Heatstroke / Dehydration', steps: '1. Move to cool shaded spot. 2. Remove excess clothing. 3. Cool with wet cloths or mist. 4. Sip water slowly.' }
  ];

  const handleAskEmergencyAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!situation.trim()) return;
    setIsConsulting(true);

    try {
      const res = await fetch('/api/emergency/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situation, location: 'Pakistan' })
      });

      const data = await res.json();
      if (res.ok && data.guidance) {
        setGuidance(data.guidance);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsConsulting(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-8 max-w-7xl mx-auto w-full">
      
      {/* Top Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-rose-950/70 via-slate-900 to-amber-950/60 border border-rose-500/40 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-900/70 border border-rose-500/50 text-rose-200 text-xs font-bold">
            <AlertTriangle size={14} className="text-rose-400 animate-pulse" />
            <span>Page 12 • 24/7 Verified Emergency Guidance & Helplines</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            PANEZAI Emergency Assistant
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed">
            Immediate access to verified emergency helplines in Pakistan (Rescue 1122, Police 15, Edhi 115) alongside AI first-aid safety advice. In life-threatening emergencies, immediately call emergency services first!
          </p>
        </div>
      </div>

      {/* Verified Emergency Contact Hotlines (1-Tap Dial) */}
      <div className="space-y-3">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <PhoneCall size={14} className="text-rose-400" /> Verified Hotlines (Tap to Call)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {emergencyContacts.map((contact) => (
            <a
              key={contact.name}
              href={`tel:${contact.number}`}
              className="p-5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-rose-500/50 transition flex items-center justify-between gap-4 group shadow-lg"
            >
              <div className="flex items-center gap-3.5">
                <span className="text-3xl p-2 rounded-2xl bg-slate-950 border border-white/5">{contact.icon}</span>
                <div>
                  <h3 className="text-sm font-black text-white group-hover:text-rose-300 transition">{contact.name}</h3>
                  <p className="text-[11px] text-slate-400">{contact.service}</p>
                </div>
              </div>

              <div className="px-3 py-2 rounded-xl bg-rose-600 group-hover:bg-rose-500 text-white font-mono font-black text-sm flex items-center gap-1.5 shadow-md shadow-rose-600/30">
                <PhoneCall size={13} />
                <span>{contact.number}</span>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* AI First-Aid Situation Advisor */}
      <div className="p-6 rounded-3xl bg-slate-900/90 border border-rose-500/30 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <HeartPulse size={18} className="text-rose-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-wider">AI First-Aid Guidance Advisor</h3>
        </div>

        <form onSubmit={handleAskEmergencyAI} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="Describe the medical situation or incident (e.g., 'Person fainted from heatstroke' or 'Minor kitchen burn')..."
            className="flex-1 w-full px-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
          />
          <button
            type="submit"
            disabled={isConsulting || !situation.trim()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-lg shadow-rose-600/30 shrink-0"
          >
            {isConsulting ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            <span>Get Immediate Protocol</span>
          </button>
        </form>

        {guidance && (
          <div className="p-5 rounded-2xl bg-rose-950/40 border border-rose-500/40 text-xs space-y-3 mt-4 text-slate-200">
            <div className="flex items-center justify-between font-bold text-rose-300">
              <span className="uppercase tracking-wider">Urgency Level: {guidance.urgency}</span>
              <a href="tel:1122" className="underline text-white font-black">Call: {guidance.callEmergencyNumber}</a>
            </div>

            <div className="space-y-1">
              <strong className="text-white block">Immediate Action Steps:</strong>
              {guidance.immediateSteps?.map((step: string, idx: number) => (
                <p key={idx}>• {step}</p>
              ))}
            </div>

            <p className="text-[10px] text-slate-400 italic pt-2 border-t border-white/5">
              ⚠️ {guidance.disclaimer}
            </p>
          </div>
        )}
      </div>

      {/* Common First-Aid Rapid Guides */}
      <div className="space-y-3">
        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert size={14} className="text-amber-400" /> Standard First-Aid Quick Protocols
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {firstAidQuickGuides.map((guide, i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1.5">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-400" />
                <span>{guide.title}</span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">{guide.steps}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Creator Credit Badge */}
      <CreatorBadge variant="footer" />

    </div>
  );
}
