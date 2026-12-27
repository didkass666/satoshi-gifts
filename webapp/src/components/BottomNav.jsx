import { NavLink } from "react-router-dom";
import { House, Gift, Zap, Package, User } from "lucide-react";

export default function BottomNav() {
  const items = [
    { to: "/", icon: House, label: "Home", end: true },
    { to: "/cases", icon: Gift, label: "Cases" },
    { to: "/upgrade", icon: Zap, label: "Upgrader" },
    { to: "/inventory", icon: Package, label: "Items" },
    { to: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <nav className="bottom-nav">
      {items.map(({ to, icon: Icon, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? "bn-item active" : "bn-item")}
        >
          <span className="bn-icon">
            <Icon size={20} strokeWidth={2.2} />
          </span>
          <span className="bn-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
