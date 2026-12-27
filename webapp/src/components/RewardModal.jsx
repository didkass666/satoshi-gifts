import { useMemo } from "react";
import { useGame } from "../store/game";
import "./RewardModal.css";

const SPARK_COUNT = 18;

function Sparks() {
  const sparks = useMemo(
    () =>
      Array.from({ length: SPARK_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 1 + Math.random() * 1.2,
        size: 4 + Math.random() * 6,
        color: ["#facc15", "#e9d5ff", "#c084fc", "#ffffff"][i % 4],
      })),
    []
  );

  return (
    <div className="reward-sparks" aria-hidden>
      {sparks.map((s) => (
        <span
          key={s.id}
          style={{
            left: `${s.left}%`,
            width: s.size,
            height: s.size,
            background: s.color,
            animationDelay: `${s.delay}s`,
            animationDuration: `${s.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function RewardModal() {

    const reward = useGame(s => s.reward);
    const sellReward = useGame(s => s.sellReward);
    const keepReward = useGame(s => s.keepReward);
    const clearReward = useGame(s => s.clearReward);

    if (!reward) return null;

    if (reward.type === "stars") {

        return (

            <div className="reward-overlay" onClick={clearReward}>

                <Sparks />

                <div className="reward-modal reward-stars" onClick={(e) => e.stopPropagation()}>

                    <div className="reward-glow" />

                    <p className="reward-label">You won</p>

                    <div className="stars-orb">⭐</div>

                    <h2 className="stars-amount">+{reward.amount}</h2>

                    <p className="stars-name">Stars</p>

                    <button className="btn-continue" onClick={clearReward}>
                        Continue
                    </button>

                </div>

            </div>

        );

    }

    const gift = reward.gift;
    const rarityClass = `r-${(gift.rarity || "").toLowerCase().replace(/\s+/g, "-")}`;

    return (

        <div className="reward-overlay" onClick={keepReward}>

            <Sparks />

            <div className={`reward-modal reward-gift ${rarityClass}`} onClick={(e) => e.stopPropagation()}>

                <div className="reward-glow" />

                <p className="reward-label">You won</p>

                <div className="reward-frame">
                    <img src={gift.image} alt={gift.name} />
                </div>

                <h2>{gift.name}</h2>

                <span className={`reward-rarity ${rarityClass}`}>
                    {gift.rarity}
                </span>

                <h3>⭐ {gift.sellPrice}</h3>

                <div className="reward-actions">

                    <button className="btn-sell" onClick={sellReward}>
                        Sell ⭐ {gift.sellPrice}
                    </button>

                    <button className="btn-keep" onClick={keepReward}>
                        Keep in Inventory
                    </button>

                </div>

                <p className="reward-hint">Подарок уже в инвентаре — «Keep» оставит его там</p>

            </div>

        </div>

    );

}
