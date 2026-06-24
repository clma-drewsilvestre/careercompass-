export default function DomainCard({
  label,
  body,
}: {
  label: string;
  body: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <h3 className="font-serif text-xl text-foreground">{label}</h3>
      <p className="mt-3 text-[15px] leading-relaxed text-foreground/90">
        {body}
      </p>
    </div>
  );
}
