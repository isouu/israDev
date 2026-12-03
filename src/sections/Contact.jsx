import { useState } from "react";
import { FiSend, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import contactWavesImg from "../assets/images/contact_purple_waves_1796223413804.jpg";

const RECIPIENT_EMAIL = "lamoudiisra@gmail.com";

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const contactLinks = [
  {
    label: "GitHub",
    href: "https://github.com/isouu",
    icon: FaGithub,
    external: true,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/lamoudi-isra-109294296?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    icon: FaLinkedin,
    external: true,
  },
];

export default function Contact() {
  const [formData, setFormData] = useState(initialForm);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState("idle"); // "idle" | "sent"
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedName, setSubmittedName] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) {
      setErrorMessage("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSending(true);
    setErrorMessage("");

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedMessage = formData.message.trim();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          website: formData.website,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Could not send your message.");
      }

      setSubmittedName(trimmedName || "there");
      setStatus("sent");
    } catch (error) {
      console.error("Contact form submission failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not send right now. Please try again later."
      );
    } finally {
      setIsSending(false);
    }
  }

  function handleReset() {
    setFormData(initialForm);
    setStatus("idle");
    setErrorMessage("");
  }

  const mailtoHref = `mailto:${RECIPIENT_EMAIL}?subject=${encodeURIComponent(
    formData.subject || "Portfolio Inquiry"
  )}&body=${encodeURIComponent(
    `Hi Isra,\n\n${formData.message}\n\nFrom: ${formData.name} (${formData.email})`
  )}`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative isolate overflow-hidden px-5 py-24 md:py-32 bg-[var(--bg-black-plum)]"
    >
      {/* Fallback deep purple atmospheric gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% 25%, rgba(34, 5, 60, 0.85), transparent 65%), radial-gradient(ellipse 75% 65% at 85% 75%, rgba(31, 11, 77, 0.8), transparent 65%), linear-gradient(180deg, #08020f 0%, #140522 50%, #08020f 100%)",
        }}
      />

      {/* Abstract flowing 3D purple shapes backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <img
          src={contactWavesImg}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-70 scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(20, 5, 34, 0.32) 0%, rgba(8, 2, 15, 0.86) 78%)",
          }}
        />
      </div>

      {/* Main glassmorphic container */}
      <div className="mx-auto max-w-3xl">
        <div className="relative overflow-hidden rounded-[24px] border border-[color:var(--border-glass)]/55 bg-[rgba(20,5,34,0.56)] p-6 sm:p-10 md:p-12 backdrop-blur-[24px] shadow-[0_24px_70px_-15px_rgba(0,0,0,0.78),0_0_45px_rgba(150,113,184,0.16)]">
          {/* Subtle top specular glass rim */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[var(--glow-pale-lavender)]/45 to-transparent"
          />

          {/* Soft ambient corner glow inside the glass */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full opacity-25 blur-3xl"
            style={{
              background:
                "radial-gradient(circle, var(--glow-soft-violet), transparent 70%)",
            }}
          />

          {/* Header */}
          <div className="relative flex flex-col gap-3 text-center sm:text-left">
            <p className="text-xs font-semibold tracking-[0.24em] text-[color:var(--glow-pale-lavender)]">
              LET&apos;S CONNECT
            </p>
            <h2
              id="contact-heading"
              className="text-3xl sm:text-4xl font-semibold tracking-tight bg-[image:var(--gradient-text)] bg-clip-text text-transparent [text-wrap:balance]"
            >
              Get In Touch
            </h2>
            <p className="max-w-xl text-[15px] sm:text-base leading-relaxed text-[color:var(--text-soft-silver)]">
              Have a project in mind or just want to say hello? I&apos;d love to
              hear from you.
            </p>
            <p className="text-sm text-[color:var(--text-muted-silver)]">
              Open to opportunities and collaborations.
            </p>
          </div>

          {/* Contact Form or Sent Confirmation */}
          {status === "sent" ? (
            <div className="relative mt-8 rounded-[18px] border border-[color:var(--border-glass)]/50 bg-[rgba(8,2,15,0.48)] p-6 sm:p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--glow-soft-violet)]/40 bg-[var(--purple-deep-violet)]/60 text-[color:var(--glow-pale-lavender)]">
                <FiCheckCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-medium text-[color:var(--text-silver-white)]">
                Message sent, {submittedName}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[color:var(--text-soft-silver)]">
                Your message has been sent to{" "}
                <span className="text-[color:var(--text-pure-white)]">
                  isra.dev
                </span>
                . I&apos;ll get back to you soon.
              </p>
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/70 bg-transparent px-5 py-2.5 text-sm font-medium text-[color:var(--text-soft-silver)] transition-colors duration-200 hover:border-[color:var(--glow-soft-violet)] hover:text-[color:var(--text-pure-white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)] whitespace-nowrap shrink-0"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="relative mt-8 flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-name"
                    className="text-sm font-medium text-[color:var(--text-silver-white)]"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="min-h-[46px] w-full rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/65 bg-[rgba(8,2,15,0.42)] px-4 py-3 text-[15px] text-[color:var(--text-silver-white)] placeholder:text-[color:var(--text-muted-silver)]/70 transition-all duration-200 hover:border-[color:var(--glow-smoky-lavender)] focus:border-[color:var(--glow-soft-violet)] focus:bg-[rgba(14,5,26,0.68)] focus:outline-none focus:ring-2 focus:ring-[color:var(--glow-soft-violet)]/25"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="contact-email"
                    className="text-sm font-medium text-[color:var(--text-silver-white)]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={200}
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="min-h-[46px] w-full rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/65 bg-[rgba(8,2,15,0.42)] px-4 py-3 text-[15px] text-[color:var(--text-silver-white)] placeholder:text-[color:var(--text-muted-silver)]/70 transition-all duration-200 hover:border-[color:var(--glow-smoky-lavender)] focus:border-[color:var(--glow-soft-violet)] focus:bg-[rgba(14,5,26,0.68)] focus:outline-none focus:ring-2 focus:ring-[color:var(--glow-soft-violet)]/25"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="contact-subject"
                  className="text-sm font-medium text-[color:var(--text-silver-white)]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={200}
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Enter your subject"
                  className="min-h-[46px] w-full rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/65 bg-[rgba(8,2,15,0.42)] px-4 py-3 text-[15px] text-[color:var(--text-silver-white)] placeholder:text-[color:var(--text-muted-silver)]/70 transition-all duration-200 hover:border-[color:var(--glow-smoky-lavender)] focus:border-[color:var(--glow-soft-violet)] focus:bg-[rgba(14,5,26,0.68)] focus:outline-none focus:ring-2 focus:ring-[color:var(--glow-soft-violet)]/25"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="contact-message"
                  className="text-sm font-medium text-[color:var(--text-silver-white)]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  maxLength={5000}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  className="w-full resize-y min-h-[140px] rounded-[var(--radius-button)] border border-[color:var(--border-subtle-silver)]/65 bg-[rgba(8,2,15,0.42)] px-4 py-3 text-[15px] leading-relaxed text-[color:var(--text-silver-white)] placeholder:text-[color:var(--text-muted-silver)]/70 transition-all duration-200 hover:border-[color:var(--glow-smoky-lavender)] focus:border-[color:var(--glow-soft-violet)] focus:bg-[rgba(14,5,26,0.68)] focus:outline-none focus:ring-2 focus:ring-[color:var(--glow-soft-violet)]/25"
                />
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
              >
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex="-1"
                  autoComplete="off"
                  value={formData.website}
                  onChange={handleChange}
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-[var(--radius-button)] border border-rose-400/40 bg-rose-950/35 px-4 py-3 text-sm text-rose-200"
                >
                  <div className="flex items-center gap-2">
                    <FiAlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                  <a
                    href={mailtoHref}
                    className="underline underline-offset-4 text-[color:var(--text-pure-white)] whitespace-nowrap shrink-0"
                  >
                    Open Email App
                  </a>
                </div>
              )}

              <button
                type="submit"
                disabled={isSending}
                className="mt-1 inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 rounded-[var(--radius-button)] bg-[image:var(--gradient-primary)] px-6 py-3.5 text-base font-medium text-[color:var(--text-pure-white)] shadow-[0_10px_30px_-8px_rgba(150,113,184,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-6px_rgba(150,113,184,0.6)] active:translate-y-0 disabled:opacity-65 disabled:cursor-not-allowed disabled:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-pale-lavender)] whitespace-nowrap shrink-0"
              >
                <FiSend className="h-4 w-4" aria-hidden="true" />
                {isSending ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}

          {/* Direct social & email links */}
          <div className="relative mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[color:var(--border-glass)]/30 pt-6">
            <span className="text-xs text-[color:var(--text-muted-silver)]">
              Direct channels
            </span>
            <div className="flex flex-wrap items-center justify-center gap-6">
              {contactLinks.map(({ label, href, icon: Icon, external }) => (
                <a
                  key={label}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="group inline-flex min-h-[40px] items-center gap-2 text-sm text-[color:var(--text-soft-silver)] transition-colors duration-200 hover:text-[color:var(--text-pure-white)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--glow-soft-violet)] whitespace-nowrap shrink-0"
                >
                  <Icon
                    className="h-4 w-4 text-[color:var(--glow-pale-lavender)] transition-transform duration-200 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                  <span className="underline decoration-[color:var(--border-glass)]/50 underline-offset-4 group-hover:decoration-[color:var(--glow-soft-violet)]">
                    {label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
