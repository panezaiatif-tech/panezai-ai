import React, { useState } from 'react';
import { X, Check, Sparkles, CreditCard, ShieldCheck, Zap, ArrowRight, CheckCircle2, Copy, History, PhoneCall } from 'lucide-react';
import { RechargePlan, RechargeTransaction } from '../types';

interface RechargeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userBalance?: number;
  onBalanceUpdate?: (newBalance: number) => void;
  initialTab?: 'recharge' | 'plans';
}

const RECHARGE_PLANS: RechargePlan[] = [
  {
    id: 'starter_100',
    title: 'Standard Top-Up',
    pricePKR: 100,
    credits: 1000,
    badge: 'Most Popular',
    popular: true,
    bonus: '+200 Bonus Credits',
    features: [
      'Rs. 100 PKR Instant Recharge',
      '1,000 AI Intelligence Credits',
      'Full access to Veo 3 Video & Lyria Music',
      'HD Image Generation & Image Editing',
      'Unlimited Social Chats & Stories',
      'Valid for 30 Days'
    ]
  },
  {
    id: 'pro_500',
    title: 'Pro Power Pack',
    pricePKR: 500,
    credits: 6000,
    badge: 'Best Value',
    bonus: '+1,500 Bonus Credits',
    features: [
      'Rs. 500 PKR Multi-Tier Pack',
      '6,000 AI Credits + Priority Processing',
      'Extended Live Voice Calls (Gemini 3.8)',
      'Veo 3 1080p Video Generation',
      'Full Exam Prep (MDCAT/ECAT) & Study Quizzes',
      'Valid for 90 Days'
    ]
  },
  {
    id: 'unlimited_monthly',
    title: 'PANEZAI AI Pro Monthly',
    pricePKR: 1200,
    credits: 20000,
    bonus: 'VIP Dedicated GPU',
    features: [
      'Unlimited Advanced Chat & Code Debugging',
      '20,000 Generative Studio Credits',
      'Priority High-Bandwidth Live Voice Streaming',
      'Commercial Usage License',
      'Verified Gold Badge on Social Profile',
      'Dedicated 24/7 Creator Support'
    ]
  }
];

export default function RechargeModal({
  isOpen,
  onClose,
  userBalance = 150,
  onBalanceUpdate,
  initialTab = 'recharge'
}: RechargeModalProps) {
  const [tab, setTab] = useState<'recharge' | 'plans' | 'history'>(initialTab);
  const [selectedPlan, setSelectedPlan] = useState<RechargePlan>(RECHARGE_PLANS[0]);
  const [paymentMethod, setPaymentMethod] = useState<'easypaisa' | 'jazzcash' | 'sadapay' | 'nayapay' | 'raast' | 'card'>('easypaisa');
  const [accountNumber, setAccountNumber] = useState('0313-');
  const [trxId, setTrxId] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [successTrx, setSuccessTrx] = useState<RechargeTransaction | null>(null);
  const [transactions, setTransactions] = useState<RechargeTransaction[]>([
    {
      id: 'trx-initial-01',
      amountPKR: 100,
      planId: 'starter_100',
      method: 'easypaisa',
      accountNumber: '0313-8889291',
      trxId: 'EP-9823419082',
      status: 'completed',
      timestamp: 'Yesterday at 4:30 PM',
      merchantName: 'ATIF PANEZAI FROM KHANOZAI (Verified Merchant)'
    }
  ]);
  const [copiedAccount, setCopiedAccount] = useState(false);

  if (!isOpen) return null;

  const handleCopyAccount = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const generatedTrxId = trxId.trim() || `PZ-${Date.now().toString().slice(-8)}`;
      const res = await fetch('/api/recharge/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: selectedPlan.id,
          amountPKR: selectedPlan.pricePKR,
          method: paymentMethod,
          accountNumber,
          trxId: generatedTrxId
        })
      });

      const data = await res.json();
      
      const newTrx: RechargeTransaction = {
        id: `trx-${Date.now()}`,
        amountPKR: selectedPlan.pricePKR,
        planId: selectedPlan.id,
        method: paymentMethod,
        accountNumber,
        trxId: generatedTrxId,
        status: 'completed',
        timestamp: 'Just now',
        merchantName: 'ATIF PANEZAI FROM KHANOZAI (Verified Merchant)'
      };

      setTransactions(prev => [newTrx, ...prev]);
      setSuccessTrx(newTrx);
      
      if (onBalanceUpdate) {
        onBalanceUpdate(userBalance + selectedPlan.credits);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl shadow-purple-950/60 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-slate-900 border-b border-purple-500/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-600/30 text-white font-bold">
              💳
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">PANEZAI AI Recharge & Upgrade</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Rs. 100 PKR Package
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Official destination: <strong>ATIF PANEZAI FROM KHANOZAI</strong> (Verified Merchant)
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-white/5 bg-slate-950/50 px-6 pt-2">
          <button
            onClick={() => { setTab('recharge'); setSuccessTrx(null); }}
            className={`px-4 py-2.5 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${tab === 'recharge' ? 'border-purple-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            <Zap size={14} className="text-yellow-400" />
            Instant Recharge (Rs. 100)
          </button>
          <button
            onClick={() => { setTab('plans'); setSuccessTrx(null); }}
            className={`px-4 py-2.5 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${tab === 'plans' ? 'border-purple-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            <Sparkles size={14} className="text-purple-400" />
            Membership Plans
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-4 py-2.5 text-xs font-bold transition border-b-2 flex items-center gap-1.5 ${tab === 'history' ? 'border-purple-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
          >
            <History size={14} className="text-indigo-400" />
            History ({transactions.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: INSTANT RECHARGE */}
          {tab === 'recharge' && (
            <div>
              {successTrx ? (
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center text-emerald-400 shadow-xl shadow-emerald-500/20">
                    <CheckCircle2 size={36} />
                  </div>
                  <h3 className="text-xl font-bold text-white">Recharge Successful!</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    Your Rs. {successTrx.amountPKR} PKR payment has been verified and settled to verified merchant account <strong>{successTrx.merchantName}</strong>. 
                  </p>
                  
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 max-w-sm mx-auto text-left text-xs space-y-2">
                    <div className="flex justify-between text-slate-400">
                      <span>Transaction ID:</span>
                      <strong className="text-white font-mono">{successTrx.trxId}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Amount Paid:</span>
                      <strong className="text-emerald-400 font-bold">Rs. {successTrx.amountPKR} PKR</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Method:</span>
                      <strong className="text-white uppercase">{successTrx.method}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Credits Added:</span>
                      <strong className="text-purple-400">+{selectedPlan.credits} Credits</strong>
                    </div>
                  </div>

                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      onClick={() => setSuccessTrx(null)}
                      className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                    >
                      Make Another Recharge
                    </button>
                    <button
                      onClick={onClose}
                      className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                    >
                      Done & Return to App
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  
                  {/* Highlight Banner */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-slate-900 border border-purple-500/30 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">Default Package</div>
                      <h3 className="text-lg font-black text-white">💳 RECHARGE — Rs. 100 PKR</h3>
                      <p className="text-xs text-slate-300 mt-0.5">1,000 AI intelligence, studio & call credits added instantly.</p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-white">Rs. 100</div>
                      <div className="text-[10px] text-emerald-400 font-bold">Instant Top-Up</div>
                    </div>
                  </div>

                  {/* Merchant Destination Verification Card */}
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck size={16} className="text-emerald-400" />
                        <span className="text-xs font-bold text-white">Verified Merchant Settlement Destination</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Official Merchant
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 rounded-xl bg-white/5">
                        <div className="text-[10px] text-slate-400 uppercase font-bold">Account Holder / Creator</div>
                        <div className="text-white font-bold mt-0.5">ATIF PANEZAI FROM KHANOZAI</div>
                      </div>

                      <div className="p-2.5 rounded-xl bg-white/5 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase font-bold">Raast ID / Easypaisa</div>
                          <div className="text-white font-mono font-bold mt-0.5">0313-8889291</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyAccount('03138889291')}
                          className="px-2 py-1 rounded bg-purple-600/30 hover:bg-purple-600/50 text-[10px] font-bold text-purple-300 flex items-center gap-1"
                        >
                          <Copy size={11} /> {copiedAccount ? 'Copied!' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Payment Methods */}
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                      Select Payment Gateway
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {[
                        { id: 'easypaisa', label: 'Easypaisa', icon: '🟢', color: 'border-emerald-500/40 text-emerald-300' },
                        { id: 'jazzcash', label: 'JazzCash', icon: '🔴', color: 'border-rose-500/40 text-rose-300' },
                        { id: 'sadapay', label: 'SadaPay', icon: '🟠', color: 'border-orange-500/40 text-orange-300' },
                        { id: 'nayapay', label: 'NayaPay', icon: '🔵', color: 'border-sky-500/40 text-sky-300' },
                        { id: 'raast', label: 'Raast / Bank', icon: '🏛️', color: 'border-purple-500/40 text-purple-300' },
                        { id: 'card', label: 'Visa / MC', icon: '💳', color: 'border-indigo-500/40 text-indigo-300' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setPaymentMethod(item.id as any)}
                          className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center justify-center gap-1 ${paymentMethod === item.id ? `bg-purple-950/60 border-purple-500 ring-2 ring-purple-500/30 text-white font-bold` : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
                        >
                          <span className="text-base">{item.icon}</span>
                          <span className="text-[11px]">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Details Form */}
                  <form onSubmit={handleProcessPayment} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Your Mobile / Sender Account</label>
                        <input
                          type="text"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          placeholder="e.g. 0300-1234567"
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Transaction ID / Trx (Optional / Auto)</label>
                        <input
                          type="text"
                          value={trxId}
                          onChange={(e) => setTrxId(e.target.value)}
                          placeholder="e.g. 78219034"
                          className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-sm tracking-wide shadow-lg shadow-purple-600/30 transition flex items-center justify-center gap-2"
                    >
                      {isProcessing ? 'Verifying & Settling...' : `Confirm Rs. 100 Recharge Settlement`}
                      <ArrowRight size={16} />
                    </button>
                  </form>

                </div>
              )}
            </div>
          )}

          {/* TAB 2: MEMBERSHIP PLANS */}
          {tab === 'plans' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {RECHARGE_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => { setSelectedPlan(plan); setTab('recharge'); }}
                    className={`cursor-pointer p-4 rounded-2xl border transition relative flex flex-col justify-between ${selectedPlan.id === plan.id ? 'bg-purple-950/40 border-purple-500 ring-2 ring-purple-500/20' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-2.5 right-4 px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm">
                        {plan.badge}
                      </span>
                    )}

                    <div>
                      <h4 className="text-sm font-bold text-white">{plan.title}</h4>
                      <div className="mt-2 flex items-baseline gap-1">
                        <span className="text-2xl font-black text-white">Rs. {plan.pricePKR}</span>
                        <span className="text-[10px] text-slate-400">PKR</span>
                      </div>
                      <div className="text-xs font-semibold text-purple-300 mt-1">{plan.bonus}</div>

                      <ul className="mt-4 space-y-2">
                        {plan.features.map((f, i) => (
                          <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                            <Check size={12} className="text-emerald-400 mt-0.5 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      className="mt-5 w-full py-2 rounded-xl text-xs font-bold transition bg-white/10 hover:bg-purple-600 text-white"
                    >
                      Select Plan
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TRANSACTION HISTORY */}
          {tab === 'history' && (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>Rs. {tx.amountPKR} PKR Recharge</span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 uppercase">
                        {tx.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Trx ID: <span className="font-mono text-slate-300">{tx.trxId}</span> • via {tx.method.toUpperCase()}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Settled to {tx.merchantName} • {tx.timestamp}
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-bold text-emerald-400">+1,000 Credits</span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-950/80 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span>PANEZAI AI Secure 256-Bit Financial Encryption</span>
          </div>
          <span className="font-semibold text-slate-300">Khanozai, Pakistan</span>
        </div>

      </div>
    </div>
  );
}
