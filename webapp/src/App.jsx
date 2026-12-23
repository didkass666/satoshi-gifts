import { Gift, Package, TrendingUp, User, Star } from "lucide-react";
import "./App.css";

export default function App() {
  return (
    <div className="app">
      <div className="background" />

      <header className="header">
        <h1>Satoshi Gifts</h1>
        <div className="balance">
          <Star size={18} />
          <span>1250</span>
        </div>
      </header>

      <div className="banner">
        <h2>🎁 Open Cases</h2>
        <p>Discover legendary Telegram Gifts</p>
      </div>

      <h3 className="section-title">Popular Cases</h3>

      <div className="cases">
        <div className="case">
          <div className="emoji">🎄</div>
          <div className="title">Christmas Case</div>
          <div className="price">⭐ 199</div>
        </div>

        <div className="case">
          <div className="emoji">💎</div>
          <div className="title">Legendary Case</div>
          <div className="price">⭐ 999</div>
        </div>

        <div className="case">
          <div className="emoji">🧸</div>
          <div className="title">Cute Case</div>
          <div className="price">⭐ 399</div>
        </div>
      </div>

      <nav className="navbar">
        <Gift />
        <Package />
        <TrendingUp />
        <User />
      </nav>
    </div>
  );
}