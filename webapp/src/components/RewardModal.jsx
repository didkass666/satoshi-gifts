import { useGame } from "../store/game";
import "./RewardModal.css";

export default function RewardModal() {

    const reward = useGame(s => s.reward);
    const sellReward = useGame(s => s.sellReward);
    const keepReward = useGame(s => s.keepReward);
    const clearReward = useGame(s => s.clearReward);

    if (!reward) return null;

    if (reward.type === "stars") {

        return (

            <div className="reward-overlay">

                <div className="reward-modal">

                    <div className="reward-glow" />

                    <h1>⭐</h1>

                    <p className="reward-label">You won</p>

                    <h2>+{reward.amount} Stars</h2>

                    <button onClick={clearReward}>
                        Continue
                    </button>

                </div>

            </div>

        );

    }

    const gift = reward.gift;

    return (

        <div className="reward-overlay">

            <div className="reward-modal">

                <div className="reward-glow" />

                <img src={gift.image} alt={gift.name} />

                <p className="reward-label">You won</p>

                <h2>{gift.name}</h2>

                <span className={`reward-rarity r-${(gift.rarity || "").toLowerCase()}`}>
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
