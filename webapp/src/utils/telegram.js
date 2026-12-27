// Интеграция с Telegram Mini Apps SDK
const tg = typeof window !== "undefined" ? window.Telegram?.WebApp : null;

if (tg) {
  try {
    tg.ready();
    tg.expand(); // на весь экран
    // тёмная тема, чтобы шапка TG не выбивалась из дизайна
    tg.setHeaderColor?.("#09090B");
    tg.setBackgroundColor?.("#09090B");
    tg.enableClosingConfirmation?.();
  } catch (e) {
    /* вне Telegram — просто работаем как сайт */
  }
}

export const isTelegram = !!tg?.initDataUnsafe;

export const tgUser = tg?.initDataUnsafe?.user || null;

export const tgUserName = tgUser
  ? `@${tgUser.username || String(tgUser.first_name || "").toLowerCase()}`
  : "@satoshi_player";

export const tgPhotoUrl = tgUser?.photo_url || null;

// Тактильная отдача (вибрация) — как в норм казино
export function haptic(style = "light") {
  try {
    const H = tg?.HapticFeedback;
    if (!H) return;
    if (["light", "medium", "heavy", "rigid", "soft"].includes(style)) {
      H.impactOccurred(style);
    } else if (["success", "warning", "error"].includes(style)) {
      H.notificationOccurred(style);
    } else if (style === "selection") {
      H.selectionChanged();
    }
  } catch (e) {}
}

// Поделиться / инвайт-ссылка
export function shareInvite(text) {
  try {
    tg?.OpenTelegramLink?.(
      `https://t.me/share/url?url=${encodeURIComponent(
        location.origin
      )}&text=${encodeURIComponent(
        text || "Открывай кейсы и апгрейди подарки — Satoshi Gifts!"
      )}`
    );
  } catch (e) {}
}

export function showPopup(title, message) {
  try {
    if (tg?.showPopup) tg.showPopup({ title, message });
    else alert(`${title}\n${message}`);
  } catch (e) {}
}

export default tg;
