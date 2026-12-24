import { useGame } from "../store/game";
import Header from "../components/Header";
import "./Inventory.css";

export default function Inventory() {

    const inventory = useGame(s => s.inventory);
    const sellGift = useGame(s => s.sellGift);

    return (

        <div className="inventory-page">

            <Header />

            <h2>Inventory</h2>

            {
                inventory.length === 0 && (

                    <div className="empty">

                        <h3>No NFTs yet</h3>

                        <p>Open your first case 🎁</p>

                    </div>

                )
            }

            <div className="inventory-grid">

                {

                    inventory.map(item => (

                        <div
                            key={item.id}
                            className={`gift-card ${item.rarity.toLowerCase()}`}
                        >

                            <img
                                src={item.image}
                                alt={item.name}
                            />

                            <h3>{item.name}</h3>

                            <span>{item.rarity}</span>

                            <div className="price">

                                ⭐ {item.sellPrice}

                            </div>

                            <button
                                onClick={() => sellGift(item.id)}
                            >

                                SELL

                            </button>

                        </div>

                    ))

                }

            </div>

        </div>

    );

}