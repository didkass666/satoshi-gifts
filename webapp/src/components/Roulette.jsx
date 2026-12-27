import { useEffect, useMemo, useRef, useState } from "react";
import Sparkles from "./Sparkles";
import "./Roulette.css";

const CARD_W = 150;
const GAP = 18; // должен совпадать с gap в .roulette-strip (CSS)
const STEP = CARD_W + GAP; // ширина шага карточки с учётом gap
const REPEAT = 10;

export default function Roulette({
  gifts = [],
  winner = null, // карточка-победитель ИЛИ { card, runId }
  duration = 6000,
  onFinish,
}) {
  const [offset, setOffset] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const startedRun = useRef(null);
  const containerRef = useRef(null);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const winnerCard = winner && winner.card ? winner.card : winner;
  const runId = winner && winner.runId != null ? winner.runId : winnerCard?.id;

  const strip = useMemo(() => {
    const arr = [];
    for (let i = 0; i < REPEAT; i++) arr.push(...gifts);
    return arr;
  }, [gifts]);

  // «Тиканье» ленты: щелчки-вспышки указателя при проходе карточек
  useEffect(() => {
    if (!spinning) return;
    const el = containerRef.current;
    if (!el) return;

    let raf;
    let lastTs = 0;
    let lastPos = null;
    let speed = 0;

    const tick = (ts) => {
      const el2 = containerRef.current;
      if (!el2) return;
      const stripEl = el2.querySelector(".roulette-strip");
      if (stripEl) {
        const m = new DOMMatrix(getComputedStyle(stripEl).transform);
        const pos = Math.abs(m.m41 || m.e || 0);
        if (lastPos !== null && ts - lastTs > 30) {
          const inst = (pos - lastPos) / ((ts - lastTs) / 1000);
          speed = speed * 0.85 + inst * 0.15;
          const cardsPerSec = speed / STEP;
          const period = cardsPerSec > 0.5 ? 1000 / cardsPerSec : Infinity;
          if (period < 900 && pos % STEP < (lastPos % STEP)) {
            el2.classList.remove("tick");
            void el2.offsetWidth; // рестарт анимации
            el2.classList.add("tick");
          }
        }
        lastPos = pos;
        lastTs = ts;
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [spinning]);

  useEffect(() => {
    if (!winnerCard || strip.length === 0) return;
    if (startedRun.current === runId) return; // этот прогон уже крутим
    startedRun.current = runId;

    const n = gifts.length;
    const firstSafeIndex = n * (REPEAT - 4);

    // Ищем индекс выигрыша в дальней части ленты,
    // чтобы стрелка остановилась ИМЕННО на нём.
    let winnerIndex = strip.findIndex(
      (item, index) => index >= firstSafeIndex && item.id === winnerCard.id
    );

    if (winnerIndex === -1) {
      winnerIndex = strip
        .map((i) => i.id)
        .lastIndexOf(winnerCard.id);
    }

    if (winnerIndex <= 0) winnerIndex = Math.max(1, strip.length - n);

    const containerWidth =
      containerRef.current?.clientWidth || window.innerWidth;

    // Случайное смещение внутри карточки (не ближе 15% к краям),
    // чтобы стрелка честно указывала на выигрышную карточку.
    const jitter = (Math.random() * 0.7 + 0.15) * CARD_W - CARD_W / 2;

    // padding-left ленты берём из реальных стилей,
    // чтобы расчёт остановки совпадал с CSS (gap/padding)
    const stripEl = containerRef.current?.querySelector(".roulette-strip");
    const stripPadding =
      parseFloat(getComputedStyle(stripEl || document.body).paddingLeft) || 0;

    const finalOffset =
      stripPadding +
      winnerIndex * STEP -
      containerWidth / 2 +
      CARD_W / 2 +
      jitter;

    setSpinning(true);
    setOffset(0);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOffset(finalOffset);
      });
    });

    // onFinish срабатывает только после полной остановки ленты
    const timer = setTimeout(() => {
      setSpinning(false);
      finishRef.current?.();
    }, duration + 200);

    return () => clearTimeout(timer);
  }, [winnerCard, runId, strip, gifts, duration]);

  return (
    <div className={`roulette ${spinning ? "is-spinning" : ""}`} ref={containerRef}>
      {/* фоновая неоновая сетка */}
      <div className="roulette-grid" aria-hidden="true" />

      <Sparkles count={spinning ? 22 : 10} />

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
            className={`roulette-card rarity-${(gift.rarity || "common").toLowerCase()}`}
            key={index}
          >
            <div className="roulette-card-shine" />
            <img src={gift.image} alt={gift.name} draggable={false} />
            <h4>{gift.name}</h4>
            <span>⭐ {gift.sellPrice}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
