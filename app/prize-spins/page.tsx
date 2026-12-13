
'use client';

import { useState } from 'react';
import { Sparkles, Volume2, VolumeX, Minus, Plus, Lock, Trophy } from 'lucide-react';

const tiers = [
  { id: 1, name: 'TIER 1', subtitle: 'MOST POPULAR', price: null },
  { id: 2, name: 'TIER 2', subtitle: 'BEST VALUE', price: null },
  { id: 3, name: 'TIER 3', subtitle: 'BEST REWARDS', price: null },
];

const prizes = [
  { name: 'KIT REWARD', rarity: 'UNCOMMON', icon: '🎒', colour: 'border-stone-500/40' },
  { name: 'WEAPON KIT', rarity: 'RARE', icon: '🔫', colour: 'border-blue-500/40' },
  { name: 'RESOURCE BUNDLE', rarity: 'UNCOMMON', icon: '⛏️', colour: 'border-stone-500/40' },
  { name: 'PREMIUM KIT', rarity: 'EPIC', icon: '⚔️', colour: 'border-orange-500/60' },
  { name: 'SULFUR BUNDLE', rarity: 'RARE', icon: '🪨', colour: 'border-blue-500/40' },
  { name: 'ELITE KIT', rarity: 'LEGENDARY', icon: '👑', colour: 'border-yellow-500/60' },
  { name: 'SUPPLY BUNDLE', rarity: 'EPIC', icon: '📦', colour: 'border-orange-500/60' },
  { name: 'KIT REWARD', rarity: 'RARE', icon: '🎁', colour: 'border-blue-500/40' },
];

export default function PrizeSpinsPage() {
  const [selectedTier, setSelectedTier] = useState(2);
  const [quantity, setQuantity] = useState(1);
  const [sound, setSound] = useState(true);

  return (
    <main className="min-h-screen overflow-hidden bg-[#090807] text-white">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_50%_15%,rgba(180,83,9,0.15),transparent_55%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 pb-20 pt-12 sm:px-8">

        <header className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/[0.07] px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-orange-400">
            <Sparkles size={14} />
            RustySpoons Rewards
          </div>

          <h1 className="text-4xl font-black uppercase tracking-tight sm:text-6xl">
            Prize <span className="text-orange-500">Spins</span>
          </h1>

          <p className="mt-3 text-sm font-black uppercase tracking-[0.3em] text-orange-300">
            Every spin wins
          </p>
          <p className="mt-3 text-sm text-white/45">
            Choose your tier and discover the rewards.
          </p>
        </header>

        <section className="mx-auto mb-7 grid max-w-4xl grid-cols-3 gap-2 sm:gap-3">
          {tiers.map((tier) => (
            <button
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              className={`rounded-xl border px-2 py-5 transition-all duration-200 sm:py-6 ${
                selectedTier === tier.id
                  ? 'border-orange-400 bg-gradient-to-br from-orange-500/25 to-amber-900/20 shadow-[0_0_25px_rgba(234,88,12,0.12)]'
                  : 'border-white/10 bg-[#100e0c] hover:border-orange-500/40'
              }`}
            >
              <div className="text-sm font-black sm:text-lg">{tier.name}</div>
              <div className="mt-2 text-[9px] font-black tracking-wider text-orange-300 sm:text-[10px]">
                {tier.subtitle}
              </div>
              {selectedTier === tier.id && (
                <div className="mx-auto mt-3 h-0.5 w-10 rounded-full bg-orange-400" />
              )}
            </button>
          ))}
        </section>

        <section className="relative mx-auto max-w-[1500px] overflow-hidden rounded-2xl border border-orange-500/20 bg-[#0d0b09] p-3 shadow-[0_20px_80px_rgba(0,0,0,0.5)] sm:p-6">
          <button
            onClick={() => setSound(!sound)}
            aria-label="Toggle sound"
            className="absolute right-4 top-4 z-20 rounded-lg border border-white/10 bg-black/70 p-3 text-white/70 hover:text-orange-400"
          >
            {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <div className="pointer-events-none absolute bottom-0 left-1/2 top-0 z-10 w-px -translate-x-1/2 bg-orange-400/80 shadow-[0_0_15px_3px_rgba(249,115,22,0.5)]" />
          <div className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 border-x-[12px] border-t-[15px] border-x-transparent border-t-orange-400" />
          <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2 border-x-[12px] border-b-[15px] border-x-transparent border-b-orange-400" />

          <div className="grid grid-cols-2 gap-3 py-7 sm:grid-cols-4 lg:grid-cols-8">
            {prizes.map((prize, index) => (
              <div
                key={`${prize.name}-${index}`}
                className={`flex min-h-[150px] flex-col justify-between rounded-xl border ${prize.colour} bg-gradient-to-b from-[#1b1712] to-[#0b0908] p-3 transition-transform hover:-translate-y-1`}
              >
                <div className="flex flex-1 items-center justify-center text-4xl">
                  {prize.icon}
                </div>
                <div className="text-center">
                  <div className="text-[10px] font-black text-white/90">
                    {prize.name}
                  </div>
                  <div className="mt-2 text-[9px] font-black tracking-wider text-orange-400">
                    {prize.rarity}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-5 text-center text-[10px] font-black uppercase tracking-[0.2em] text-white/35">
          Prize pool preview · Rewards and odds to be configured
        </p>

        <section className="mx-auto mt-8 flex max-w-md flex-col items-center">
          <p className="mb-4 text-xs font-black uppercase tracking-widest text-white/45">
            Choose spin quantity
          </p>

          <div className="flex items-center gap-7">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-white transition hover:border-orange-500/50 disabled:opacity-30"
            >
              <Minus size={18} />
            </button>

            <div className="min-w-16 text-center">
              <div className="text-3xl font-black">{quantity}</div>
              <div className="mt-1 text-[9px] font-bold uppercase tracking-widest text-white/40">
                Spins
              </div>
            </div>

            <button
              onClick={() => setQuantity(Math.min(20, quantity + 1))}
              disabled={quantity >= 20}
              className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-3 text-orange-400 transition hover:bg-orange-500/20 disabled:opacity-30"
            >
              <Plus size={18} />
            </button>
          </div>

          <button
            disabled
            className="mt-7 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-orange-400/40 bg-gradient-to-r from-orange-600 to-amber-600 px-6 py-4 text-sm font-black uppercase tracking-wider text-white opacity-70 shadow-[0_0_30px_rgba(234,88,12,0.15)]"
          >
            <Lock size={16} />
            Checkout coming soon
          </button>

          <p className="mt-3 text-xs text-white/35">
            Tip4Serv checkout will be connected here.
          </p>
        </section>

        <section className="mx-auto mt-12 max-w-4xl rounded-2xl border border-white/10 bg-[#100e0c]/90 p-6">
          <div className="flex items-center gap-3">
            <Trophy className="text-orange-400" size={19} />
            <h2 className="text-sm font-black uppercase tracking-wide">
              Your Recent Spins
            </h2>
          </div>
          <div className="mt-6 border-t border-white/[0.06] pt-5 text-center text-sm text-white/35">
            Sign in to view your spin history and rewards.
          </div>
        </section>

      </div>
    </main>
  );
}
