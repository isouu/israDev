
import { useState } from "react";
import Logo from "../defaults/Logo";
import MenuButton from "../defaults/MenuButton";
import NavLink from "./NavLink";

const links = [
  { label: "Home", href: "#home" },
  { label: "Skills", href: "#skills" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-4 inset-x-4 z-50 mx-auto max-w-5xl">
      <nav className="px-5 py-3 rounded-[var(--radius-card)] bg-[var(--glass-purple)] backdrop-blur-[25px]">

        <div className="flex items-center justify-between">
          <Logo />

          {/* Desktop navigation */}
          <div className="hidden sm:flex items-center gap-8">
            {links.map((link) => (
              <NavLink key={link.href} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Mobile menu button */}
          <MenuButton
            className="flex sm:hidden"
            open={open}
            onClick={() => setOpen((prev) => !prev)}
          />
        </div>

        {/* Mobile navigation */}
        {open && (
          <div className="flex flex-col gap-4 pt-4 mt-3 border-t border-[color:var(--border-subtle-silver)] sm:hidden">
            {links.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        )}

      </nav>
    </header>
  );
}
