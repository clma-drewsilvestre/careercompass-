# Career Compass

A professional **timing dashboard** for entrepreneurs and career-driven people.
Enter your birth data and get your blueprint plus today's energy, translated into
concrete moves for **Business, Career, and Money**. It merges Western astrology
with Bazi (four pillars), a light Period 9 feng shui context line, and a
contemplative grounding note. Energy **plus agency** — never destiny.

> No login, no database, no payments. Birth data is processed in-memory only and
> is **never persisted server-side**.

## How it works

1. **Deterministic compute layer (`/lib`)** — all astronomy/Bazi math happens in
   code, never in the LLM:
   - `western.ts` — natal chart + current transits via
     [`circular-natal-horoscope-js`](https://www.npmjs.com/package/circular-natal-horoscope-js).
     Computes transit-to-natal aspects (conjunction/opposition/square/trine/sextile,
     ~3° orb) and flags which natal planets are "activated."
   - `bazi.ts` — four pillars, day master, current luck pillar (大运), and today's
     day energy via [`lunar-javascript`](https://www.npmjs.com/package/lunar-javascript).
   - `compass.ts` — maps the signals to one of four states: **GO / PLAN / HOLD /
     HARVEST** for today and this month.
   - `compute.ts` — `buildChartContext(input)` combines everything into one plain
     JSON object.
2. **Narrative (`/app/api/reading/route.ts`)** — one server-side Anthropic call
   (`claude-sonnet-4-6`) turns that JSON into plain-language, jargon-free business
   guidance. Strict JSON in, strict JSON out.
3. **UI (`/app/page.tsx` + `/components`)** — a clean, fintech-style dashboard.

### Career Compass states

| State | Meaning |
|-------|---------|
| **GO** | Supportive transits to Sun/Jupiter/Mars + favorable day element → initiate, launch, pitch, close. |
| **PLAN** | Mixed/building energy, Mercury/Saturn emphasis → strategize, prepare, don't launch. |
| **HOLD** | Hard Saturn/Mars angles, unfavorable day element, or Mercury retrograde → protect, don't sign. |
| **HARVEST** | Jupiter/Venus support + completion → collect, invoice, consolidate, ask for what you're owed. |

### Favorable-element heuristic (documented MVP rule)

In `bazi.ts`, the Day Master (DM) is the element of the day stem. We tally the
element of every stem and branch in the chart (Month branch double-weighted as
the seasonal root). "Support" = the DM's Resource (the element that produces it) +
Peer (same element). "Drain/balance" = its Output, Wealth, and Officer elements.

- If **support ≥ drain → strong** DM → favorable elements are Output / Wealth /
  Officer (the draining, balancing ones).
- If **weak** → favorable elements are Resource / Peer (the supporting ones).

Today's day-stem element and the current luck pillar are then marked favorable or
not against that set. This is a deliberately simple strong/weak model for the MVP.

### Known MVP simplifications

- **Birth place is free text and not geocoded.** Signs are accurate; houses /
  ascendant (shown only when a birth time is given) use a neutral location and are
  therefore approximate. Geocoding is a future enhancement.
- **Luck-pillar direction assumes male.** Bazi luck-pillar (大运) direction depends
  on gender; the spec's inputs are date/time/place only, so the MVP assumes male
  and labels the assumption in the data (`genderAssumption`).

## Getting started

```bash
npm install
cp .env.example .env.local   # then add your key
# .env.local:
# ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `ANTHROPIC_API_KEY` is the
only required env var. `.env.local` is gitignored.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import it in Vercel.
3. Add `ANTHROPIC_API_KEY` to the Vercel project's Environment Variables.
4. Deploy.

## Privacy

Birth data is sent to the API route, used to compute the chart and generate the
reading, and discarded. Nothing is logged or stored. The waitlist button is a
client-only stub in the MVP and posts nowhere.

## Not in this MVP (next)

- Premium **full report**: feng shui flying-stars chart, complete Bazi luck-pillar
  timeline, and Western progressions.
- Saved charts / accounts.
- "Best dates" planner.
- Tarot / crystal action layer.
- Career Compass book companion mode.
- Real waitlist capture + payments.
- Geocoding for accurate houses; optional gender input for accurate luck pillars.
