import { useMemo, useState } from "react";
import { useGame } from "../store/game";
import Header from "../components/Header";
import "./Inventory.css";

const RARITY_FILTERS = ["All", "Common", "Rare", "Epic", "Legendary"];

export default function Inventory() {
    const inventory = useGame((s) => s.inventory);
    const sellGift = useGame((s) => s.sellGift);
    const [filter, setFilter] = useState("All");

    const shown = useMemo(() => {
        if (filter === "All") return inventory;
        return inventory.filter(
            (g) => (g.rarity || "").toLowerCase() === filter.toLowerCase()
        );
    }, [inventory, filter]);

    const totalValue = useMemo(
        () => inventory.reduce((s, g) => s + (g.sellPrice || 0), 0),
        [inventory]
    );

    return (
        <div className="inventory-page">
            <Header />

            <div className="inv-head">
                <h2 className="gradient-text">Inventory</h2>
                <div className="inv-total">
                    🎒 {inventory.length} · ⭐ {totalValue}
                </div>
            </div>

            <div className="inv-filters">
                {RARITY_FILTERS.map((r) => (
                    <button
                        key={r}
                        className={`inv-chip ${filter === r ? "active" : ""}`}
                        onClick={() => setFilter(r)}
                    >
                        {r}
                    </button>
                ))}
            </div>

            {shown.length === 0 && (
                <div className="empty">
                    <div className="empty-emoji">🎁</div>
                    <h3>
                        {inventory.length === 0
                            ? "Пока пусто"
                            : "Нет предметов этой редкости"}
                    </h3>
                    <p>Открой свой первый кейс — подарок появится здесь ✨</p>
                </div>
            )}

            <div className="inventory-grid">
                {shown.map((item, i) => (
                    <div
                        key={item.uid || `${item.id}-${i}`}
                        className={`gift-card ${item.rarity.toLowerCase()}`}
                    >
                        <div className="gift-card-glow" />
                        <img src={item.image} alt={item.name} />
                        <h3>{item.name}</h3>
                        <span>{item.rarity}</span>
                        <div className="price">⭐ {item.sellPrice}</div>
                        <button onClick={() => sellGift(item.uid || item.id)}>
                            SELL
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
