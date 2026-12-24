import { useEffect, useMemo, useRef, useState } from "react";
import "./Roulette.css";

const CARD_WIDTH = 170;
const REPEAT = 8;

export default function Roulette({
  gifts = [],
  winner = null,
  duration = 5000,
  onFinish,
}) {
  const [offset, setOffset] = useState(0);
  const started = useRef(false);

  const strip = useMemo(() => {
    const arr = [];

    for (let i = 0; i < REPEAT; i++) {
      arr.push(...gifts);
    }

    return arr;
  }, [gifts]);

  useEffect(() => {
    if (!winner) return;
    if (started.current) return;

    started.current = true;

    const firstSafeIndex = gifts.length * 5;

    const winnerIndex =
      strip.findIndex(
        (item, index) =>
          index >= firstSafeIndex &&
          item.id === winner.id
      );

    const finalOffset =
      winnerIndex * CARD_WIDTH -
      window.innerWidth / 2 +
      CARD_WIDTH / 2;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOffset(finalOffset);
      });
    });

    const timer = setTimeout(() => {
      onFinish?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [winner]);

  return (
    <div className="roulette">

      <div className="roulette-pointer" />

      <div
        className="roulette-strip"
        style={{
          transform: `translateX(-${offset}px)`,
          transition: `transform ${duration}ms cubic-bezier(.08,.82,.17,1)`
        }}
      >

        {strip.map((gift, index) => (

          <div
            className={`roulette-card rarity-${gift.rarity.toLowerCase()}`}
            key={index}
          >

            <img
              src={gift.image}
              alt={gift.name}
            />

            <h4>{gift.name}</h4>

            <span>
              ⭐ {gift.sellPrice}
            </span>

          </div>

        ))}

      </div>

    </div>
  );
}