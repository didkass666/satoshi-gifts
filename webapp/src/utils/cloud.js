// Привязка аккаунта + облачный баланс через Telegram CloudStorage (Mini Apps SDK)
// Баланс хранится в облаке TG под твоим id — на любом телефоне/переустановке он тот же.
import tg, { isTelegram } from "./telegram";

const cloud = tg?.CloudStorage || null;

// ключи (макс 128 символов каждый)
const K = {
  balance: "sg_balance",
  xp: "sg_xp",
  inventory: "sg_inventory", // может быть >4096 -> режем на чанки
  invCount: "sg_inv_chunks",
  opened: "sg_opened",
  starsEarned: "sg_stars",
  lastDaily: "sg_last_daily",
  owner: "sg_owner", // telegram id владельца сейва
};

export const myTgId = isTelegram ? String(tg.initDataUnsafe?.user?.id ?? "") : "";

// ---- низкоуровневые обёртки с промисами ----
const get = (key) =>
  new Promise((res) => (cloud ? cloud.getItem(key, res) : res(null)));

const setKey = (key, value) =>
  new Promise((res) => (cloud ? cloud.setItem(key, String(value), res) : res(false)));

// запись нескольких ключей одной операцией
const setMulti = (obj) =>
  new Promise((res) =>
    cloud ? cloud.setItems(Object.entries(obj).map(([k, v]) => [k, String(v)]), res) : res(false)
  );

const removeKeys = (keys) =>
  new Promise((res) => (cloud ? cloud.removeItems(keys, res) : res(false)));

// ---- чанкование больших значений (лимит 4096 символов на ключ) ----
async function saveBig(key, json) {
  const chunks = [];
  for (let i = 0; i < json.length; i += 3800) chunks.push(json.slice(i, i + 3800));
  await setMulti({ [`${key}_n`]: chunks.length, ...Object.fromEntries(chunks.map((c, i) => [`${key}_${i}`, c])) });
}

async function loadBig(key) {
  const n = parseInt((await get(`${key}_n`)) || "0", 10);
  if (!n) return null;
  let out = "";
  for (let i = 0; i < n; i++) out += (await get(`${key}_${i}`)) || "";
  try { return JSON.parse(out); } catch { return null; }
}

// ===== ЗАГРУЗКА: вызывается при старте приложения =====
// Возвращает partial для стора или null (первый запуск / вне TG).
export async function cloudLoad() {
  if (!cloud) return null;
  try {
    const [balance, xp, opened, stars, lastDaily, owner, inventory] = await Promise.all([
      get(K.balance), get(K.xp), get(K.opened), get(K.starsEarned), get(K.lastDaily),
      get(K.owner), loadBig("sg_inv_data"),
    ]);
    if (balance === null && !inventory) return null; // в облаке пусто — первый запуск
    // если сейв принадлежит другому аккаунту — не подтягиваем (защита)
    if (owner && myTgId && owner !== myTgId) return { foreignOwner: true };
    return {
      balance: parseInt(balance, 10) || 0,
      xp: parseInt(xp, 10) || 0,
      opened: parseInt(opened, 10) || 0,
      starsEarned: parseInt(stars, 10) || 0,
      lastDaily: parseInt(lastDaily, 10) || 0,
      inventory: Array.isArray(inventory) ? inventory : [],
      inventoryValue: Array.isArray(inventory) ? inventory.reduce((s, g) => s + (g.sellPrice || 0), 0) : 0,
    };
  } catch {
    return null;
  }
}

// ===== СОХРАНЕНИЕ: debounce, чтобы не долбить cloud на каждое действие =====
let saveTimer = null;
export function cloudSave(state) {
  if (!cloud) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await setMulti({
        [K.balance]: state.balance,
        [K.xp]: state.xp,
        [K.opened]: state.opened,
        [K.starsEarned]: state.starsEarned,
        [K.lastDaily]: state.lastDaily,
        [K.owner]: myTgId || "web",
      });
      await saveBig("sg_inv_data", JSON.stringify(state.inventory));
    } catch (e) {}
  }, 700);
}

// мгновенная синхронизация при закрытии приложения
export async function cloudFlush(state) {
  if (!cloud) return;
  clearTimeout(saveTimer);
  try {
    await setMulti({
      [K.balance]: state.balance,
      [K.xp]: state.xp,
      [K.opened]: state.opened,
      [K.starsEarned]: state.starsEarned,
      [K.lastDaily]: state.lastDaily,
      [K.owner]: myTgId || "web",
    });
    await saveBig("sg_inv_data", JSON.stringify(state.inventory));
  } catch (e) {}
}

// сброс облачного сейва (для кнопки «Сбросить прогресс»)
export async function cloudReset() {
  if (!cloud) return;
  const keys = Object.values(K);
  for (let i = 0; i < 30; i++) keys.push(`sg_inv_data_${i}`);
  keys.push("sg_inv_data_n");
  await removeKeys(keys);
}
