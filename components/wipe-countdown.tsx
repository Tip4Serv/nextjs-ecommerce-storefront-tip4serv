
"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Flame } from "lucide-react";

const ANCHOR = new Date(Date.UTC(2026, 11, 17));
const WIPE_INTERVAL_DAYS = 14;
const WIPE_HOUR = 19;
const TIME_ZONE = "Europe/London";

function getLondonDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  return new Date(Date.UTC(
    get("year"),
    get("month") - 1,
    get("day")
  ));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86400000);
}

function londonTimeToUtc(date: Date, hour: number) {
  const guess = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    hour
  );

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(guess));

  const get = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value);

  const representedAsUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second")
  );

  return new Date(guess - (representedAsUtc - guess));
}

function getWipeSchedule(now: Date) {
  const today = getLondonDate(now);

  const daysSinceAnchor = Math.floor(
    (today.getTime() - ANCHOR.getTime()) / 86400000
  );

  const cycle = Math.floor(daysSinceAnchor / WIPE_INTERVAL_DAYS);

  const currentWipeDate = addDays(
    ANCHOR,
    cycle * WIPE_INTERVAL_DAYS
  );

  const currentWipe = londonTimeToUtc(
    currentWipeDate,
    WIPE_HOUR
  );

  let lastWipe: Date;
  let nextWipe: Date;

  if (currentWipe.getTime() <= now.getTime()) {
    lastWipe = currentWipe;
    nextWipe = londonTimeToUtc(
      addDays(currentWipeDate, WIPE_INTERVAL_DAYS),
      WIPE_HOUR
    );
  } else {
    lastWipe = londonTimeToUtc(
      addDays(currentWipeDate, -WIPE_INTERVAL_DAYS),
      WIPE_HOUR
    );
    nextWipe = currentWipe;
  }

  return { lastWipe, nextWipe };
}

function formatWipeDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export default function WipeCountdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());

    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (!now) return null;

  const { lastWipe, nextWipe } = getWipeSchedule(now);

  const remaining = Math.max(
    0,
    nextWipe.getTime() - now.getTime()
  );

  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining / 3600000) % 24);
  const minutes = Math.floor((remaining / 60000) % 60);
  const seconds = Math.floor((remaining / 1000) % 60);

  const units = [
    { label: "DAYS", value: days },
    { label: "HRS", value: hours },
    { label: "MIN", value: minutes },
    { label: "SEC", value: seconds },
  ];

  return (
    <div className="rounded-2xl border border-[#d69a45]/30 bg-black/75 backdrop-blur-md p-5 text-center">

      <div className="flex items-center justify-center gap-2 text-sm font-bold tracking-[0.18em] text-[#d8d0c5] uppercase">
        <Flame className="w-4 h-4 text-[#f0c477]" />
        Next Wipe In
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {units.map((unit) => (
          <div key={unit.label}>
            <div className="text-2xl md:text-3xl font-black tabular-nums text-[#f0c477]">
              {String(unit.value).padStart(2, "0")}
            </div>
            <div className="mt-1 text-[10px] font-bold tracking-widest text-[#a99a88]">
              {unit.label}
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-[#a99a88] mt-3">
        THURSDAY · 19:00 UK TIME
      </p>

      <div className="border-t border-[#d69a45]/20 mt-5 pt-4">
        <div className="flex items-center justify-center gap-2 text-xs font-bold tracking-[0.16em] text-[#d8d0c5] uppercase">
          <CalendarDays className="w-4 h-4 text-[#f0c477]" />
          Last Wipe
        </div>

        <p className="text-sm font-bold text-[#f0c477] mt-2">
          {formatWipeDate(lastWipe)}
        </p>
      </div>

    </div>
  );
}
