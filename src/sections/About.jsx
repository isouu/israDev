const pillars = [
  {
    index: "01.",
    title: "AI Engineering",
    description:
      "Building practical machine learning and LLM-powered features.",
    focus: "LLMs · Applied ML",
  },
  {
    index: "02.",
    title: "Web & Mobile Development",
    description:
      "Creating responsive apps with React, Next.js, Vue, and Flutter.",
    focus: "Web · Mobile · APIs",
  },
  {
    index: "03.",
    title: "UI/UX Design",
    description:
      "Designing simple, clear interfaces that feel good to use.",
    focus: "Figma · Design Systems",
  },
];

export default function About() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative overflow-hidden px-5 py-24 md:py-28 border-t border-[color:var(--border-subtle-silver)]/25"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-25 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, var(--glow-soft-violet), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-5xl md:max-w-3xl lg:max-w-5xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Narrative Column */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <p className="text-xs font-semibold tracking-[0.22em] text-[color:var(--glow-pale-lavender)]">
              ABOUT
            </p>
            <h2
              id="about-heading"
              className="bg-[image:var(--gradient-text)] bg-clip-text text-transparent [text-wrap:balance]"
            >
              Turning ideas into smart, clean products.
            </h2>
            <p className="text-[15px] sm:text-base leading-relaxed text-[color:var(--text-soft-silver)]">
              I&apos;m Isra, an AI Engineer, developer, and UI/UX designer. I
              build web and mobile applications focused on clean design and
              reliable code.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[color:var(--text-muted-silver)]">
              <span>AI Engineering</span>
              <span aria-hidden="true">·</span>
              <span>Web &amp; Mobile</span>
              <span aria-hidden="true">·</span>
              <span>UI/UX Design</span>
            </div>
          </div>

          {/* Pillars Column */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {pillars.map((pillar) => (
              <article
                key={pillar.index}
                className="rounded-[var(--radius-card)] border border-[color:var(--border-subtle-silver)]/45 bg-[rgba(28,13,43,0.42)] p-6 backdrop-blur-[14px] transition-colors duration-200 hover:border-[color:var(--border-glass)]/80"
              >
                <div className="flex flex-col gap-2">
                  <h3 className="text-lg sm:text-xl font-medium text-[color:var(--text-silver-white)]">
                    <span className="mr-2 text-[color:var(--glow-soft-violet)] tabular-nums">
                      {pillar.index}
                    </span>
                    {pillar.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[color:var(--text-soft-silver)]">
                    {pillar.description}
                  </p>
                  <p className="pt-1 text-xs text-[color:var(--glow-pale-lavender)]/85">
                    {pillar.focus}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
