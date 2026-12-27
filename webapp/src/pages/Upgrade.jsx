import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Zap, Plus, X, Upload, TrendingDown } from "lucide-react";
import { gifts } from "../data/gifts";
import { useGame } from "../store/game";
import RewardModal from "../components/RewardModal";
import Sparkles from "../components/Sparkles";
import { haptic } from "../utils/telegram";
import "./Upgrade.css";

const RARITY_ORDER = ["Common", "Rare", "Epic", "Legendary"];

// загрузка картинки своего подарка (файл или ссылка) + ресайз в dataURL
function loadImageFile(fileOrUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const s = Math.min(size / img.width, size / img.height);
        const w = img.width * s;
        const h = img.height * s;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        // canvas tainted (чужая ссылка без CORS) — используем как есть
        resolve(fileOrUrl instanceof String ? null : img.src || null);
      }
    };
    img.onerror = () => reject(new Error("Не удалось загрузить картинку"));

    if (typeof fileOrUrl === "string") {
      img.src = fileOrUrl;
    } else {
      const reader = new FileReader();
      reader.onload = () => (img.src = reader.result);
      reader.onerror = () => reject(new Error("Ошибка чтения файла"));
      reader.readAsDataURL(fileOrUrl);
    }
  });
}

export default function Upgrade() {
  const inventory = useGame((s) => s.inventory);
  const upgradeChance = useGame((s) => s.upgradeChance);
  const upgradeEV = useGame((s) => s.upgradeEV);
  const startUpgrade = useGame((s) => s.startUpgrade);
  const resolveUpgrade = useGame((s) => s.resolveUpgrade);
  const addCustomGift = useGame((s) => s.addCustomGift);

  const [donorUid, setDonorUid] = useState(null); // uid инвентаря ИЛИ "drop:<dataURL>" для брошенной вещи
  const [dropped, setDropped] = useState(null); // { image, name } — кинутая прямо на арену вещь
  const [dragOver, setDragOver] = useState(false);
  const dropInputRef = useRef(null);
  const [targetId, setTargetId] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | spinning | done
  const [result, setResult] = useState(null);
  const [fillPct, setFillPct] = useState(0);
  const timerRef = useRef(null);

  // ===== СВОЙ ПОДАРОК =====
  const [showCustom, setShowCustom] = useState(false);
  const [cName, setCName] = useState("");
  const [cPrice, setCPrice] = useState("");
  const [cRarity, setCRarity] = useState("Rare");
  const [cImage, setCImage] = useState(null);
  const [cImgSource, setCImgSource] = useState(""); // url
  const [cBusy, setCBusy] = useState(false);
  const [cError, setCError] = useState("");
  const fileInputRef = useRef(null);

  // донор: либо из инвентаря, либо «брошенная» вещь (файл/картинка)
  const donor = dropped
    ? dropped
    : inventory.find((g) => (g.uid || g.id) === donorUid) || null;
  const target =
    gifts.find((g) => g.id === targetId) ||
    inventory.find((g) => (g.uid || g.id) === targetId) ||
    null;

  // шанс считаем из РЕАЛЬНОГО донора и цели (не из стального result)
  const chance = donor && target ? upgradeChance(donor, target) : 0;
  const ev = donor && target ? upgradeEV(donor, target) : 0;

  const groupedTargets = useMemo(() => {
    return RARITY_ORDER.map((r) => ({
      rarity: r,
      items: gifts.filter((g) => g.rarity.toLowerCase() === r.toLowerCase()),
    }));
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // ===== БРОСОК ВЕЩИ НА АРЕНУ (drag&drop / выбор файла) =====
  async function acceptDrop(files) {
    const file = files?.[0];
    if (!file || !file.type?.startsWith("image/")) return;
    if (file.size > 4 * 1024 * 1024) return;
    try {
      const image = await loadImageFile(file);
      const price = Math.max(
        1,
        parseInt(window.prompt(`⭐ Стоимость вещи "${file.name}" в звёздах?`, "300"), 10) || 300
      );
      const card = addCustomGift({ name: file.name.replace(/\.[^.]+$/, "") || "Твоя вещь", image, sellPrice: price, rarity: "Rare" });
      if (card) {
        setDropped(card);
        setDonorUid(null);
        haptic("medium");
      }
    } catch (e) {}
  }

  function start() {
    if (!donor || !target || phase === "spinning") return;
    if ((donor.uid || donor.id) === (target.uid || target.id)) return;

    const res = startUpgrade(donor.uid || donor.id, target);
    if (!res) return;

    haptic("medium");
    setResult(res);
    setPhase("spinning");

    // анимация заполнения шкалы шанса
    requestAnimationFrame(() => setFillPct(res.chance));

    const finishAt = setTimeout(() => {
      resolveUpgrade(res);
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

    timerRef.current = finishAt;
  }

  async function pickFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setCError("Картинка больше 4 МБ");
      return;
    }
    setCBusy(true);
    try {
      const url = await loadImageFile(file);
      setCImage(url);
      setCError("");
    } catch (err) {
      setCError(err.message);
    }
    setCBusy(false);
  }

  async function pickUrl() {
    if (!cImgSource.trim()) return;
    setCBusy(true);
    try {
      const url = await loadImageFile(cImgSource.trim());
      setCImage(url || cImgSource.trim());
      setCError("");
    } catch (err) {
      setCError("Не удалось загрузить картинку по ссылке");
    }
    setCBusy(false);
  }

  function saveCustom() {
    const price = parseInt(cPrice, 10);
    if (!cName.trim()) {
      setCError("Введи название подарка");
      return;
    }
    if (!price || price < 1) {
      setCError("Укажи стоимость в ⭐ (от 1)");
      return;
    }
    const card = addCustomGift({
      name: cName,
      image: cImage,
      sellPrice: price,
      rarity: cRarity,
    });
    if (card) {
      haptic("light");
      setShowCustom(false);
      setCName("");
      setCPrice("");
      setCImage(null);
      setCImgSource("");
      setCError("");
      setDonorUid(card.uid); // сразу ставим его донором
    }
  }

  return (
    <div className="upgrade-page">
      <div className="up-hero">
        <h1 className="gradient-text">Upgrader</h1>
        <p className="up-sub">
          Поставь подарок из инвентаря (или добавь свой) и попробуй апгрейднуть
          его до более дорогого. Шанс зависит от разницы цен!
        </p>
      </div>

      {/* ===== АРЕНА (можно КИДАТЬ вещи: drag&drop файла или клик — выбор) ===== */}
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
              {target.image ? (
                <img src={target.image} alt={target.name} />
              ) : (
                <span className="up-slot-emoji">{target.emoji || "🎯"}</span>
              )}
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
            <TrendingDown size={13} />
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
          <button
            className="up-add-btn"
            onClick={() => setShowCustom(true)}
            disabled={phase !== "idle"}
          >
            <Plus size={15} /> Свой подарок
          </button>
        </div>
        {inventory.length === 0 ? (
          <p className="up-empty">
            Инвентарь пуст. Открой кейсы на вкладке Cases 🎁 или добавь свой
            подарок кнопкой выше.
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

      {/* ===== МОДАЛКА СВОЕГО ПОДАРКА ===== */}
      {showCustom && (
        <div
          className="up-custom-overlay"
          onClick={(e) =>
            e.target === e.currentTarget && setShowCustom(false)
          }
        >
          <div className="up-custom-modal card">
            <div className="up-custom-head">
              <h3>🎁 Свой подарок в апгрейд</h3>
              <button className="up-custom-close" onClick={() => setShowCustom(false)}>
                <X size={18} />
              </button>
            </div>

            <label className="up-field">
              <span>Название</span>
              <input
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Например: Plush Pepe"
                maxLength={32}
              />
            </label>

            <label className="up-field">
              <span>Стоимость (⭐)</span>
              <input
                type="number"
                min="1"
                max="50000"
                value={cPrice}
                onChange={(e) => setCPrice(e.target.value)}
                placeholder="500"
              />
            </label>

            <div className="up-field">
              <span>Редкость</span>
              <div className="up-rarities">
                {["Common", "Rare", "Epic", "Legendary"].map((r) => (
                  <button
                    key={r}
                    className={`up-rarity r-${r.toLowerCase()} ${cRarity === r ? "sel" : ""}`}
                    onClick={() => setCRarity(r)}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="up-field">
              <span>Картинка (необязательно)</span>
              <div className="up-img-row">
                <div className="up-img-preview" onClick={() => fileInputRef.current?.click()}>
                  {cBusy ? (
                    <span className="up-img-loading">…</span>
                  ) : cImage ? (
                    <img src={cImage} alt="" />
                  ) : (
                    <>
                      <Upload size={20} />
                      <small>загрузить</small>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={pickFile}
                />
                <div className="up-img-url">
                  <input
                    value={cImgSource}
                    onChange={(e) => setCImgSource(e.target.value)}
                    placeholder="или вставь ссылку на картинку"
                  />
                  <button onClick={pickUrl} disabled={!cImgSource.trim() || cBusy}>
                    ОК
                  </button>
                </div>
              </div>
            </div>

            {cError && <p className="up-custom-error">{cError}</p>}

            <button className="up-start" onClick={saveCustom} disabled={cBusy}>
              ➕ Добавить в инвентарь
            </button>
            <p className="up-custom-note">
              Подарок появится в инвентаре и его можно будет ставить донором в
              апгрейд. Без картинки — используем эмодзи 🎁
            </p>
          </div>
        </div>
      )}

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
