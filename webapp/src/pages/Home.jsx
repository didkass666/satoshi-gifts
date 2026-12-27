import { useNavigate } from "react-router-dom";
import { useGame, caseOutcomes } from "../store/game";
import { CASES } from "../data/cases";
import { addToHomeScreen, haptic } from "../utils/telegram";
import "./Home.css";

export default function Home() {

    const navigate = useNavigate();

    const balance = useGame(s => s.balance);
    const inventory = useGame(s => s.inventory);
    const opened = useGame(s => s.opened);

    return (

        <div className="home">

            <div className="header">

                <h1>Satoshi Gifts</h1>

                <div className="balance">

                    ⭐ {balance}

                </div>

            </div>

            <div className="stats">

                <div>

                    <span>Opened</span>

                    <h2>{opened}</h2>

                </div>

                <div>

                    <span>NFT</span>

                    <h2>{inventory.length}</h2>

                </div>

            </div>

            <h2 className="title">

                Cases — что падает и шансы

            </h2>

            <div className="cases">

                {

                    CASES.map(c => {

                        const outcomes = caseOutcomes(c);
                        const total = outcomes.reduce((s, o) => s + o.chance, 0);

                        // топ-6 наград для превью
                        const preview = [...outcomes]
                            .sort((a, b) => b.chance - a.chance)
                            .slice(0, 6);

                        return (

                            <div className="case-block" key={c.id}>

                                <div className="case-block-head">

                                    <h3>{c.name}</h3>

                                    <div className="case-price-tag">
                                        ⭐ {c.price === 0 ? "FREE" : c.price}
                                    </div>

                                </div>

                                {/* дропы с шансами */}
                                <div className="drop-list">

                                    {preview.map(o => (

                                        <div className="drop-item" key={o.card.id}>

                                            <img src={o.card.image} alt={o.card.name} />

                                            <div className="drop-info">

                                                <span className="drop-name">{o.card.name}</span>

                                                <span className={`drop-rarity r-${o.card.rarity.toLowerCase()}`}>
                                                    {o.card.rarity}
                                                </span>

                                            </div>

                                            <div className="drop-percent">
                                                {((o.chance / total) * 100).toFixed(1)}%
                                            </div>

                                        </div>

                                    ))}

                                </div>

                                {outcomes.length > preview.length && (

                                    <p className="more-note">
                                        + ещё {outcomes.length - preview.length} вариантов наград
                                    </p>

                                )}

                                <button
                                    className="open-case-btn"
                                    onClick={() => navigate(`/opening?case=${c.id}`)}
                                >
                                    OPEN CASE
                                </button>

                            </div>

                        );

                    })

                }

            </div>

            <button
                className="open-case-btn"
                style={{ marginBottom: 18 }}
                onClick={() => { haptic("light"); addToHomeScreen(); }}
            >
                ➕ Добавить в Telegram
            </button>

        </div>

    );

}
