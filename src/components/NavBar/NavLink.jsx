export default function NavLink({ href, children }) {
  return (
    <a
      href={href}
      className="px-3 py-2 rounded-[var(--radius-button)] text-[length:var(--fs-nav)] text-[color:var(--text-pure-white)] hover:text-[color:var(--text-pure-white)] hover:bg-white/5 transition-colors"
    >
      {children}
    </a>
  );
}
