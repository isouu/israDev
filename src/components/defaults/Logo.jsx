import { FaCode } from "react-icons/fa";

export default function Logo() {
  return (
     <div className="flex items-center gap-2">
      <FaCode className="w-6 h-6 text-[color:var(--glow-soft-violet)]" />
      <p className="text-xl font-medium font-[family-name:var(--font-heading)] text-[color:var(--text-pure-white)]">
        ISRA<span className="text-[color:var(--glow-soft-violet)]">.DEV</span>
      </p>
    </div>
  );
}