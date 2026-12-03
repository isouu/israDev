import { useEffect, useState } from "react";

export default function RoleTag({ children, speed = 50, pause = 2000 }) {
  const text = String(children);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const done = count >= text.length;
    const timer = setTimeout(
      () => setCount(done ? 0 : count + 1),
      done ? pause : speed
    );
    return () => clearTimeout(timer);
  }, [count, text, speed, pause]);

  return (
    <p
      aria-label={text}
      className="min-h-[3rem] max-w-[240px] pl-4 border-l-3   border-[color:var(--glow-soft-violet)] text-[length:var(--fs-small)] text-[color:var(--text-soft-silver)]"
    >
      <span aria-hidden="true">{text.slice(0, count)}</span>
      <span
        aria-hidden="true"
        className="inline-block w-[2px] h-4 ml-0.5 align-middle bg-[color:var(--glow-soft-violet)] animate-pulse"
      />
    </p>
  );
}