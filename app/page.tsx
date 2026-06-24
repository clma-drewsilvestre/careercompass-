"use client";

import { useState } from "react";
import CompassHero from "@/components/CompassHero";
import DomainCard from "@/components/DomainCard";
import BlueprintStrip from "@/components/BlueprintStrip";
import GroundingLine from "@/components/GroundingLine";
import type { ReadingResponse } from "@/lib/reading";

const PERIOD_9_LINE =
  "We're in Period 9 (2024–2043), feng shui's Fire era — when visibility, ideas, reputation, and purpose-led work rise over old asset-heavy models. Build for that wind.";

export default function Home() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [place, setPlace] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReadingResponse | null>(null);

  async function readCompass(e: React.FormEvent) {
    e.preventDefault();
    if (!date) {
      setError("Please enter your birth date.");
      return;
    }
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time: time || null,
          place: place || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setResult(data as ReadingResponse);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 sm:py-16">
      {/* Masthead */}
      <header className="mb-8">
        <h1 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
          Career Compass
        </h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">
          Your timing dashboard for business, career, and money. Enter your birth
          data to read today&apos;s energy and the concrete moves it favors.
          Energy plus agency — never destiny.
        </p>
      </header>

      {/* Input card */}
      <form
        onSubmit={readCompass}
        className="rounded-2xl border border-line bg-surface p-6 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Birth date <span className="text-accent">*</span>
            </span>
            <input
              type="date"
              required
              value={date}
              max="2099-12-31"
              onChange={(e) => setDate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Birth time <span className="normal-case opacity-70">(optional)</span>
            </span>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              Birth place <span className="normal-case opacity-70">(optional)</span>
            </span>
            <input
              type="text"
              value={place}
              placeholder="City"
              onChange={(e) => setPlace(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent"
            />
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Reading your compass…" : "Read my compass"}
          </button>
          <span className="text-xs text-muted">
            Your birth data is processed in-memory only and never stored.
          </span>
        </div>
        {error && (
          <p className="mt-4 rounded-lg bg-[#9a5b2c]/10 px-3 py-2 text-sm text-[#9a5b2c]">
            {error}
          </p>
        )}
      </form>

      {/* Loading skeleton */}
      {loading && (
        <div className="mt-8 space-y-4">
          <div className="h-44 animate-pulse rounded-2xl border border-line bg-surface" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="h-36 animate-pulse rounded-2xl border border-line bg-surface" />
            <div className="h-36 animate-pulse rounded-2xl border border-line bg-surface" />
            <div className="h-36 animate-pulse rounded-2xl border border-line bg-surface" />
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="mt-8 space-y-7">
          {result.reading.headline && (
            <p className="font-serif text-xl leading-snug text-foreground">
              {result.reading.headline}
            </p>
          )}

          <CompassHero
            compass={result.compass}
            note={result.reading.compassNote}
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <DomainCard label="Business" body={result.reading.business} />
            <DomainCard label="Money" body={result.reading.money} />
            <DomainCard label="Career" body={result.reading.career} />
          </div>

          <BlueprintStrip blueprint={result.blueprint} />

          <GroundingLine line={result.reading.groundingLine} />

          <p className="border-t border-line pt-5 text-center text-sm leading-relaxed text-muted">
            {PERIOD_9_LINE}
          </p>

          {/* Premium CTA (stub) */}
          <Waitlist />
        </div>
      )}

      {/* Persistent Period 9 line when no result yet */}
      {!result && !loading && (
        <p className="mt-10 text-center text-sm leading-relaxed text-muted">
          {PERIOD_9_LINE}
        </p>
      )}

      <footer className="mt-12 border-t border-line pt-6 text-center text-xs text-muted">
        Career Compass merges Western astrology and Bazi with a light Period 9
        feng shui layer. Guidance describes conditions and actions, not fixed
        outcomes.
      </footer>
    </main>
  );
}

function Waitlist() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    // Stub: no backend in the MVP. Capture intent client-side only.
    setJoined(true);
  }

  return (
    <section className="rounded-2xl border border-accent/30 bg-accent-soft p-7 text-center">
      <h3 className="font-serif text-2xl text-foreground">
        Unlock your full report
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-foreground/80">
        Feng Shui flying stars, your complete Bazi luck-pillar timeline, and
        Western progressions — merged into one timing plan. Join the waitlist.
      </p>
      {joined ? (
        <p className="mt-5 text-sm font-medium text-accent">
          You&apos;re on the list. We&apos;ll be in touch.
        </p>
      ) : (
        <form
          onSubmit={submit}
          className="mx-auto mt-5 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            placeholder="you@company.com"
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-accent/30 bg-surface px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90"
          >
            Join the waitlist
          </button>
        </form>
      )}
    </section>
  );
}
