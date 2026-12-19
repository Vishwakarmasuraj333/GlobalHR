export function PageHero({
  eyebrow,
  title,
  description,
  accent = "blue",
}: {
  eyebrow?: string;
  title: string;
  description: string;
  accent?: "blue" | "dark" | "charcoal";
}) {
  const bg =
    accent === "dark"
      ? "bg-brand-dark"
      : accent === "charcoal"
        ? "bg-brand-charcoal"
        : "bg-brand-blue";

  return (
    <section className={`w-full ${bg} text-white py-14 sm:py-16`}>
      <div className="mx-auto max-w-[1170px] px-4 sm:px-6 lg:px-8 text-center">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-widest text-white/80 mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-white/90 max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
      </div>
    </section>
  );
}
