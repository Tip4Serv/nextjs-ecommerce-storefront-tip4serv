"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  MessageCircle,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { ProductsGrid } from "@/components/home/products-grid";
import { ServerSection } from "@/components/server-section";
import WipeCountdown from "@/components/wipe-countdown";

type PlayerData = {
  success?: boolean;
  players?: number;
  channelName?: string;
};

const JOIN_STEPS = [
  { title: "Open Rust Console", text: "Head to the Community Servers tab." },
  {
    title: "Search for us",
    text: "Type RR1 RustySpoons Remastered into the search bar.",
  },
  { title: "Join the server", text: "Pick us from the list and jump in." },
  {
    title: "Join the Discord",
    text: "Get wipe news, support and updates from the community.",
  },
];

export default function HomePage() {
  const [players, setPlayers] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPlayers() {
      try {
        const response = await fetch("/api/discord/player-count", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data: PlayerData = await response.json();

        let count: number | null = null;

        if (data.success && typeof data.players === "number") {
          count = data.players;
        } else if (data.success && data.channelName) {
          const match = data.channelName.match(/🌐\s*(\d+)/u);
          if (match) count = Number(match[1]);
        }

        if (active && count !== null) {
          setPlayers(count);
        }
      } catch (error) {
        console.error("Player count unavailable:", error);
      }
    }

    loadPlayers();

    const interval = setInterval(loadPlayers, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-[#080706] text-[#f2eee8]">

      {/* HERO */}

      <section className="relative flex min-h-[680px] items-center justify-center overflow-hidden border-b border-[#765039]/20 sm:min-h-[760px]">

        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/rr1-hero.jpg')" }}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#080706]/85 via-[#080706]/70 to-[#080706]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,rgba(190,76,35,0.16),transparent_60%)]" />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center px-6 py-28 text-center">

          <div className="mb-8 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.35em] text-[#d99a6b] sm:text-xs">
            <span className="h-px w-8 bg-[#b76b43]" />
            RR1 Survival Network
            <span className="h-px w-8 bg-[#b76b43]" />
          </div>

          <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.4em] text-[#aaa198] sm:text-xs">
            Rust Console Edition
          </p>

          <h1 className="font-black uppercase leading-[0.78] tracking-[-0.085em]">
            <span className="block text-[clamp(5rem,13vw,10rem)] text-[#e47742]">
              RUSTY
            </span>
            <span className="mt-3 block text-[clamp(5rem,13vw,10rem)] text-[#f2eee8]">
              SPOONS
            </span>
          </h1>

          <div className="mt-9 h-[2px] w-20 bg-[#c56b3b]" />

          <p className="mt-7 max-w-md text-sm leading-7 text-[#c0b6ac] sm:text-base">
            Survive the wipe. Build your legacy.
            Make your mark on RR1.
          </p>

          <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">

            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-3 bg-[#c45c2d] px-8 py-4 text-xs font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#e07842]"
            >
              <ShoppingBag className="h-4 w-4" />
              Shop kits
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="https://discord.gg/rustyspoons"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-3 border border-white/25 bg-black/40 px-8 py-4 text-xs font-black uppercase tracking-[0.15em] text-white transition hover:border-[#d17b49] hover:bg-black/70"
            >
              <MessageCircle className="h-4 w-4" />
              Join Discord
            </a>

          </div>

          <div className="mt-5">
            <div className="inline-flex cursor-not-allowed items-center gap-3 border border-[#765039]/40 bg-black/30 px-7 py-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#a98a72]">
              <Sparkles className="h-4 w-4 text-[#d17b49]" />
              Prize Spins
              <span className="border border-[#765039]/50 px-2 py-1 text-[8px] tracking-wider text-[#d17b49]">
                Coming Soon
              </span>
            </div>
          </div>

          <div className="mt-16 flex items-center gap-4 text-[9px] font-bold uppercase tracking-[0.28em] text-[#8e8175]">
            <span>RR1</span>
            <span className="h-1 w-1 rounded-full bg-[#bd7048]" />
            <span>Rust Console</span>
            <span className="h-1 w-1 rounded-full bg-[#bd7048]" />
            <span>Remastered</span>
          </div>

        </div>
      </section>


      {/* LIVE NETWORK INFORMATION */}

      <section className="border-b border-[#765039]/25 bg-[#0d0b09]">

        <div className="mx-auto grid max-w-6xl divide-y divide-[#765039]/25 px-6 md:grid-cols-3 md:divide-x md:divide-y-0">

          <div className="py-8 text-center md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Network
            </p>
            <p className="mt-3 text-xl font-black uppercase text-[#d17b49]">
              RR1 Console
            </p>
            <p className="mt-1 text-xs text-[#827a72]">
              Rust Console Edition
            </p>
          </div>

          <div className="py-8 text-center md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Players online
            </p>
            <p className="mt-3 text-3xl font-black tabular-nums text-white">
              {players !== null ? players : "—"}
            </p>
            <p className="mt-1 text-xs text-[#827a72]">
              {players !== null
                ? "Survivors currently online"
                : "Live count unavailable"}
            </p>
          </div>

          <div className="py-8 text-center md:px-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b8170]">
              Wipe schedule
            </p>
            <div className="mt-3 flex justify-center">
              <WipeCountdown />
            </div>
          </div>

        </div>
      </section>


      {/* CHRISTMAS SHOWDOWN */}

      <section className="mx-auto max-w-6xl px-6 py-12">

        <div className="flex flex-col justify-between gap-5 border border-[#765039]/35 bg-[#120e0b] p-6 sm:flex-row sm:items-center sm:px-8">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              RR1 network event
            </p>

            <h2 className="mt-2 text-2xl font-black uppercase text-white">
              Christmas Showdown
            </h2>

            <p className="mt-2 text-sm text-[#a99b8e]">
              £500 cash prize · 7–31 December 2026
            </p>
          </div>

          <Link
            href="/christmas-showdown"
            className="inline-flex shrink-0 items-center justify-center gap-3 border border-[#a85c35] px-6 py-4 text-xs font-black uppercase tracking-[0.15em] text-[#e9a36e] transition hover:bg-[#a85c35] hover:text-white"
          >
            View event
            <ArrowRight className="h-4 w-4" />
          </Link>

        </div>
      </section>


      {/* SERVERS */}

      <section
        id="servers"
        className="border-y border-[#765039]/25 bg-[#0b0908] py-20"
      >

        <div className="mx-auto max-w-6xl px-6">

          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              The network
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase text-white sm:text-4xl">
              Find your server.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-7 text-[#9c938a]">
              Explore the RustySpoons network and get ready
              for your next wipe.
            </p>
          </div>

          <ServerSection />

        </div>
      </section>


      {/* HOW TO JOIN */}

      <section className="border-b border-[#765039]/25 bg-[#0d0b09] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              New here?
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase text-white sm:text-4xl">
              How to join.
            </h2>
          </div>

          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {JOIN_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="border border-[#765039]/35 bg-[#120e0b] p-6"
              >
                <p className="text-3xl font-black text-[#c45c2d]">
                  0{index + 1}
                </p>

                <h3 className="mt-3 text-lg font-black uppercase text-white">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#a99b8e]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>


      {/* SHOP */}

      <section className="bg-[#090807] py-20">

        <div className="mx-auto max-w-6xl px-6">

          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
                RustySpoons store
              </p>

              <h2 className="mt-3 text-3xl font-black uppercase text-white sm:text-4xl">
                The armory.
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-7 text-[#9c938a]">
                Browse kits, supplies and server packages.
                Get ready before the next fight.
              </p>
            </div>

            <Link
              href="/shop"
              className="inline-flex items-center gap-3 border-b border-[#c47b4c] pb-2 text-xs font-bold uppercase tracking-[0.15em] text-[#e3a16d] transition hover:text-white"
            >
              Browse all products
              <ArrowRight className="h-4 w-4" />
            </Link>

          </div>

          <ProductsGrid />

        </div>
      </section>


      {/* COMMUNITY */}

      <section className="border-t border-[#765039]/25 bg-[#100c09]">

        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#c47b4c]">
              Stay connected
            </p>

            <h2 className="mt-3 text-3xl font-black uppercase text-white">
              Part of the network?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#a49a90]">
              Get wipe announcements, server updates,
              community events and everything happening across RR1.
            </p>
          </div>

          <a
            href="https://discord.gg/rustyspoons"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-3 bg-[#c45c2d] px-8 py-4 text-xs font-black uppercase tracking-[0.15em] text-white transition hover:bg-[#e07842]"
          >
            <MessageCircle className="h-4 w-4" />
            Join the community
            <ArrowRight className="h-4 w-4" />
          </a>

        </div>
      </section>


    </main>
  );
}
