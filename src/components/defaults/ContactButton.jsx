import { BsArrowUpRight } from "react-icons/bs";

export default function ContactButton({ href = "mailto:lamoudi.isra@gmail.com" }) {
  return (
    <a
      href={href}
      className="ring-button flex items-start justify-between m-3 px-5 py-5 text-xl text-white bg-[var(--bg-dark-purple)] rounded-[var(--radius-button)]  hover:text-[color:var(--text-pure-white)] transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-[0_0_5px_var(--glow-soft-silver)]"
    >
      Contact Me
      <BsArrowUpRight className="w-5 h-5" />
    </a>
  );
}