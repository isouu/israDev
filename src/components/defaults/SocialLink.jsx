

export default function SocialLink({ icon: Icon, label, href }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-[length:var(--fs-small)] underline text-[color:var(--text-soft-silver)] hover:text-[color:var(--text-pure-white)] transition-colors"
    >
      <Icon className="w-5 h-5" />
      {label}
    </a>
  );
}