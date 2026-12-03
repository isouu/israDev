import { useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiLayers,
  FiCheck,
  FiExternalLink,
  FiCode,
} from "react-icons/fi";
import ProjectImage from "../components/ProjectImage";
import {
  isSupabaseStoragePath,
  listPublishedProjects,
} from "../lib/projectRepository";
import { supabase } from "../lib/supabaseClient";

const COMING_SOON_SLIDES = [
  {
    id: "coming-soon-2",
    slot: "02",
    discipline: "Web & Mobile",
    title: "Coming Soon",
    description: "New projects added from the admin dashboard will appear here.",
    isPlaceholder: true,
  },
  {
    id: "coming-soon-3",
    slot: "03",
    discipline: "UI/UX & AI",
    title: "Coming Soon",
    description: "Upcoming work will be published here soon.",
    isPlaceholder: true,
  },
];

function isSafeLink(url) {
  if (!url || typeof url !== "string") {
    return false;
  }
  return url.startsWith("https://") || url.startsWith("http://");
}

function isSafeMediaSrc(url) {
  if (!url || typeof url !== "string") {
    return false;
  }
  return (
    url.startsWith("https://") ||
    url.startsWith("http://") ||
    /^\/[a-zA-Z0-9_./-]+$/.test(url) ||
    isSupabaseStoragePath(url)
  );
}

function ProjectVisual({ imageUrl, imageUrls = [], title }) {
  const [hasError, setHasError] = useState(false);
  const safeSrc = isSafeMediaSrc(imageUrl) ? imageUrl : "";

  return (
    <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-[color:var(--border-glass)]/50 bg-[rgba(8,2,15,0.68)] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.7)]">
      {!hasError && safeSrc ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden">
          <ProjectImage
            imageUrl={safeSrc}
            alt={`${title} preview`}
            onError={() => setHasError(true)}
            className="h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgba(8,2,15,0.75)] via-transparent to-transparent"
          />
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 p-6 text-center">
          <FiLayers
            className="h-6 w-6 text-[color:var(--glow-pale-lavender)]"
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-[color:var(--text-silver-white)]">
            {title}
          </span>
        </div>
      )}

      {imageUrls.length > 0 && (
        <div className="flex gap-2 overflow-x-auto border-t border-[color:var(--border-glass)]/30 p-2">
          {imageUrls.map((url, index) => (
            <div
              key={`${url}-${index}`}
              className="h-14 w-16 shrink-0 overflow-hidden rounded-md border border-[color:var(--border-glass)]/40"
            >
              <ProjectImage
                imageUrl={url}
                alt={`${title} image ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-t border-[color:var(--border-glass)]/30 bg-[rgba(20,5,34,0.72)] px-4 py-2.5 text-xs text-[color:var(--text-soft-silver)] backdrop-blur-md">
        <span className="truncate">{title}</span>
      </div>
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [hasManualInteracted, setHasManualInteracted] = useState(false);

  useEffect(() => {
    let active = true;

    async function refreshProjects() {
      try {
        const rows = await listPublishedProjects();
        if (active) {
          setProjects(
            rows.map((project, index) => ({
              ...project,
              slot: String(index + 1).padStart(2, "0"),
            }))
          );
          setProjectsError("");
        }
      } catch (error) {
        if (active) {
          setProjectsError(
            error instanceof Error
              ? error.message
              : "Could not load published projects."
          );
        }
      } finally {
        if (active) {
          setIsLoadingProjects(false);
        }
      }
    }

    void refreshProjects();
    const channel = supabase
      ? supabase
          .channel("portfolio-projects")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "projects" },
            () => void refreshProjects()
          )
          .subscribe((status) => {
            if (
              active &&
              (status === "CHANNEL_ERROR" || status === "TIMED_OUT")
            ) {
              setProjectsError("Live project updates are unavailable.");
            }
          })
      : null;
    const refreshInterval = window.setInterval(
      () => void refreshProjects(),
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

  const slides = projects.length > 0 ? projects : COMING_SOON_SLIDES;

  const totalSlides = slides.length;
  const safeIndex = activeIndex >= totalSlides ? 0 : activeIndex;

  useEffect(() => {
    if (totalSlides <= 1 || isPaused || hasManualInteracted) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      return;
    }

    const intervalId = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5500);

    return () => clearInterval(intervalId);
  }, [totalSlides, isPaused, hasManualInteracted]);

  function handlePrev() {
    setHasManualInteracted(true);
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }

  function handleNext() {
    setHasManualInteracted(true);
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }

  function handleSelectSlide(idx) {
    setHasManualInteracted(true);
    setActiveIndex(idx);
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowLeft") {
      handlePrev();
    } else if (event.key === "ArrowRight") {
      handleNext();
    }
  }

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="relative overflow-hidden px-5 py-24 md:py-28 border-t border-[color:var(--border-subtle-silver)]/25"
    >
      {/* Soft corner light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full opacity-25 blur-[110px]"
        style={{
          background:
            "radial-gradient(circle, var(--glow-soft-violet), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-5xl md:max-w-3xl lg:max-w-5xl flex flex-col gap-10">
        {/* Section Header & Carousel Navigation */}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 max-w-xl">
            <p className="text-xs font-semibold tracking-[0.22em] text-[color:var(--glow-pale-lavender)]">
              PROJECTS
            </p>
            <h2
              id="projects-heading"
              className="bg-[image:var(--gradient-text)] bg-clip-text text-transparent [text-wrap:balance]"
            >
              Projects
            </h2>
            <p className="text-[15px] text-[color:var(--text-soft-silver)]">
              Featured builds and upcoming releases.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="mr-1 text-xs font-medium text-[color:var(--text-muted-silver)] tabular-nums">
              {String(safeIndex + 1).padStart(2, "0")} /{" "}
              {String(totalSlides).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous project slide"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/60 bg-[rgba(28,13,43,0.55)] text-[color:var(--text-silver-white)] transition-all duration-200 hover:border-[color:var(--glow-soft-violet)] hover:text-[color:var(--text-pure-white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)]"
            >
              <FiChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next project slide"
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/60 bg-[rgba(28,13,43,0.55)] text-[color:var(--text-silver-white)] transition-all duration-200 hover:border-[color:var(--glow-soft-violet)] hover:text-[color:var(--text-pure-white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)]"
            >
              <FiChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {projectsError && (
          <p
            role="alert"
            className="rounded-[var(--radius-button)] border border-rose-400/40 bg-rose-950/25 px-4 py-3 text-sm text-rose-200"
          >
            {projectsError}
          </p>
        )}

        {isLoadingProjects && (
          <p className="text-sm text-[color:var(--text-muted-silver)]">
            Loading published projects...
          </p>
        )}

        {/* Carousel Viewport */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Projects carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onTouchStart={() => setHasManualInteracted(true)}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={() => setIsPaused(false)}
          className="overflow-hidden rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--glow-soft-violet)]"
        >
          <div
            className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translateX(-${safeIndex * 100}%)` }}
          >
            {slides.map((slide) => (
              <div key={slide.id || slide.slot} className="w-full shrink-0">
                <article className="relative h-full overflow-hidden rounded-[20px] border border-[color:var(--border-glass)]/55 bg-[rgba(20,5,34,0.55)] p-7 sm:p-10 md:p-12 backdrop-blur-[18px] shadow-[var(--shadow-card)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full opacity-35 blur-3xl"
                    style={{
                      background:
                        "radial-gradient(circle, var(--glow-smoky-lavender), transparent 70%)",
                    }}
                  />

                  {slide.isPlaceholder ? (
                    <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between min-h-[260px]">
                      <div className="flex flex-col gap-4 max-w-xl">
                        <div className="flex items-center gap-2 text-xs text-[color:var(--glow-pale-lavender)]">
                          <span className="tabular-nums">Slot {slide.slot}</span>
                          <span aria-hidden="true">·</span>
                          <span>{slide.discipline}</span>
                        </div>

                        <h3 className="text-3xl sm:text-4xl font-semibold tracking-tight bg-[image:var(--gradient-text)] bg-clip-text text-transparent">
                          {slide.title}
                        </h3>

                        <p className="text-[15px] sm:text-base leading-relaxed text-[color:var(--text-soft-silver)]">
                          {slide.description}
                        </p>
                      </div>

                      <div className="flex h-40 w-full md:h-48 md:w-64 shrink-0 flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-[color:var(--border-glass)]/55 bg-[rgba(8,2,15,0.45)] p-6 text-center">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[color:var(--border-glass)]/50 bg-[var(--purple-deep-violet)]/60 text-[color:var(--glow-pale-lavender)]">
                          <FiLayers className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="text-sm font-medium text-[color:var(--text-silver-white)]">
                          Coming Soon
                        </span>
                        <span className="text-xs text-[color:var(--text-muted-silver)]">
                          Admin Dashboard
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                      <div className="lg:col-span-7 flex flex-col gap-5">
                        <div className="flex items-center gap-2 text-xs text-[color:var(--glow-pale-lavender)]">
                          <span className="tabular-nums">Project {slide.slot}</span>
                          <span aria-hidden="true">·</span>
                          <span>{slide.discipline}</span>
                        </div>

                        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight bg-[image:var(--gradient-text)] bg-clip-text text-transparent [text-wrap:balance]">
                          {slide.title}
                        </h3>

                        <p className="text-[15px] leading-relaxed text-[color:var(--text-soft-silver)]">
                          {slide.description}
                        </p>

                        {Array.isArray(slide.features) &&
                          slide.features.length > 0 && (
                            <div className="flex flex-col gap-2">
                              <p className="text-xs font-semibold tracking-wider text-[color:var(--glow-pale-lavender)]">
                                Key features
                              </p>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                                {slide.features.map((feature) => (
                                  <li
                                    key={feature}
                                    className="flex items-start gap-2 text-sm text-[color:var(--text-soft-silver)]"
                                  >
                                    <FiCheck
                                      className="mt-1 h-3.5 w-3.5 shrink-0 text-[color:var(--glow-soft-violet)]"
                                      aria-hidden="true"
                                    />
                                    <span>{feature}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                        {Array.isArray(slide.technologies) &&
                          slide.technologies.length > 0 && (
                            <ul
                              aria-label="Technologies used"
                              className="flex flex-wrap gap-2 pt-1"
                            >
                              {slide.technologies.map((tech) => (
                                <li
                                  key={tech}
                                  className="rounded-full border border-[color:var(--border-glass)]/40 bg-[rgba(41,7,71,0.24)] px-3.5 py-1 text-xs font-medium text-[color:var(--text-silver-white)] backdrop-blur-md"
                                >
                                  {tech}
                                </li>
                              ))}
                            </ul>
                          )}

                        {(isSafeLink(slide.liveUrl) ||
                          isSafeLink(slide.repoUrl)) && (
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            {isSafeLink(slide.liveUrl) && (
                              <a
                                href={slide.liveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-[color:var(--glow-pale-lavender)] underline underline-offset-4 hover:text-[color:var(--text-pure-white)]"
                              >
                                <FiExternalLink className="h-4 w-4" aria-hidden="true" />
                                Live Demo
                              </a>
                            )}
                            {isSafeLink(slide.repoUrl) && (
                              <a
                                href={slide.repoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-[color:var(--text-soft-silver)] underline underline-offset-4 hover:text-[color:var(--text-pure-white)]"
                              >
                                <FiCode className="h-4 w-4" aria-hidden="true" />
                                Source Code
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-5">
                        <ProjectVisual
                          imageUrl={slide.imageUrl}
                          imageUrls={slide.imageUrls}
                          title={slide.title}
                        />
                      </div>
                    </div>
                  )}
                </article>
              </div>
            ))}
          </div>
        </div>

        {/* Slide Selectors */}
        <div className="flex items-center justify-center gap-2">
          {slides.map((slide, idx) => {
            const isCurrent = idx === safeIndex;
            return (
              <button
                key={slide.id || slide.slot || idx}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                aria-label={`Go to project slide ${idx + 1}`}
                aria-current={isCurrent ? "true" : undefined}
                className={`h-2.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)] ${
                  isCurrent
                    ? "w-8 bg-[var(--glow-soft-violet)]"
                    : "w-2.5 bg-[var(--border-subtle-silver)]/70 hover:bg-[var(--glow-smoky-lavender)]"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
