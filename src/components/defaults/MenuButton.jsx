import { IoMenu } from "react-icons/io5";

export default function MenuButton({ className = "", open, onClick }) {
  return (
    <button
      type="button"
      aria-label={open ? "Close menu" : "Open menu"}
      onClick={onClick}
      className={`cursor-pointer transition-colors duration-300 ${className}`}
    >
      <IoMenu className="w-6 h-6 text-[var(--text-pure-white)] hover:text-[var(--text-hover)] transition-transform duration-300 hover:scale-110" />
    </button>
  );
}