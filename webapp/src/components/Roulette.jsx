import { useEffect, useMemo, useRef, useState } from "react";
import "./Roulette.css";

const CARD_W = 150;
const GAP = 18; // должен совпадать с gap в .roulette-strip (CSS)
const STEP = CARD_W + GAP; // ширина шага карточки с учётом gap
const REPEAT = 12; // повторов списка подарков в ленте

export default function Roulette({
  gifts = [],
  winner = null,
  duration = 6000,
  onFinish,
}) {
  const [offset, setOffset] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [finished, setFinished] = useState(false);
  const started = useRef(false);
  const finishedRef = useRef(false);
  const containerRef = useRef(null);

  const strip = useMemo(() => {
    const arr = [];

    for (let i = 0; i < REPEAT; i++) {
      arr.push(...gifts);
    }

    return arr;
  }, [gifts]);

  useEffect(() => {
    if (!winner || strip.length === 0) return;
    if (started.current) return;

    started.current = true;
    finishedRef.current = false;
    setFinished(false);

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
      setFinished(true);
      if (!finishedRef.current) {
        finishedRef.current = true;
        onFinish?.();
      }
    }, duration + 120);

    return () => clearTimeout(timer);
  }, [winner, strip]);

  return (
    <div
      className={`roulette ${spinning ? "is-spinning" : ""} ${
        finished && !spinning ? "is-locked" : ""
      }`}
      ref={containerRef}
    >
      {/* фоновые эффекты */}
      <div className="roulette-bg-grid" aria-hidden />
      <div
        className={`roulette-pulse ${finished && !spinning ? "pulse-win" : ""}`}
        aria-hidden
      />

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
        {strip.map((gift, index) => {
          const isWinner =
            finished && !spinning && winner && gift.id === winner.id;
          return (
            <div
              className={`roulette-card rarity-${(gift.rarity || "")
                .toLowerCase()
                .replace(/\s+/g, "-")} ${isWinner ? "winner-card" : ""}`}
              key={index}
            >
              <div className="roulette-card-inner">
                <img src={gift.image} alt={gift.name} draggable={false} />
              </div>
              <h4>{gift.name}</h4>
              <span className="roulette-card-price">⭐ {gift.sellPrice}</span>
              {isWinner && <div className="winner-sparkles" aria-hidden />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
