import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGame, caseOutcomes } from "../store/game";
import { getCase } from "../data/cases";
import Roulette from "../components/Roulette";
import RewardModal from "../components/RewardModal";
import "./Opening.css";

export default function Opening() {

    const navigate = useNavigate();

    const balance = useGame(s => s.balance);
    const rollDrop = useGame(s => s.rollDrop);
    const settleDrop = useGame(s => s.settleDrop);
    const setBalance = useGame(s => s.setBalance);
    const markDailyOpened = useGame(s => s.markDailyOpened);

    // какой кейс открыаем — из query (?case=id), по умолчанию первый
    const params = new URLSearchParams(window.location.search);

    let caseId = params.get("case");

    if (!caseId) {
        // поддержка старого формата /opening/:id
        const seg = window.location.pathname.split("/").filter(Boolean);
        if (seg[0] === "opening" && seg[1]) caseId = seg[1];
    }

    caseId = caseId || "daily";
    const caseData = getCase(caseId) || getCase("daily");

    const [phase, setPhase] = useState("idle"); // idle | spinning | done
    const [drop, setDrop] = useState(null);
    const spinKey = useRef(0);

    // Все возможные исходы кейса: карточки для ленты + шансы
    const outcomes = useMemo(() => caseOutcomes(caseData), [caseId]);

    const cards = outcomes.map(o => o.card);

    useEffect(() => {
        return () => setPhase("idle");
    }, [caseId]);

    function openCase() {

        if (phase === "spinning") return;

        if (caseData.price > balance) return;

        const d = rollDrop(caseData.id);

        if (!d) return;

        // Сразу списываем цену кейса — честная игра
        if (caseData.price > 0) {
            setBalance(balance - caseData.price);
        }

        // Для daily-кейса запускаем кулдаун 24ч
        if (caseData.id === "daily") {
            markDailyOpened();
        }

        spinKey.current += 1;
        setDrop(d);
        setPhase("spinning");
    }

    function onSpinFinish() {

        if (!drop) return;

        settleDrop(drop);
        setPhase("done");
    }

    const totalChance = outcomes.reduce((s, o) => s + o.chance, 0);

    return (

        <div className="opening">

            <button className="back" onClick={() => navigate("/")}>
                ← Назад
            </button>

            {/* ===== РУЛЕТКА СВЕРХУ ===== */}

            <Roulette
                key={spinKey.current}
                gifts={cards}
                winner={phase === "spinning" || phase === "done" ? drop.card : null}
                duration={6000}
                onFinish={onSpinFinish}
            />

            <button
                className={`open-btn ${phase === "spinning" ? "disabled" : ""}`}
                onClick={openCase}
                disabled={phase === "spinning" || caseData.price > balance}
            >
                {
                    phase === "spinning"
                        ? "Открываем..."
                        : caseData.price > balance
                            ? "Недостаточно ⭐"
                            : `OPEN CASE — ${caseData.price === 0 ? "FREE" : "⭐ " + caseData.price}`
                }
            </button>

            {/* ===== ОПИСАНИЕ КЕЙСА ===== */}

            <div className="case-info card">

                <div className="case-info-head">

                    <h1>{caseData.name}</h1>

                    <div className="case-price">
                        ⭐ {caseData.price === 0 ? "FREE" : caseData.price}
                    </div>

                </div>

                <p className="case-desc">

                    Внутри {outcomes.length} вариантов наград.
                    Сначала выпадает предмет — лента рулетки останавливается
                    именно на нём, затем награда начисляется.

                </p>

            </div>

            {/* ===== ЧТО ПАДАЕТ + ШАНСЫ ===== */}

            <h2 className="section-title">Что падает и шансы</h2>

            <div className="drops card">

                {outcomes.map(o => (

                    <div className="drop-row" key={o.card.id}>

                        <img src={o.card.image} alt={o.card.name} />

                        <div className="drop-meta">

                            <span className="drop-name">{o.card.name}</span>

                            <span className={`drop-rarity r-${o.card.rarity.toLowerCase()}`}>
                                {o.card.rarity}
                            </span>

                        </div>

                        <div className="drop-right">

                            <div className="drop-value">⭐ {o.card.sellPrice}</div>

                            <div className="chance-bar">
                                <div
                                    className="chance-fill"
                                    style={{ width: `${(o.chance / totalChance) * 100}%` }}
                                />
                            </div>

                            <div className="drop-chance">
                                {((o.chance / totalChance) * 100).toFixed(1)}%
                            </div>

                        </div>

                    </div>

                ))}

            </div>

            {/* ===== МОДАЛКА НАГРАДЫ ===== */}

            <RewardModal />

        </div>

    );

}
