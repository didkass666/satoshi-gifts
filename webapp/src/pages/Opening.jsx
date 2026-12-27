import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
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

    // какой кейс открыаем — из query (?case=id), по умолчанию первый
    const [searchParams] = useSearchParams();
    const caseId = searchParams.get("case") || "daily";
    const caseData = getCase(caseId) || getCase("daily");

    const [phase, setPhase] = useState("idle"); // idle | spinning | done
    const [drop, setDrop] = useState(null);
    const spinKey = useRef(0);
    const settledRef = useRef(false); // защита от двойного начисления (StrictMode / повторный onFinish)

    // Все возможные исходы кейса: карточки для ленты + шансы
    const outcomes = useMemo(() => caseOutcomes(caseData), [caseId]);

    const cards = useMemo(() => outcomes.map(o => o.card), [outcomes]);

    // Сброс состояния при смене кейса
    useEffect(() => {
        setPhase("idle");
        setDrop(null);
        settledRef.current = false;
    }, [caseId]);

    function openCase() {

        if (phase === "spinning") return;

        const d = rollDrop(caseData.id);
        if (!d) return;

        // Списываем цену кейса атомарно через store сразу после ролла дропа —
        // rollDrop уже проверил достаточность баланса на актуальном состоянии.
        if (caseData.price > 0) {
            useGame.getState().deductStars(caseData.price);
        }

        settledRef.current = false;
        spinKey.current += 1;
        setDrop(d);
        setPhase("spinning");
    }

    function onSpinFinish() {

        if (!drop) return;

        // Награда выдаётся ровно один раз на спин:
        // лента докрутилась -> предмет гарантированно в инвентаре / звёзды на балансе
        if (settledRef.current) return;
        settledRef.current = true;

        settleDrop(drop);
        setPhase("done");
    }

    const totalChance = outcomes.reduce((s, o) => s + o.chance, 0);

    return (

        <div className="opening">

            {/* ===== ВЕРХНЯЯ ПАНЕЛЬ ===== */}

            <div className="opening-topbar">

                <button className="back" onClick={() => navigate(-1)}>
                    ← Назад
                </button>

                <div className="opening-balance">
                    ⭐ {balance}
                </div>

            </div>

            {/* ===== ЗАГОЛОВОК КЕЙСА ===== */}

            <div className="opening-case-title">
                <h1>{caseData.name}</h1>
                <p>
                    {phase === "spinning"
                        ? "Крутим барабан..."
                        : phase === "done"
                            ? "Награда начислена ✔"
                            : `Цена: ${caseData.price === 0 ? "FREE" : "⭐ " + caseData.price}`}
                </p>
            </div>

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

            {phase !== "spinning" && caseData.price > balance && (
                <span className="open-btn-hint">
                    не хватает ⭐ {caseData.price - balance} — продайте подарок в инвентаре
                </span>
            )}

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
