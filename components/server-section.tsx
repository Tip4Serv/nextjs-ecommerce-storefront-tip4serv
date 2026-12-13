
"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";

type ServerData = {
  connected: boolean;
  status: string;
  game: string;
  maxPlayers: number | null;
};

type PlayerData = {
  success: boolean;
  players?: number;
  maxPlayers?: number;
};

export function ServerSection() {
  const [server, setServer] = useState<ServerData | null>(null);
  const [players, setPlayers] = useState<PlayerData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function fetchServerStatus() {
      try {
        const response = await fetch("/api/nitrado/server", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Server unavailable");

        const data: ServerData = await response.json();

        if (active) setServer(data);
      } catch {
        if (active) setServer(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    async function fetchPlayers() {
      try {
        const response = await fetch("/api/discord/player-count", {
          cache: "no-store",
        });

        if (!response.ok) throw new Error("Player count unavailable");

        const data: PlayerData = await response.json();

        if (active) setPlayers(data);
      } catch {
        if (active) setPlayers(null);
      }
    }

    fetchServerStatus();
    fetchPlayers();

    const interval = setInterval(() => {
      fetchServerStatus();
      fetchPlayers();
    }, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const isOnline = server?.connected && server.status === "started";

  const playerCount =
    players?.success && typeof players.players === "number"
      ? players.players
      : null;

  const maxPlayers = players?.maxPlayers ?? server?.maxPlayers ?? 100;

  return (
    <section id="servers" className="bg-[#100f0d] py-16">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#d69a45]">
            THE RUSTYSPOONS NETWORK
          </p>

          <h2 className="text-3xl font-black text-white md:text-4xl">
            OUR <span className="text-[#d69a45]">SERVER</span>
          </h2>
        </div>

        <div className="rounded-2xl border border-[#d69a45]/30 bg-[#191714] p-5 shadow-[0_0_35px_rgba(214,154,69,0.06)] transition-colors hover:border-[#d69a45]/60 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-black text-white sm:text-2xl">
                RR1 RUSTYSPOONS REMASTERED
              </h3>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#b5aa9a]">
                <span>
                  Players{" "}
                  <strong className="ml-1 text-lg text-white">
                    {playerCount !== null
                      ? `${playerCount}/${maxPlayers}`
                      : `--/${maxPlayers}`}
                  </strong>
                </span>

                <span>
                  Queue{" "}
                  <strong className="ml-1 text-lg text-white">--</strong>
                </span>
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 sm:items-end">
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={`h-2 w-2 rounded-full ${
                    loading
                      ? "bg-yellow-400"
                      : isOnline
                        ? "bg-green-500"
                        : "bg-red-500"
                  }`}
                />

                <span className="text-[#e8dfd3]">
                  {loading
                    ? "Checking..."
                    : isOnline
                      ? "Online"
                      : "Offline"}
                </span>
              </div>

              <a
                href="/shop"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#f0c477] transition-colors hover:text-white"
              >
                VIEW STORE <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h4 className="font-bold text-white">
              JOIN THE RUSTYSPOONS COMMUNITY
            </h4>
            <p className="mt-1 text-sm text-[#b5aa9a]">
              Wipe announcements, server updates and community events.
            </p>
          </div>

          <a
            href="https://discord.gg/rustyspoons"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#d69a45] px-5 py-3 text-sm font-bold text-[#15110b] transition-colors hover:bg-[#f0c477]"
          >
            <MessageCircle size={17} />
            JOIN DISCORD
          </a>
        </div>

        <p className="mt-4 text-xs text-[#8f8578]">
          Server information refreshes every 60 seconds.
        </p>
      </div>
    </section>
  );
}
