import { useMemo } from "react";
import { useGame } from "../store/game";
import { isTelegram, tgUser, tgUserName } from "../utils/telegram";
import "./Profile.css";

const XP_PER_LEVEL = 500;

export default function Profile() {

    const balance = useGame(s => s.balance);
    const xp = useGame(s => s.xp);
    const level = useGame(s => s.level);
    const opened = useGame(s => s.opened);
    const inventory = useGame(s => s.inventory);
    const starsEarned = useGame(s => s.starsEarned);
    const inventoryValue = useGame(s => s.inventoryValue);

    const xpInLevel = xp % XP_PER_LEVEL;
    const xpPct = Math.min(100, (xpInLevel / XP_PER_LEVEL) * 100);

    const bestGift = useMemo(() => {
        if (inventory.length === 0) return null;
        return [...inventory].sort((a, b) => b.sellPrice - a.sellPrice)[0];
    }, [inventory]);

    const rarityCounts = useMemo(() => {
        const map = {};
        inventory.forEach(g => {
            const r = g.rarity || "Other";
            map[r] = (map[r] || 0) + 1;
        });
        return Object.entries(map).sort((a, b) => b[1] - a[1]);
    }, [inventory]);

    const totalWonEstimate = starsEarned + inventoryValue;

    return (

        <div className="profile">

            {/* ===== АВАТАР-КАРТОЧКА ===== */}

            <div className="profile-hero">

                <div className="hero-bg" />

                <div className="avatar-ring">

                    <div className="avatar-big">{isTelegram && tgUser ? "👤" : "₿"}</div>

                    <span className="lvl-badge">LVL {level}</span>

                </div>

                <h1 className="profile-name">{isTelegram && tgUser ? (tgUser.first_name || "Игрок") : "Satoshi Player"}</h1>

                <p className="profile-tag">{tgUserName} · Telegram {isTelegram ? "· ☁️ баланс в облаке" : ""}</p>

                <div className="xp-wrap">

                    <div className="xp-head">

                        <span>XP</span>

                        <span>{xpInLevel} / {XP_PER_LEVEL}</span>

                    </div>

                    <div className="xp-bar">
                        <div className="xp-fill" style={{ width: `${xpPct}%` }} />
                    </div>

                </div>

            </div>

            {/* ===== СТАТИСТИКА ===== */}

            <div className="stats-grid">

                <div className="stat-card">

                    <span className="stat-value">⭐ {balance}</span>

                    <span className="stat-label">Balance</span>

                </div>

                <div className="stat-card">

                    <span className="stat-value">{opened}</span>

                    <span className="stat-label">Cases opened</span>

                </div>

                <div className="stat-card">

                    <span className="stat-value">{inventory.length}</span>

                    <span className="stat-label">Gifts owned</span>

                </div>

                <div className="stat-card">

                    <span className="stat-value">⭐ {totalWonEstimate}</span>

                    <span className="stat-label">Total won</span>

                </div>

            </div>

            {/* ===== ЛУЧШИЙ ДРОП ===== */}

            <h2 className="profile-title">Best drop</h2>

            {bestGift ? (

                <div className="best-drop">

                    <img src={bestGift.image} alt={bestGift.name} />

                    <div className="best-meta">

                        <h3>{bestGift.name}</h3>

                        <span className="best-rarity">{bestGift.rarity}</span>

                    </div>

                    <div className="best-price">⭐ {bestGift.sellPrice}</div>

                </div>

            ) : (

                <div className="best-drop empty">

                    Пока пусто — открой первый кейс! 🎁

                </div>

            )}

            {/* ===== РЕДКОСТИ В ИНВЕНТАРЕ ===== */}

            <h2 className="profile-title">Inventory by rarity</h2>

            {rarityCounts.length > 0 ? (

                <div className="rarity-list">

                    {rarityCounts.map(([rarity, count]) => (

                        <div className="rarity-row" key={rarity}>

                            <span className="rarity-dot" />

                            <span className="rarity-name">{rarity}</span>

                            <div className="rarity-bar">

                                <div
                                    className="rarity-fill"
                                    style={{
                                        width: `${(count / inventory.length) * 100}%`
                                    }}
                                />

                            </div>

                            <span className="rarity-count">{count}</span>

                        </div>

                    ))}

                </div>

            ) : (

                <p className="profile-empty">Инвентарь пуст</p>

            )}

        </div>

    );

}
