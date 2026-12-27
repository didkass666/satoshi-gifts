import { useEffect, useRef, useState } from "react";
import { ArrowRight, Zap, X } from "lucide-react";
import { gifts } from "../data/gifts";
import { useGame } from "../store/game";
import RewardModal from "../components/RewardModal";
import Sparkles from "../components/Sparkles";
import { haptic, showPopup } from "../utils/telegram";
import "./Upgrade.css";

const RARITY_ORDER = ["Common", "Rare", "Epic", "Legendary"];

// картинка брошенного файла -> dataURL (не попадает в облачный сейв из-за лимита размера)
function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img.src);
      img.onerror = () => reject(new Error("bad image"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Ошибка чтения файла"));
    reader.readAsDataURL(file);
  });
}

export default function Upgrade() {
  const inventory = useGame((s) => s.inventory);
  const upgradeChance = useGame((s) => s.upgradeChance);
  const upgradeEV = useGame((s) => s.upgradeEV);
  const startUpgrade = useGame((s) => s.startUpgrade);
  const resolveUpgrade = useGame((s) => s.resolveUpgrade);

  const [donorUid, setDonorUid] = useState(null);
  const [dropped, setDropped] = useState(null); // локальная ставка: {image,name,sellPrice,rarity}
  const [dragOver, setDragOver] = useState(false);
  const dropInputRef = useRef(null);
  const [targetId, setTargetId] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | spinning | done
  const [result, setResult] = useState(null);
  const [fillPct, setFillPct] = useState(0);
  const timerRef = useRef(null);

  const donor = dropped
    ? dropped
    : inventory.find((g) => (g.uid || g.id) === donorUid) || null;
  const target = gifts.find((g) => g.id === targetId) || null;

  const chance = donor && target ? upgradeChance(donor, target) : 0;
  const ev = donor && target ? upgradeEV(donor, target) : 0;

  const groupedTargets = RARITY_ORDER.map((r) => ({
    rarity: r,
    items: gifts.filter((g) => g.rarity.toLowerCase() === r.toLowerCase()),
  }));

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // ===== БРОСОК ВЕЩИ НА АРЕНУ (drag&drop файла или клик — выбор) =====
  async function acceptDrop(files) {
    const file = files?.[0];
    if (!file || !file.type?.startsWith("image/")) return;
    if (file.size > 4 * 1024 * 1024) return;
    try {
      const image = await loadImageFile(file);
      const price = Math.max(
        1,
        parseInt(
          window.prompt(`⭐ Стоимость вещи "${file.name}" в звёздах?`, "300"),
          10
        ) || 300
      );
      setDropped({
        id: `drop-${Date.now()}`,
        uid: `drop-${Date.now()}`,
        name: file.name.replace(/\.[^.]+$/, "") || "Твоя вещь",
        image,
        sellPrice: price,
        rarity: "Rare",
        localOnly: true, // НЕ добавляем в инвентарь — это только ставка
      });
      setDonorUid(null);
      haptic("medium");
    } catch (e) {}
  }

  function start() {
    if (!donor || !target || phase === "spinning") return;

    // брошенная картинка — просто ставка, списываем её ЦЕНОЙ из баланса
    if (donor.localOnly) {
      if (donor.sellPrice > useGame.getState().balance) {
        showPopup("Недостаточно ⭐", `Ставка стоит ${donor.sellPrice} ⭐, а у тебя ${useGame.getState().balance}.`);
        return;
      }
      useGame.getState().addBalance(-donor.sellPrice);
      const res = {
        donor,
        chance,
        won: Math.random() * 100 < chance,
        target,
        paidStars: donor.sellPrice,
      };
      useGame.setState((s) => ({
        upgradesTried: (s.upgradesTried || 0) + 1,
        upgradesWon: (s.upgradesWon || 0) + (res.won ? 1 : 0),
        xp: s.xp + 10,
      }));
      runAnim(res);
      return;
    }

    // обычный донор из инвентаря
    const res = startUpgrade(donor.uid || donor.id, target);
    if (!res) return;
    runAnim(res);
  }

  function runAnim(res) {
    haptic("medium");
    setResult(res);
    setPhase("spinning");
    requestAnimationFrame(() => setFillPct(res.chance));

    timerRef.current = setTimeout(() => {
      if (res.paidStars != null && res.won) {
        // выигрыш ставки картинкой: получаем цель в инвентарь
        resolveUpgrade(res);
      } else if (res.paidStars == null) {
        resolveUpgrade(res);
      }
      haptic(res.won ? "success" : "error");
      setPhase("done");
      setDonorUid(null);
      setDropped(null);
      setTargetId(null);
      setTimeout(() => {
        setPhase("idle");
        setFillPct(0);
        setResult(null);
      }, 600);
    }, 3200);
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

      {/* ===== АРЕНА (можно КИДАТЬ картинки-ставки: drag&drop / клик) ===== */}
      <div className="up-arena card">
        <div
          className={`up-slot ${donor ? "filled" : ""} ${dragOver ? "over" : ""}`}
          onClick={() => !donor && dropInputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            acceptDrop(e.dataTransfer.files);
          }}
        >
          {donor ? (
            <>
              {donor.image ? (
                <img src={donor.image} alt={donor.name} />
              ) : (
                <span className="up-slot-emoji">{donor.emoji || "🎁"}</span>
              )}
              <span className="up-slot-name">{donor.name}</span>
              <span className="up-slot-price">⭐ {donor.sellPrice}</span>
              <button
                className="up-slot-x"
                onClick={(e) => {
                  e.stopPropagation();
                  setDropped(null);
                  setDonorUid(null);
                }}
              >
                <X size={12} />
              </button>
            </>
          ) : (
            <span className="up-slot-empty">
              Кинь вещь сюда
              <br />
              (файл или выбери)
            </span>
          )}
          <input
            ref={dropInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              acceptDrop(e.target.files);
              e.target.value = "";
            }}
          />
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
            <span className="up-slot-empty">
              Цель
              <br />
              апгрейда
            </span>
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
        {donor && target && (
          <div className="up-ev">
            <span>
              Ожидаемый результат:{" "}
              <b className={ev >= 0 ? "good" : "bad"}>
                {ev >= 0 ? "+" : ""}
                {ev} ⭐
              </b>{" "}
              на этой ставке
            </span>
          </div>
        )}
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
                  onClick={() => {
                    haptic("selection");
                    setTargetId(g.id);
                  }}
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
        <div className="up-donors-head">
          <h3>Инвентарь — что поставить</h3>
        </div>
        {inventory.length === 0 ? (
          <p className="up-empty">
            Инвентарь пуст. Открой кейсы на вкладке Cases 🎁 или кинь картинку
            вещи прямо на арену сверху.
          </p>
        ) : (
          <div className="up-items">
            {inventory.map((g, i) => (
              <button
                key={g.uid || `${g.id}-${i}`}
                className={`up-item ${donorUid === (g.uid || g.id) ? "selected" : ""}`}
                disabled={phase !== "idle"}
                onClick={() => {
                  haptic("selection");
                  setDropped(null);
                  setDonorUid(g.uid || g.id);
                }}
              >
                {g.image ? (
                  <img src={g.image} alt={g.name} />
                ) : (
                  <span className="up-item-emoji">{g.emoji || "🎁"}</span>
                )}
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
            {result.donor.image ? (
              <img src={result.donor.image} alt="" className="ghost left" />
            ) : (
              <span className="ghost left up-slot-emoji big">
                {result.donor.emoji || "🎁"}
              </span>
            )}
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
