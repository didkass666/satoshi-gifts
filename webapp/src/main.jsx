import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import { syncFromTelegram } from "./store/game";
import "./index.css";
import "./shared/styles/theme.css";

// загружаем прогресс из облака Telegram (баланс привязан к аккаунту)
syncFromTelegram();


createRoot(
document.getElementById("root")
).render(
<StrictMode>
<App/>
</StrictMode>
);
