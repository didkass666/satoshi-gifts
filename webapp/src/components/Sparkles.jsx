import { useMemo } from "react";
import "./Sparkles.css";

// Летающие искорки — чистый CSS, без requestAnimationFrame.
// count — сколько звёздочек сыпем, area — высота контейнера.
export default function Sparkles({ count = 18, className = "" }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 4,
        duration: 2.6 + Math.random() * 3.4,
        size: 3 + Math.random() * 5,
        opacity: 0.35 + Math.random() * 0.65,
        hue: Math.random() > 0.5 ? "#e9d5ff" : "#f0abfc",
        drift: (Math.random() - 0.5) * 60,
      })),
    [count]
  );

  return (
    <div className={`sparkles ${className}`} aria-hidden="true">
      {sparks.map((s) => (
        <span
          key={s.id}
          className="spark"
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background: s.hue,
            boxShadow: `0 0 ${s.size * 2.5}px ${s.hue}`,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
            opacity: s.opacity,
            "--drift": `${s.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
