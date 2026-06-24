import type { CompassResult, CompassState } from "@/lib/types";

const STATE_META: Record<
  CompassState,
  { label: string; gloss: string; tone: string }
> = {
  GO: {
    label: "GO",
    gloss: "Initiate, launch, pitch, close.",
    tone: "text-accent",
  },
  PLAN: {
    label: "PLAN",
    gloss: "Strategize and prepare the ground — don't launch yet.",
    tone: "text-foreground",
  },
  HOLD: {
    label: "HOLD",
    gloss: "Protect your position. Don't sign or force moves today.",
    tone: "text-[#9a5b2c]",
  },
  HARVEST: {
    label: "HARVEST",
    gloss: "Collect, invoice, consolidate. Ask for what you're owed.",
    tone: "text-accent",
  },
};

export default function CompassHero({
  compass,
  note,
}: {
  compass: CompassResult;
  note: string;
}) {
  const today = STATE_META[compass.today];
  const month = STATE_META[compass.month];

  return (
    <section className="rounded-2xl border border-line bg-surface p-7 sm:p-9">
      <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted">
        Today&apos;s compass
      </p>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
        <span
          className={`font-serif text-6xl leading-none sm:text-7xl ${today.tone}`}
        >
          {today.label}
        </span>
        <span className="pb-1 text-sm text-muted">
          This month:{" "}
          <span className="font-medium text-foreground">{month.label}</span>
        </span>
      </div>
      <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-foreground">
        {note || today.gloss}
      </p>

      {compass.drivers?.length > 0 && (
        <ul className="mt-5 space-y-1.5 border-t border-line pt-4">
          {compass.drivers.map((d, i) => (
            <li key={i} className="flex gap-2 text-sm text-muted">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
              <span>{d}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
