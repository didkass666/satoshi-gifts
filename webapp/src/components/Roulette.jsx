import { useEffect, useMemo, useRef, useState } from "react";
import "./Roulette.css";

const CARD_W = 150;
const GAP = 18; // должен совпадать с gap в .roulette-strip (CSS)
const STEP = CARD_W + GAP; // ширина шага карточки с учётом gap
const REPEAT = 8;

export default function Roulette({
  gifts = [],
  winner = null,
  duration = 6000,
  onFinish,
}) {
  const [offset, setOffset] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const started = useRef(false);
  const containerRef = useRef(null);
  const onFinishRef = useRef(onFinish);

  // всегда актуальный колбэк (не зависим от пересоздания эффектов)
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  const strip = useMemo(() => {
    const arr = [];

    for (let i = 0; i < REPEAT; i++) {
      arr.push(...gifts);
    }

    return arr;
  }, [gifts]);

  useEffect(() => {
    // новый спин: победитель появился — сбрасываем флаг
    if (winner && strip.length > 0) {
      started.current = false;
    }
  }, [winner?.id, strip]);

  useEffect(() => {
    if (!winner || strip.length === 0) return;
    if (started.current) return;

    started.current = true;

    const n = gifts.length;

    // Ищем индекс выигрыша в дальней части ленты,
    // чтобы стрелка остановилась ИМЕННО на нём.
    const firstSafeIndex = n * (REPEAT - 3);

    let winnerIndex = strip.findIndex(
      (item, index) => index >= firstSafeIndex && item.id === winner.id
    );

    if (winnerIndex === -1) {
      winnerIndex = strip.map((i) => i.id).lastIndexOf(winner.id);
    }

    const containerWidth =
      containerRef.current?.clientWidth || window.innerWidth;

    // Случайное смещение внутри карточки (не ближе 15% к краям),
    // чтобы стрелка честно указывала на выигрышную карточку.
    const jitter = (Math.random() * 0.7 + 0.15) * CARD_W - CARD_W / 2;

    // padding-left ленты берём из реальных стилей,
    // чтобы расчёт остановки совпадал с CSS (gap/padding)
    const stripEl = containerRef.current?.querySelector(".roulette-strip");
    const stripPadding = parseFloat(
      getComputedStyle(stripEl || document.body).paddingLeft
    ) || 0;

    const finalOffset =
      stripPadding +
      winnerIndex * STEP -
      containerWidth / 2 +
      CARD_W / 2 +
      jitter;

    setSpinning(true);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOffset(finalOffset);
      });
    });

    // onFinish срабатывает только после полной остановки ленты
    const timer = setTimeout(() => {
      setSpinning(false);
      onFinishRef.current?.();
    }, duration + 120);

    return () => clearTimeout(timer);
  }, [winner, strip]);

  return (
    <div className="roulette" ref={containerRef}>
      <div className={`roulette-pointer ${spinning ? "spin-glow" : ""}`} />

      <div className="roulette-fade roulette-fade-left" />
      <div className="roulette-fade roulette-fade-right" />

      <div
        className="roulette-strip"
        style={{
          transform: `translateX(-${offset}px)`,
          transition: spinning
            ? `transform ${duration}ms cubic-bezier(.12,.72,.12,1)`
            : "none",
        }}
      >
        {strip.map((gift, index) => (
          <div
            className={`roulette-card rarity-${gift.rarity.toLowerCase()}`}
            key={index}
          >
            <img src={gift.image} alt={gift.name} draggable={false} />

            <h4>{gift.name}</h4>

            <span>⭐ {gift.sellPrice}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
