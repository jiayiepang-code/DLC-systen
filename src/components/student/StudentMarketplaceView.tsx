import React, { useState } from 'react';
import {
  ShoppingBag,
  Sparkles,
  Star,
  Flame,
  Award,
  CheckCircle,
  Gift,
} from 'lucide-react';

export const StudentMarketplaceView: React.FC = () => {
  const [points, setPoints] = useState(6);
  const [redeemedToast, setRedeemedToast] = useState<string | null>(null);

  const rewards = [
    {
      id: 'r-1',
      title: 'DLC Official Stationery Gift Set (梦想文具大礼包)',
      cost: 5,
      description: 'Exclusive Dream Learning Centre gel pens, correction tape, and highlighters.',
      icon: '✏️',
    },
    {
      id: 'r-2',
      title: 'Star Performer Gold Pin Medal (梦想金星荣誉徽章)',
      cost: 6,
      description: 'Collectible gold pin badge for high-streak students to wear to class.',
      icon: '🏅',
    },
    {
      id: 'r-3',
      title: 'Tuition Homework Pass (免作业特权券 - 1次)',
      cost: 15,
      description: 'Exchange for 1 extension pass on regular weekly workbook revision.',
      icon: '🎫',
    },
  ];

  const handleRedeem = (r: typeof rewards[0]) => {
    if (points < r.cost) {
      alert(`You need ${r.cost} points to redeem this item. Complete homework and maintain streaks to earn more!`);
      return;
    }
    setPoints((p) => p - r.cost);
    setRedeemedToast(`Successfully redeemed "${r.title}"! Please collect your gift from Principal Lim / Admin Desk.`);
    setTimeout(() => setRedeemedToast(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f2b5c] via-[#163b7c] to-[#1e40af] text-white p-6 sm:p-8 shadow-xl border border-blue-900/40">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
                Streak Rewards Store
              </span>
              <span className="text-xs text-blue-200">Redeem Real Gifts & DLC Merch</span>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
              <ShoppingBag className="w-8 h-8 text-amber-400" />
              <span>Student Marketplace (学生积分商城)</span>
            </h1>
            <p className="text-blue-100 text-xs sm:text-sm">
              Use your daily learning streak points to claim official DLC gifts, stationery, and awards.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/15">
            <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
            <div>
              <span className="text-[10px] text-blue-200 font-bold block">Available Balance</span>
              <span className="text-base font-black text-amber-300">{points} Points 🌟</span>
            </div>
          </div>
        </div>
      </div>

      {redeemedToast && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-5 py-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{redeemedToast}</span>
          </div>
          <button onClick={() => setRedeemedToast(null)}>✕</button>
        </div>
      )}

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {rewards.map((r) => (
          <div
            key={r.id}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 hover:shadow-md transition flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl">
                {r.icon}
              </div>

              <div>
                <h3 className="text-base font-black text-slate-900">{r.title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{r.description}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-black text-amber-900 bg-amber-100/70 px-3 py-1 rounded-xl">
                {r.cost} Points 🌟
              </span>

              <button
                onClick={() => handleRedeem(r)}
                disabled={points < r.cost}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  points >= r.cost
                    ? 'bg-[#0f2b5c] hover:bg-[#163b7c] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Redeem Gift</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
