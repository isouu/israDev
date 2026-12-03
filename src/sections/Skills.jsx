import { useEffect, useState } from "react";
import { listSkillGroups } from "../lib/skillRepository";
import { supabase } from "../lib/supabaseClient";

const DEFAULT_SKILL_GROUPS = [
  {
    category: "AI & ML",
    title: "AI & Machine Learning",
    summary:
      "Building intelligent models, LLM-powered applications, and data-driven solutions.",
    items: [
      "Python",
      "Machine Learning",
      "Deep Learning",
      "PyTorch",
      "TensorFlow",
      "Scikit-Learn",
      "Pandas",
      "NumPy",
      "Computer Vision",
      "NLP",
      "LLMs",
      "RAG",
    ],
  },
  {
    category: "Frontend & Mobile",
    title: "Frontend & Mobile",
    summary: "Web and mobile apps built with modern frameworks.",
    items: [
      "React",
      "Next.js",
      "Vue",
      "Flutter",
      "JavaScript",
      "TypeScript",
      "Tailwind CSS",
      "Vite",
    ],
  },
  {
    category: "UI & Backend",
    title: "UI/UX Design",
    summary: "Clean interfaces, user flows, and design systems.",
    items: ["Figma", "Design Systems", "Wireframing", "Prototyping"],
  },
  {
    category: "UI & Backend",
    title: "Backend & Tools",
    summary: "Server APIs, databases, and developer workflows.",
    items: ["Node.js", "Express", "REST APIs", "SQL", "NoSQL", "Git & GitHub"],
  },
];

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [skillGroups, setSkillGroups] = useState(DEFAULT_SKILL_GROUPS);
  const [skillsError, setSkillsError] = useState("");

  useEffect(() => {
    let active = true;

    async function refreshSkills() {
      try {
        const groups = await listSkillGroups();
        if (active) {
          setSkillGroups(groups);
          setSkillsError("");
        }
      } catch (error) {
        if (active) {
          console.error("Could not load portfolio skills:", error);
          setSkillsError(
            "Live skills are unavailable; showing the saved portfolio skills."
          );
        }
      }
    }

    void refreshSkills();
    const channel = supabase
      ? supabase
          .channel("portfolio-skills")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "skill_groups" },
            () => void refreshSkills()
          )
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "skills" },
            () => void refreshSkills()
          )
          .subscribe()
      : null;
    const refreshInterval = window.setInterval(
      () => void refreshSkills(),
      30000
    );

    return () => {
      active = false;
      window.clearInterval(refreshInterval);
      if (channel && supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, []);

  const categories = [
    "All",
    ...new Set(skillGroups.map((group) => group.category)),
  ];

  const selectedCategory = categories.includes(activeCategory)
    ? activeCategory
    : "All";
  const visibleGroups =
    selectedCategory === "All"
      ? skillGroups
      : skillGroups.filter((group) => group.category === selectedCategory);

  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="relative overflow-hidden px-5 py-24 md:py-28 border-t border-[color:var(--border-subtle-silver)]/25"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full opacity-25 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, var(--glow-smoky-lavender), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-5xl md:max-w-3xl lg:max-w-5xl flex flex-col gap-10">
        {/* Header + Filter Controls */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3 max-w-xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[color:var(--glow-pale-lavender)]">
              SKILLS
            </p>
            <h2
              id="skills-heading"
              className="bg-[image:var(--gradient-text)] bg-clip-text text-transparent [text-wrap:balance]"
            >
              Skills &amp; Stack
            </h2>
            <p className="text-[15px] text-[color:var(--text-soft-silver)]">
              Technologies and tools I work with.
            </p>
          </div>

          {skillsError && (
            <p
              role="status"
              className="text-xs text-[color:var(--text-muted-silver)]"
            >
              {skillsError}
            </p>
          )}

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/45 bg-[rgba(20,5,34,0.55)] p-1.5 backdrop-blur-md"
          >
            {categories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[38px] rounded-[8px] px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)] ${
                    isActive
                      ? "bg-[var(--purple-deep-violet)] text-[color:var(--text-pure-white)] border border-[color:var(--border-glass)]/70 shadow-[0_0_16px_rgba(150,113,184,0.2)]"
                      : "text-[color:var(--text-muted-silver)] border border-transparent hover:text-[color:var(--text-silver-white)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {visibleGroups.map((group) => (
            <article
            key={group.id || group.title}
              className="flex flex-col justify-between gap-5 rounded-[var(--radius-card)] border border-[color:var(--border-subtle-silver)]/45 bg-[rgba(28,13,43,0.42)] p-6 backdrop-blur-[14px] transition-colors duration-200 hover:border-[color:var(--border-glass)]/80"
            >
              <div className="flex flex-col gap-2">
                <span className="text-xs text-[color:var(--glow-pale-lavender)]">
                  {group.category}
                </span>
                <h3 className="text-xl font-medium text-[color:var(--text-silver-white)]">
                  {group.title}
                </h3>
                <p className="text-sm leading-relaxed text-[color:var(--text-muted-silver)]">
                  {group.summary}
                </p>
              </div>

              <ul className="flex flex-wrap gap-2 border-t border-[color:var(--border-subtle-silver)]/30 pt-4">
                {group.items.map((item) => (
                  <li
                    key={typeof item === "string" ? item : item.id}
                    className="rounded-full border border-[color:var(--border-glass)]/40 bg-[rgba(41,7,71,0.24)] px-3.5 py-1.5 text-xs sm:text-sm font-medium text-[color:var(--text-silver-white)] backdrop-blur-md transition-all duration-150 hover:border-[color:var(--glow-soft-violet)]/65 hover:bg-[rgba(80,36,119,0.34)] hover:text-[color:var(--text-pure-white)]"
                  >
                    {typeof item === "string" ? item : item.name}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
