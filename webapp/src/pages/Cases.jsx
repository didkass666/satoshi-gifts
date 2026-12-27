import { useNavigate } from "react-router-dom";
import { CASES } from "../data/cases";
import { useGame, caseOutcomes } from "../store/game";
import "./Cases.css";

export default function Cases() {
  const navigate = useNavigate();
  const balance = useGame((s) => s.balance);
  const lastDaily = useGame((s) => s.lastDaily);

  const dailyReady = Date.now() - lastDaily >= 86400000;

  return (
    <div className="cases-page">
      <div className="cases-hero">
        <h1 className="gradient-text">Cases</h1>
        <p className="cases-sub">
          Открывай кейсы и получай подарки Telegram. Чем дороже кейс — тем жирнее дроп.
        </p>
        <div className="cases-balance">⭐ Баланс: {balance}</div>
      </div>

      <div className="cases-grid">
        {CASES.map((c) => {
          const outcomes = caseOutcomes(c);
          const preview = [...outcomes]
            .sort((a, b) => b.chance - a.chance)
            .slice(0, 4);

          const starsChance = c.rewards
            .filter((r) => r.type === "stars")
            .reduce((s, r) => s + r.chance, 0);

          const locked = c.price > balance;
          const isDailyCooldown = c.id === "daily" && !dailyReady;
          const disabled = locked || isDailyCooldown;

          return (
            <div
              key={c.id}
              className="case-tile"
              style={{ "--case-color": c.color }}
            >
              <div className="case-tile-glow" />

              <div className="case-tile-head">
                <div className="case-emoji">{c.emoji}</div>
                <span className="case-tag">{c.tag}</span>
              </div>

              <h2 className="case-name">{c.name}</h2>

              <p className="case-desc">{c.desc}</p>

              <div className="case-preview">
                {preview.map((o) => (
                  <img
                    key={o.card.id}
                    src={o.card.image}
                    alt={o.card.name}
                    title={`${o.card.name} · ${((o.chance / outcomes.reduce((s, x) => s + x.chance, 0)) * 100).toFixed(1)}%`}
                  />
                ))}
                <div className="case-preview-more">+{outcomes.length - preview.length}</div>
              </div>

              <div className="case-meta">
                <span>💰 Возврат звёздами: {starsChance}%</span>
                <span>🎒 Подарки: {100 - starsChance}%</span>
              </div>

              {/* своя кнопка для каждого кейса */}
              <button
                className={`case-open-btn ${disabled ? "locked" : ""}`}
                style={{
                  background: disabled
                    ? "rgba(255,255,255,.07)"
                    : `linear-gradient(135deg, ${c.color}, #6d28d9)`,
                  boxShadow: disabled ? "none" : `0 8px 26px ${c.color}55`,
                }}
                disabled={disabled}
                onClick={() => navigate(`/opening?case=${c.id}`)}
              >
                {isDailyCooldown
                  ? "⏳ Daily уже получен"
                  : locked
                    ? `Нужно ⭐ ${c.price}`
                    : c.price === 0
                      ? "OPEN · FREE"
                      : `OPEN · ⭐ ${c.price}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
