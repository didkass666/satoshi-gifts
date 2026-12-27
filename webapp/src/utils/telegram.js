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

// ===== ДОБАВЛЕНИЕ МИНИ-АППА В TELEGRAM =====
// "Add to Home Screen" — нативная кнопка TG добавляет бота/веб-апп на главный экран
export function addToHomeScreen() {
  try {
    if (tg?.isAddedToHomeScreen) {
      showPopup("Уже добавлено ✅", "Satoshi Gifts есть на твоём главном экране.");
      return true;
    }
    if (tg?.addToHomeScreen) {
      tg.addToHomeScreen(); // TG покажет системное окно подтверждения
      return true;
    }
    showPopup(
      "Как добавить",
      "Открой @твой_бот в Telegram → нажми ⋮ (меню) → «Добавить на главный экран»."
    );
    return false;
  } catch (e) {
    return false;
  }
}

tg?.onEvent?.("homeScreenAdded", () =>
  showPopup("Готово! 🎉", "Satoshi Gifts добавлен на главный экран.")
);

// Запрос контакта (для верификации/подарков через бота)
export function requestContact(onDone) {
  try {
    tg?.enableContactsVerification?.();
    const btn = tg?.Buttons?.row(
      tg?.Button?.text("Поделиться контактом", { id: "share_contact", type: "default" }),
      tg?.Button?.text("Отмена", { id: "cancel", type: "close", style: "secondary" })
    );
    tg?.open?.(btn, (res) => {
      if (res?.button_id === "share_contact") onDone?.(true);
    });
  } catch (e) {
    showPopup("Недоступно", "Запрос контакта работает только внутри Telegram.");
  }
}

// Отправить данные на бота (WebApp.sendData → бот получит их в сообщении web_app_data)
export function sendToBot(data) {
  try {
    if (tg?.sendData) {
      tg.sendData(JSON.stringify(data));
      return true;
    }
  } catch (e) {}
  return false;
}

export default tg;
