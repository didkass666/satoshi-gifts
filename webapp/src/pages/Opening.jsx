import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGame, caseOutcomes } from "../store/game";
import { getCase } from "../data/cases";
import Roulette from "../components/Roulette";
import RewardModal from "../components/RewardModal";
import "./Opening.css";

export default function Opening() {
    const navigate = useNavigate();
    const [params] = useSearchParams();

    const balance = useGame((s) => s.balance);
    const pending = useGame((s) => s.pending);
    const rollDrop = useGame((s) => s.rollDrop);
    const beginOpen = useGame((s) => s.beginOpen);
    const settleDrop = useGame((s) => s.settleDrop);

    // какой кейс открыаем — из query (?case=id), по умолчанию первый
    const caseId = params.get("case") || "daily";
    const caseData = getCase(caseId) || getCase("daily");

    const [phase, setPhase] = useState(() => (pending ? "spinning" : "idle"));
    const [drop, setDrop] = useState(pending || null);

    // Все возможные исходы кейса: карточки для ленты + шансы
    const outcomes = useMemo(() => caseOutcomes(caseData), [caseId]);
    const cards = useMemo(() => outcomes.map((o) => o.card), [outcomes]);

    // при смене кейса сбрасываем локальный процесс (незавершённый drop
    // остаётся в сторе и будет досчитан)
    useEffect(() => {
        setPhase(useGame.getState().pending ? "spinning" : "idle");
        setDrop(useGame.getState().pending || null);
    }, [caseId]);

    function openCase() {
        if (phase === "spinning") return;
        if (!caseData || caseData.price > balance) return;

        // 1. Сначала честно определяем, что выпало
        const d = rollDrop(caseData.id);
        if (!d) return;

        // 2. АТОМАРНО списываем цену кейса (+кулдаун daily).
        //    Если списать не удалось — не запускаем рулетку вообще.
        const begun = beginOpen(d);
        if (!begun) return;

        setDrop(begun);
        setPhase("spinning");
    }

    function onSpinFinish() {
        const st = useGame.getState();
        const d = drop || st.pending;
        if (!d) {
            setPhase("idle");
            return;
        }
        // 3. Лента остановилась — ТОЛЬКО теперь выдаём награду.
        //    Идемпотентно: повторный вызов ничего не удвоит.
        st.settleDrop(d);
        setPhase("done");
    }

    const totalChance = outcomes.reduce((s, o) => s + o.chance, 0) || 1;
    const notEnough = caseData.price > balance && phase !== "spinning";

    return (
        <div className="opening">
            <div className="opening-top">
                <button className="back" onClick={() => navigate("/cases")}>
                    ← Назад
                </button>
                <div className="opening-balance">
                    ⭐ {balance}
                </div>
            </div>

            {/* ===== РУЛЕТКА СВЕРХУ ===== */}
            <Roulette
                gifts={cards}
                winner={drop ? { card: drop.card, runId: drop.runId } : null}
                duration={6000}
                onFinish={onSpinFinish}
            />

            <button
                className={`open-btn ${phase === "spinning" || notEnough ? "disabled" : ""}`}
                onClick={openCase}
                disabled={phase === "spinning" || notEnough}
            >
                {phase === "spinning"
                    ? "🎰 Открываем..."
                    : notEnough
                        ? "Недостаточно ⭐"
                        : `OPEN CASE — ${caseData.price === 0 ? "FREE" : "⭐ " + caseData.price}`}
            </button>

            {/* ===== ОПИСАНИЕ КЕЙСА ===== */}
            <div className="case-info card">
                <div className="case-info-head">
                    <h1>
                        <span className="case-emoji-big">{caseData.emoji}</span>{" "}
                        {caseData.name}
                    </h1>
                    <div className="case-price">
                        ⭐ {caseData.price === 0 ? "FREE" : caseData.price}
                    </div>
                </div>
                <p className="case-desc">{caseData.desc}</p>
                <p className="case-note">
                    Внутри {outcomes.length} вариантов наград. Сначала выпадает
                    предмет — лента останавливается именно на нём, затем награда
                    гарантированно начисляется.
                </p>
            </div>

            {/* ===== ЧТО ПАДАЕТ + ШАНСЫ ===== */}
            <h2 className="section-title">Что падает и шансы</h2>

            <div className="drops card">
                {outcomes.map((o) => (
                    <div className="drop-row" key={o.card.id}>
                        <img src={o.card.image} alt={o.card.name} />
                        <div className="drop-meta">
                            <span className="drop-name">{o.card.name}</span>
                            <span
                                className={`drop-rarity r-${o.card.rarity.toLowerCase()}`}
                            >
                                {o.card.rarity}
                            </span>
                        </div>
                        <div className="drop-right">
                            <div className="drop-value">⭐ {o.card.sellPrice}</div>
                            <div className="chance-bar">
                                <div
                                    className="chance-fill"
                                    style={{
                                        width: `${(o.chance / totalChance) * 100}%`,
                                    }}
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
