
'use client';

import { useEffect, useState } from 'react';

type Customer = {
  username: string;
  totalRevenue: number;
  payments: number;
  avatar: string | null;
};

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export default function ChristmasShowdownPage() {
  const [enabled, setEnabled] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    let active = true;

    async function loadCampaign() {
      try {
        const response = await fetch('/api/christmas-showdown', {
          cache: 'no-store',
        });
        const data = await response.json();

        if (!response.ok) throw new Error('Unable to load leaderboard');

        if (active) {
          setEnabled(data.enabled === true);
          setCustomers(data.customers || []);
        }
      } catch {
        if (active) setError('Leaderboard temporarily unavailable.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCampaign();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const update = () => {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(new Date());

      const get = (type: string) =>
        Number(parts.find(p => p.type === type)?.value);

      const now = Date.UTC(
        get('year'), get('month') - 1, get('day'),
        get('hour'), get('minute'), get('second')
      );

      const difference = Math.max(0, Date.UTC(2027, 0, 1) - now);

      setCountdown({
        days: Math.floor(difference / 86400000),
        hours: Math.floor((difference % 86400000) / 3600000),
        minutes: Math.floor((difference % 3600000) / 60000),
        seconds: Math.floor((difference % 60000) / 1000),
      });
    };

    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, []);

  const money = (amount: number) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
    }).format(amount);

  const podium = [customers[1], customers[0], customers[2]];

  return (
    <main className="min-h-screen overflow-hidden bg-[#080a0b] text-white">
      <style jsx>{`
        @keyframes ember {
          0% { transform: translateY(0); opacity: .2; }
          50% { opacity: .8; }
          100% { transform: translateY(-35px); opacity: .1; }
        }
        @keyframes glow {
          0%, 100% { text-shadow: 0 0 18px rgba(249,115,22,.2); }
          50% { text-shadow: 0 0 38px rgba(249,115,22,.55); }
        }
        .ember { animation: ember 5s ease-in-out infinite alternate; }
        .title-glow { animation: glow 4s ease-in-out infinite; }
        .metal {
          background: linear-gradient(145deg, #202223, #0c0e0f);
          box-shadow: inset 0 1px rgba(255,255,255,.06), 0 20px 60px rgba(0,0,0,.35);
        }
        @media (prefers-reduced-motion: reduce) {
          .ember, .title-glow { animation: none; }
        }
      `}</style>

      {/* CINEMATIC HERO */}
      <section className="relative isolate overflow-hidden border-b border-orange-950/70">
        <div
          className="absolute inset-0 -z-30 bg-cover bg-center opacity-45"
          style={{ backgroundImage: "url('/rr1-apocalypse-hero.png')" }}
        />
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-black/40 via-[#080a0b]/65 to-[#080a0b]" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_40%,rgba(234,88,12,.2),transparent_60%)]" />

        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <span
              key={i}
              className="ember absolute h-1 w-1 rounded-full bg-orange-400 shadow-[0_0_12px_3px_rgba(249,115,22,.4)]"
              style={{
                left: `${(i * 37 + 8) % 100}%`,
                top: `${(i * 23 + 12) % 90}%`,
                animationDelay: `${(i % 6) * -0.7}s`,
                animationDuration: `${4 + (i % 4)}s`,
              }}
            />
          ))}
        </div>

        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-5 pb-20 pt-20 text-center md:pb-28">
          <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-orange-400/30 bg-black/50 px-5 py-3 text-[10px] font-black uppercase tracking-[.3em] text-orange-200 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_12px_#fb923c]" />
            RR1 Winter Event
            <span>✦</span>
            2026
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-[.45em] text-gray-300">
            Survive the season
          </p>

          <h1 className="title-glow text-5xl font-black uppercase leading-[.9] tracking-[-.05em] sm:text-7xl md:text-8xl">
            Christmas
            <span className="mt-3 block bg-gradient-to-b from-orange-300 via-orange-500 to-red-700 bg-clip-text pb-2 text-transparent">
              Showdown
            </span>
          </h1>

          <p className="mt-7 max-w-2xl text-sm leading-7 text-gray-300 sm:text-lg">
            One server. One leaderboard. One massive Christmas prize.
            The RR1 community takes centre stage.
          </p>

          {/* £500 PRIZE */}
          <div className="relative mt-12 w-full max-w-2xl">
            <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-orange-700/50 via-amber-300/40 to-red-800/50 blur-xl" />
            <div className="metal relative overflow-hidden rounded-[1.7rem] border border-orange-400/40 px-6 py-9 sm:px-12">
              <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-500/10 blur-3xl" />
              <div className="relative">
                <div className="text-xs font-black uppercase tracking-[.4em] text-orange-300">
                  ✦ The Christmas Prize ✦
                </div>
                <div className="my-3 bg-gradient-to-b from-yellow-200 via-orange-400 to-orange-600 bg-clip-text text-7xl font-black leading-none tracking-[-.07em] text-transparent sm:text-8xl md:text-9xl">
                  £500
                </div>
                <p className="text-xs font-extrabold uppercase tracking-[.25em] text-gray-300">
                  Cash prize • RR1 RustySpoons Remastered
                </p>
                <div className="mx-auto mt-6 h-px max-w-xs bg-gradient-to-r from-transparent via-orange-500/60 to-transparent" />
                <p className="mt-5 text-xs font-bold uppercase tracking-[.2em] text-orange-200">
                  Planned event dates: 7–31 December
                </p>
              </div>
            </div>
          </div>

          <a
            href="#leaderboard"
            className="mt-9 inline-flex items-center gap-3 rounded-full border border-orange-400/50 bg-orange-600 px-7 py-4 text-xs font-black uppercase tracking-[.2em] text-black shadow-[0_0_28px_rgba(234,88,12,.25)] transition hover:-translate-y-1 hover:bg-orange-400"
          >
            View leaderboard ↓
          </a>
        </div>
      </section>

      {/* EVENT DATES */}
      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-10 sm:grid-cols-2">
        <div className="metal rounded-2xl border border-white/10 p-6 transition hover:border-orange-500/40">
          <p className="text-[10px] font-black uppercase tracking-[.3em] text-gray-500">
            Planned start
          </p>
          <p className="mt-3 text-2xl font-black sm:text-3xl">
            07 <span className="text-orange-500">/</span> DEC <span className="text-gray-500">2026</span>
          </p>
          <p className="mt-2 text-xs text-gray-500">UK time</p>
        </div>

        <div className="metal rounded-2xl border border-white/10 p-6 transition hover:border-orange-500/40">
          <p className="text-[10px] font-black uppercase tracking-[.3em] text-gray-500">
            Planned closing
          </p>
          <p className="mt-3 text-2xl font-black sm:text-3xl">
            31 <span className="text-orange-500">/</span> DEC <span className="text-gray-500">2026</span>
          </p>
          <p className="mt-2 text-xs text-gray-500">23:59 • UK time</p>
        </div>
      </section>

      {/* COUNTDOWN */}
      <section className="mx-auto max-w-6xl px-5 pb-14">
        <div className="relative overflow-hidden rounded-2xl border border-orange-900/50 bg-gradient-to-r from-[#1b100b] via-[#151312] to-[#100d0c] p-6 sm:p-9">
          <div className="absolute -right-10 -top-20 h-56 w-56 rounded-full bg-orange-600/10 blur-3xl" />
          <div className="relative flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="text-center md:text-left">
              <p className="text-[10px] font-black uppercase tracking-[.35em] text-orange-400">
                The final countdown
              </p>
              <h2 className="mt-2 text-2xl font-black uppercase sm:text-3xl">
                Until the year ends
              </h2>
              <p className="mt-2 text-xs text-gray-500">
                Countdown to midnight, 1 January 2027 • UK time
              </p>
            </div>

            <div className="grid w-full max-w-md grid-cols-4 gap-2 sm:gap-3">
              {[
                ['Days', countdown?.days],
                ['Hours', countdown?.hours],
                ['Mins', countdown?.minutes],
                ['Secs', countdown?.seconds],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl border border-orange-500/20 bg-black/45 px-2 py-4 text-center">
                  <div className="font-mono text-2xl font-black tabular-nums text-orange-300 sm:text-3xl">
                    {value === undefined ? '--' : String(value).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-[9px] font-black uppercase tracking-[.2em] text-gray-500">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LEADERBOARD */}
      <section id="leaderboard" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-20">
        <div className="mb-9 text-center">
          <p className="text-[10px] font-black uppercase tracking-[.4em] text-orange-400">
            The survivors
          </p>
          <h2 className="mt-3 text-3xl font-black uppercase sm:text-5xl">
            The <span className="text-orange-500">Leaderboard</span>
          </h2>
          <p className="mt-3 text-sm text-gray-500">
            The names at the top. The community behind them.
          </p>
        </div>

        <div className="mb-7 flex items-center justify-between border-y border-white/10 py-3">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-gray-400">
            <span className={`h-2 w-2 rounded-full ${enabled ? 'bg-emerald-400' : 'bg-orange-400'}`} />
            {enabled ? 'Leaderboard active' : 'Standings not open'}
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-600">
            RR1 • 2026
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-500">
            Loading standings…
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-900/40 bg-red-950/20 p-6 text-center text-sm text-red-300">
            {error}
          </div>
        ) : !enabled ? (
          <div className="rounded-2xl border border-dashed border-orange-900/50 bg-[#101213] px-6 py-12 text-center">
            <div className="text-4xl">🏆</div>
            <h3 className="mt-4 text-lg font-black uppercase tracking-wide">
              The board is waiting
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500">
              Official standings will appear here once the event has been approved and formally opened. No entries are being counted at present.
            </p>
          </div>
        ) : customers.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111415] px-6 py-12 text-center text-sm text-gray-500">
            No leaderboard entries are available yet.
          </div>
        ) : (
          <>
            <div className="grid items-end gap-4 md:grid-cols-3">
              {podium.map((customer, index) => {
                if (!customer) return <div key={`empty-${index}`} />;
                const rank = [2, 1, 3][index];
                const champion = rank === 1;

                return (
                  <div
                    key={customer.username}
                    className={`relative overflow-hidden rounded-2xl border p-6 text-center transition duration-300 hover:-translate-y-1 ${
                      champion
                        ? 'border-yellow-400/50 bg-gradient-to-b from-yellow-950/35 to-[#151311] shadow-[0_0_35px_rgba(234,179,8,.10)] md:pb-9 md:pt-9'
                        : 'border-white/10 bg-[#121516]'
                    }`}
                  >
                    {champion && (
                      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent" />
                    )}
                    <div className="text-3xl">
                      {champion ? '👑' : rank === 2 ? '🥈' : '🥉'}
                    </div>
                    <div className={`mx-auto mt-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 bg-black ${champion ? 'border-yellow-400' : 'border-orange-500/40'}`}>
                      {customer.avatar ? (
                        <img src={customer.avatar} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-2xl">☠</span>
                      )}
                    </div>
                    <p className={`mt-4 text-[9px] font-black uppercase tracking-[.3em] ${champion ? 'text-yellow-400' : 'text-gray-500'}`}>
                      {champion ? 'Champion' : `Rank ${rank}`}
                    </p>
                    <h3 className="mt-2 truncate text-lg font-black">
                      {customer.username}
                    </h3>
                    <p className={`mt-3 text-2xl font-black ${champion ? 'text-yellow-300' : 'text-orange-400'}`}>
                      {money(customer.totalRevenue)}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-widest text-gray-600">
                      {customer.payments} payments
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#101314]">
              <div className="grid grid-cols-[55px_1fr_auto] gap-3 border-b border-white/10 bg-white/[.03] px-5 py-3 text-[9px] font-black uppercase tracking-[.25em] text-gray-500">
                <span>Rank</span>
                <span>Supporter</span>
                <span>Total</span>
              </div>
              {customers.map((customer, index) => (
                <div key={customer.username} className="grid grid-cols-[55px_1fr_auto] items-center gap-3 border-b border-white/[.06] px-5 py-4 last:border-0">
                  <span className={`font-mono text-sm font-bold ${index === 0 ? 'text-yellow-400' : 'text-gray-600'}`}>
                    #{String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="truncate text-sm font-bold text-gray-200">
                    {customer.username}
                  </span>
                  <span className="font-mono text-sm font-black text-orange-400">
                    {money(customer.totalRevenue)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* FOOTER */}
      <footer className="border-t border-orange-950/60 bg-black/40 px-5 py-10">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto mb-5 h-px max-w-24 bg-gradient-to-r from-transparent via-orange-500 to-transparent" />
          <p className="text-[10px] font-black uppercase tracking-[.35em] text-orange-400">
            RR1 RustySpoons Remastered
          </p>
          <p className="mx-auto mt-4 max-w-3xl text-xs leading-6 text-gray-600">
            Planned event dates and prize information are subject to the final published terms. The event is not open and no purchases are currently being counted. Official eligibility, entry, refund and prize conditions will be published before any launch.
          </p>
        </div>
      </footer>
    </main>
  );
}
