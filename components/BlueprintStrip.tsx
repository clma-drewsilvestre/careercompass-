import type { Blueprint } from "@/lib/reading";

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-sm text-foreground">{value}</dd>
    </div>
  );
}

export default function BlueprintStrip({ blueprint }: { blueprint: Blueprint }) {
  return (
    <section className="rounded-2xl border border-line bg-surface/60 px-6 py-5">
      <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
        Your blueprint
      </p>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 lg:grid-cols-5">
        <Item
          label="Day Master"
          value={`${blueprint.dayMaster} · ${blueprint.strength}`}
        />
        <Item label="Sun" value={blueprint.sun} />
        <Item label="Moon" value={blueprint.moon} />
        <Item
          label="Luck Pillar"
          value={
            blueprint.luckPillar
              ? `${blueprint.luckPillar.ganZhi} (${blueprint.luckPillar.element}) · from ${blueprint.luckPillar.startAge}`
              : "—"
          }
        />
        <Item
          label="Today's Energy"
          value={`${blueprint.todayEnergy.element} · ${
            blueprint.todayEnergy.favorable ? "favorable" : "testing"
          }`}
        />
      </dl>
      {!blueprint.timeKnown && (
        <p className="mt-4 text-xs text-muted">
          Add a birth time for houses and the hour pillar — a sharper read.
        </p>
      )}
    </section>
  );
}
