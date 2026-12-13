
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type Customer = {
  username: string;
  totalRevenue: number;
  payments: number;
  avatar: string | null;
};

type LeaderboardData = {
  customers: Customer[];
  currency: string;
  period: string;
};

export default function TopSupportersPage() {
const [period, setPeriod] = useState<'daily' | 'month' | 'all'>('daily');
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadLeaderboard() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `/api/leaderboard?period=${period}`,
          { cache: 'no-store' }
        );

        if (!response.ok) {
          throw new Error('Unable to load supporter rankings');
        }

        const result = await response.json();

        if (active) setData(result);
      } catch {
        if (active) {
          setError('The leaderboard is temporarily unavailable.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLeaderboard();

    return () => {
      active = false;
    };
  }, [period]);

  const formatMoney = (amount: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: data?.currency || 'GBP',
    }).format(amount);

  const customers = data?.customers || [];
  const podium = customers.slice(0, 3);
  const remaining = customers.slice(3);

  const podiumOrder = [
    { customer: podium[1], rank: 2 },
    { customer: podium[0], rank: 1 },
    { customer: podium[2], rank: 3 },
  ];

  const podiumStyles = {
    1: {
      card: 'border-yellow-500/70 bg-gradient-to-b from-yellow-950/70 via-[#211608] to-stone-950 shadow-[0_0_35px_rgba(234,179,8,0.18)] hover:shadow-[0_0_50px_rgba(234,179,8,0.35)] sm:pb-10',
      avatar: 'border-yellow-400 shadow-[0_0_20px_rgba(234,179,8,0.4)]',
      amount: 'text-yellow-400',
      badge: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
      rank: 'text-yellow-400',
      glow: 'bg-yellow-400/10',
    },
    2: {
      card: 'border-slate-400/60 bg-gradient-to-b from-slate-800/60 to-stone-950 shadow-[0_0_25px_rgba(148,163,184,0.12)] hover:shadow-[0_0_40px_rgba(148,163,184,0.25)]',
      avatar: 'border-slate-300 shadow-[0_0_15px_rgba(203,213,225,0.3)]',
      amount: 'text-slate-200',
      badge: 'bg-slate-400/15 text-slate-200 border border-slate-400/30',
      rank: 'text-slate-300',
      glow: 'bg-slate-300/10',
    },
    3: {
      card: 'border-orange-700/60 bg-gradient-to-b from-orange-950/50 to-stone-950 shadow-[0_0_25px_rgba(194,100,50,0.12)] hover:shadow-[0_0_40px_rgba(194,100,50,0.3)]',
      avatar: 'border-orange-600 shadow-[0_0_15px_rgba(194,100,50,0.3)]',
      amount: 'text-orange-400',
      badge: 'bg-orange-600/15 text-orange-300 border border-orange-600/30',
      rank: 'text-orange-400',
      glow: 'bg-orange-500/10',
    },
  };

  return (
    <main className="min-h-screen bg-[#0b0908] text-[#f2e9df]">
      <div className="mx-auto max-w-6xl px-4 py-12">

        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-orange-400 hover:text-orange-300"
          >
            ← Back to RR1
          </Link>
        </div>

        <section className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.35em] text-orange-500">
            RR1 Community
          </p>

          <h1 className="text-4xl font-black uppercase tracking-wider sm:text-6xl">
            Top Supporters
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm text-stone-400 sm:text-base">
            The legends keeping RustySpoons Remastered alive.
            Every purchase makes a difference.
          </p>
        </section>

        <div className="mb-10 flex justify-center gap-3 flex-wrap">
  {[
    { value: 'daily', label: 'DAILY' },
    { value: 'month', label: 'THIS MONTH' },
    { value: 'all', label: 'ALL TIME' },
  ].map((option) => (
    <button
      key={option.value}
      onClick={() => setPeriod(option.value as 'daily' | 'month' | 'all')}
      className={`rounded-lg border px-6 py-3 text-sm font-bold transition ${
        period === option.value
          ? 'border-orange-500 bg-orange-600 text-white'
          : 'border-stone-700 bg-stone-900 text-stone-400 hover:border-orange-500'
      }`}
    >
      {option.label}
    </button>
  ))}
</div>
        

        {loading && (
          <div className="py-20 text-center text-orange-400">
            Loading supporter rankings...
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/30 p-6 text-center text-red-300">
            {error}
          </div>
        )}

        {!loading && !error && customers.length === 0 && (
          <div className="py-16 text-center text-stone-400">
            No supporters found for this period yet.
          </div>
        )}

        {!loading && !error && customers.length > 0 && (
          <>
            <section className="mb-12 grid grid-cols-1 items-end gap-5 sm:grid-cols-3">

              {podiumOrder.map(({ customer, rank }) => {
                if (!customer) return null;

                const style = podiumStyles[rank as keyof typeof podiumStyles];

                return (
                  <div
                    key={customer.username}
                    className={`group relative isolate flex flex-col items-center overflow-hidden rounded-2xl border p-6 text-center transition-all duration-500 ease-out hover:-translate-y-2 hover:scale-[1.02] motion-reduce:transform-none motion-reduce:transition-none ${style.card}`}
                  >
                    {/* Animated background glow */}
                    <div
                      className={`pointer-events-none absolute -top-20 left-1/2 -z-10 h-48 w-48 -translate-x-1/2 rounded-full blur-3xl motion-reduce:animate-none ${
                        rank === 1 ? 'animate-pulse' : ''
                      } ${style.glow}`}
                    />

                    {/* Medal */}
                    <span className={`mb-3 text-4xl transition-transform duration-500 group-hover:scale-125 motion-reduce:transition-none ${
                      rank === 1 ? 'animate-pulse motion-reduce:animate-none' : ''
                    }`}>
                      {rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉'}
                    </span>

                    {/* Avatar */}
                    {customer.avatar ? (
                      <img
                        src={customer.avatar}
                        alt={`${customer.username} avatar`}
                        className={`mb-4 h-20 w-20 rounded-full border-2 object-cover transition-all duration-500 group-hover:scale-110 motion-reduce:transition-none ${style.avatar}`}
                      />
                    ) : (
                      <div className={`mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 bg-stone-800 text-2xl font-black transition-transform duration-500 group-hover:scale-110 motion-reduce:transition-none ${style.avatar}`}>
                        {customer.username.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {/* Username */}
                    <p className="mb-2 break-all font-bold">
                      {customer.username}
                    </p>

                    {/* Spending */}
                    <p className={`text-2xl font-black ${style.amount}`}>
                      {formatMoney(customer.totalRevenue)}
                    </p>

                    <p className="mt-2 text-xs text-stone-500">
                      {customer.payments} payments
                    </p>

                    {/* Top supporter badge */}
                    {rank === 1 && (
                      <span className={`mt-4 rounded-full px-4 py-1 text-xs font-bold tracking-wider ${style.badge}`}>
                        ✦ TOP SUPPORTER ✦
                      </span>
                    )}

                    {rank !== 1 && (
                      <span className={`mt-4 rounded-full px-3 py-1 text-xs font-bold ${style.badge}`}>
                        {rank === 2 ? '2ND PLACE' : '3RD PLACE'}
                      </span>
                    )}
                  </div>
                );
              })}
            </section>

            <section className="overflow-hidden rounded-2xl border border-stone-800 bg-[#14110f]">

              <div className="border-b border-stone-800 px-5 py-5">
                <h2 className="text-xl font-black uppercase tracking-wider">
                  Supporter Rankings
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Ranked by total spending
                </p>
              </div>

              {remaining.map((customer, index) => (
                <div
                  key={customer.username}
                  className="flex items-center gap-3 border-b border-stone-800/70 px-4 py-4 transition hover:bg-orange-950/20 sm:gap-5 sm:px-6"
                >
                  <span className="w-8 text-center font-bold text-stone-500">
                    #{index + 4}
                  </span>

                  {customer.avatar ? (
                    <img
                      src={customer.avatar}
                      alt={`${customer.username} avatar`}
                      className="h-11 w-11 rounded-full border border-stone-700 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-stone-800 font-bold">
                      {customer.username.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="break-all font-semibold">
                      {customer.username}
                    </p>
                    <p className="text-xs text-stone-500">
                      {customer.payments} payments
                    </p>
                  </div>

                  <p className="whitespace-nowrap font-bold text-orange-400">
                    {formatMoney(customer.totalRevenue)}
                  </p>
                </div>
              ))}

            </section>

            <p className="mt-6 text-center text-xs text-stone-600">
              Rankings powered by Tip4Serv · RustySpoons Remastered
            </p>
          </>
        )}
      </div>
    </main>
  );
}
