import { useMemo } from 'react';

const COLORS = ['#fbbf24', '#f43f5e', '#38bdf8', '#a3e635', '#e879f9', '#ffffff'];
const PIECES = 120;

/** Lluvia de confeti a pantalla completa; se anima en index.css. */
export default function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: PIECES }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        backgroundColor: COLORS[i % COLORS.length],
        animationDelay: `${Math.random() * 4}s`,
        animationDuration: `${3 + Math.random() * 3}s`,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {pieces.map((style, i) => (
        <span key={i} className="confetti" style={style} />
      ))}
    </div>
  );
}
