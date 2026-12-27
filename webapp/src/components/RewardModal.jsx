import { useMemo } from "react";
import { useGame } from "../store/game";
import Sparkles from "./Sparkles";
import "./RewardModal.css";

const RARITY_COLORS = {
  common: ["#8b7aa8", "#6d5b8e"],
  rare: ["#8b5cf6", "#6d28d9"],
  epic: ["#c084fc", "#9333ea"],
  legendary: ["#f0abfc", "#d946ef"],
  stars: ["#fde047", "#f59e0b"],
};

// Взрыв конфетти — один раз при открытии модалки
function Confetti({ palette }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 260,
        y: -(60 + Math.random() * 220),
        rot: Math.random() * 720 - 360,
        delay: Math.random() * 0.35,
        size: 5 + Math.random() * 7,
        color: palette[i % palette.length],
        round: Math.random() > 0.5,
      })),
    [palette]
  );

  return (
    <div className="confetti-burst" aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            background: p.color,
            borderRadius: p.round ? "50%" : "2px",
            "--cx": `${p.x}px`,
            "--cy": `${p.y}px`,
            "--rot": `${p.rot}deg`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function RewardModal() {
  const reward = useGame((s) => s.reward);
  const sellReward = useGame((s) => s.sellReward);
  const keepReward = useGame((s) => s.keepReward);
  const clearReward = useGame((s) => s.clearReward);

  if (!reward) return null;

  const isStars = reward.type === "stars";
  const gift = isStars ? null : reward.gift;
  const rarityKey = isStars ? "stars" : (gift.rarity || "common").toLowerCase();
  const [c1, c2] = RARITY_COLORS[rarityKey] || RARITY_COLORS.common;

  return (
    <div
      className="reward-overlay"
      style={{ "--rc1": c1, "--rc2": c2 }}
      onClick={(e) => {
        // клик по фону = закрыть (для подарка — keep, он уже в инвентаре)
        if (e.target === e.currentTarget) {
          isStars ? clearReward() : keepReward();
        }
      }}
    >
      <div className={`reward-modal r-${rarityKey}`}>
        <div className="reward-glow" />
        <div className="reward-rays" />
        <Sparkles count={16} />
        <Confetti palette={[c1, c2, "#ffffff", "#facc15"]} />

        {isStars ? (
          <>
            <div className="reward-icon stars-icon">⭐</div>
            <p className="reward-label">You won</p>
            <h2>+{reward.amount} Stars</h2>
            <button className="btn-continue" onClick={clearReward}>
              Continue
            </button>
          </>
        ) : (
          <>
            <div className="reward-img-wrap">
              <img src={gift.image} alt={gift.name} />
            </div>
            <p className="reward-label">
              {reward.upgraded ? "Upgrade success" : "You won"}
            </p>
            <h2>{gift.name}</h2>
            <span className={`reward-rarity r-${rarityKey}`}>{gift.rarity}</span>
            <h3>⭐ {gift.sellPrice}</h3>

            <div className="reward-actions">
              <button className="btn-sell" onClick={sellReward}>
                Sell ⭐ {gift.sellPrice}
              </button>
              <button className="btn-keep" onClick={keepReward}>
                Keep in Inventory
              </button>
            </div>
            <p className="reward-hint">
              Подарок уже в инвентаре — «Keep» оставит его там
            </p>
          </>
        )}
      </div>
    </div>
  );
}
