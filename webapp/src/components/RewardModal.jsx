import { useGame } from "../store/game";
import "./RewardModal.css";

export default function RewardModal(){

    const reward=useGame(s=>s.reward);

    const sellReward=useGame(s=>s.sellReward);

    const addRewardToInventory=
    useGame(s=>s.addRewardToInventory);

    const clearReward=
    useGame(s=>s.clearReward);

    if(!reward)
        return null;

    if(reward.type==="stars"){

        return(

            <div className="reward-overlay">

                <div className="reward-modal">

                    <h1>⭐</h1>

                    <h2>

                        +{reward.amount}

                    </h2>

                    <button

                    onClick={clearReward}

                    >

                        Continue

                    </button>

                </div>

            </div>

        )

    }

    const gift=reward.gift;

    return(

        <div className="reward-overlay">

            <div className="reward-modal">

                <img
                src={gift.image}
                />

                <h2>

                    {gift.name}

                </h2>

                <p>

                    {gift.rarity}

                </p>

                <h3>

                    ⭐ {gift.sellPrice}

                </h3>

                <button

                onClick={sellReward}

                >

                    Sell

                </button>

                <button

                onClick={addRewardToInventory}

                >

                    Inventory

                </button>

            </div>

        </div>

    )

}