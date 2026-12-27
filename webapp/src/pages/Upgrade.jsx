import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Zap } from "lucide-react";
import { gifts } from "../data/gifts";
import { useGame } from "../store/game";
import RewardModal from "../components/RewardModal";
import Sparkles from "../components/Sparkles";
import "./Upgrade.css";

const RARITY_ORDER = ["Common", "Rare", "Epic", "Legendary"];

export default function Upgrade() {
  const inventory = useGame((s) => s.inventory);
  const upgradeChance = useGame((s) => s.upgradeChance);
  const startUpgrade = useGame((s) => s.startUpgrade);
  const resolveUpgrade = useGame((s) => s.resolveUpgrade);

  const [donorUid, setDonorUid] = useState(null);
  const [targetId, setTargetId] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | spinning | done
  const [result, setResult] = useState(null);
  const [fillPct, setFillPct] = useState(0);
  const timerRef = useRef(null);

  const donor = inventory.find((g) => (g.uid || g.id) === donorUid) || null;
  const target = gifts.find((g) => g.id === targetId) || null;

  // шанс считаем из РЕАЛЬНОГО донора и цели (не из стального result)
  const chance = donor && target ? upgradeChance(donor, target) : 0;

  const groupedTargets = useMemo(() => {
    return RARITY_ORDER.map((r) => ({
      rarity: r,
      items: gifts.filter((g) => g.rarity.toLowerCase() === r.toLowerCase()),
    }));
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function start() {
    if (!donor || !target || phase === "spinning") return;

    const res = startUpgrade(donor.uid || donor.id, target);
    if (!res) return;

    setResult(res);
    setPhase("spinning");

    // анимация заполнения шкалы шанса
    requestAnimationFrame(() => setFillPct(res.chance));

    const finishAt = setTimeout(() => {
      resolveUpgrade(res);
      setPhase("done");
      setDonorUid(null);
      setTimeout(() => {
        setPhase("idle");
        setFillPct(0);
        setResult(null);
      }, 600);
    }, 3200);

    timerRef.current = finishAt;
  }

  return (
    <div className="upgrade-page">
      <div className="up-hero">
        <h1 className="gradient-text">Upgrader</h1>
        <p className="up-sub">
          Поставь подарок из инвентаря и попробуй апгрейднуть его до более
          дорогого. Шанс зависит от разницы цен!
        </p>
      </div>

      {/* ===== АРЕНА ===== */}
      <div className="up-arena card">
        <div className={`up-slot ${donor ? "filled" : ""}`}>
          {donor ? (
            <>
              <img src={donor.image} alt={donor.name} />
              <span className="up-slot-name">{donor.name}</span>
              <span className="up-slot-price">⭐ {donor.sellPrice}</span>
            </>
          ) : (
            <span className="up-slot-empty">Твой<br />предмет</span>
          )}
        </div>

        <div className={`up-vs ${phase === "spinning" ? "pulse" : ""}`}>
          {phase === "spinning" ? <Zap size={26} /> : <ArrowRight size={26} />}
        </div>

        <div className={`up-slot target ${target ? "filled" : ""}`}>
          {target ? (
            <>
              <img src={target.image} alt={target.name} />
              <span className="up-slot-name">{target.name}</span>
              <span className="up-slot-price">⭐ {target.sellPrice}</span>
            </>
          ) : (
            <span className="up-slot-empty">Цель<br />апгрейда</span>
          )}
        </div>
      </div>

      {/* ===== ШАНС ===== */}
      <div className="up-chance card">
        <div className="up-chance-head">
          <span>Шанс успеха</span>
          <b className={chance >= 50 ? "good" : chance >= 25 ? "mid" : "bad"}>
            {chance}%
          </b>
        </div>
        <div className="up-bar">
          <div
            className="up-bar-fill"
            style={{
              width: `${phase !== "idle" && result ? fillPct : chance}%`,
              background:
                chance >= 50
                  ? "linear-gradient(90deg,#7c3aed,#a855f7,#d946ef)"
                  : chance >= 25
                    ? "linear-gradient(90deg,#6d28d9,#9333ea)"
                    : "linear-gradient(90deg,#4c1d95,#7c3aed)",
            }}
          />
        </div>
        <button
          className="up-start"
          disabled={!donor || !target || phase !== "idle"}
          onClick={start}
        >
          {phase === "spinning"
            ? "АПГРЕЙД..."
            : !donor
              ? "Выбери предмет из инвентаря"
              : !target
                ? "Выбери цель"
                : `🚀 УЛУЧШИТЬ ЗА ${chance}%`}
        </button>
      </div>

      {/* ===== ЦЕЛИ ПО РЕДКОСТИ ===== */}
      <div className="up-targets">
        {groupedTargets.map(({ rarity, items }) => (
          <div key={rarity} className="up-group">
            <h3 className={`up-group-title r-${rarity.toLowerCase()}`}>
              {rarity}
            </h3>
            <div className="up-items">
              {items.map((g) => (
                <button
                  key={g.id}
                  className={`up-item ${targetId === g.id ? "selected" : ""}`}
                  disabled={phase !== "idle"}
                  onClick={() => setTargetId(g.id)}
                >
                  <img src={g.image} alt={g.name} />
                  <span>{g.name}</span>
                  <b>⭐ {g.sellPrice}</b>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ===== ДОНОРЫ ИЗ ИНВЕНТАРЯ ===== */}
      <div className="up-donors card">
        <h3>Инвентарь — что поставить</h3>
        {inventory.length === 0 ? (
          <p className="up-empty">
            Инвентарь пуст. Сначала открой кейсы на вкладке Cases 🎁
          </p>
        ) : (
          <div className="up-items">
            {inventory.map((g, i) => (
              <button
                key={g.uid || `${g.id}-${i}`}
                className={`up-item ${donorUid === (g.uid || g.id) ? "selected" : ""}`}
                disabled={phase !== "idle"}
                onClick={() => setDonorUid(g.uid || g.id)}
              >
                <img src={g.image} alt={g.name} />
                <span>{g.name}</span>
                <b>⭐ {g.sellPrice}</b>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* оверлей результата */}
      {phase === "spinning" && result && (
        <div className="up-spin-overlay">
          <Sparkles count={26} />
          <div className="up-spin-orbit">
            <img src={result.donor.image} alt="" className="ghost left" />
            <Zap size={40} className="spark" />
            <img src={result.target.image} alt="" className="ghost right" />
          </div>
          <p>Крутим барабан удачи... {result.chance}%</p>
        </div>
      )}

      <RewardModal />
    </div>
  );
}
