export default function GroundingLine({ line }: { line: string }) {
  return (
    <section className="py-2 text-center">
      <p className="mx-auto max-w-lg font-serif text-lg leading-relaxed text-foreground/80 italic">
        {line}
      </p>
    </section>
  );
}
