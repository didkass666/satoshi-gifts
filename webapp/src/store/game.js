import { create } from "zustand";
import { persist } from "zustand/middleware";
import { gifts } from "../data/gifts";
import { getCase, randomReward } from "../data/cases";
import { cloudLoad, cloudSave, cloudFlush, cloudReset } from "../utils/cloud";

const XP_PER_LEVEL = 500;

export function levelFromXp(xp) {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

function randomGiftByRarity(rarity) {
  const pool = gifts.filter(
    (g) => g.rarity.toLowerCase() === rarity.toLowerCase()
  );

  if (pool.length === 0) return null;

  return pool[Math.floor(Math.random() * pool.length)];
}

// Псевдо-карточка "звёзды" для отображения в ленте рулетки.
// Выпадает честно: лента останавливается именно на ней.
export function starsCard(amount) {
  return {
    id: `stars-${amount}`,
    name: `${amount} Stars`,
    image: new URL("../assets/gifts/star.png", import.meta.url).href,
    rarity: "Stars",
    sellPrice: amount,
    isStars: true,
  };
}

// Все возможные исходы кейса (для ленты + описания шансов)
export function caseOutcomes(caseData) {
  const out = [];
  if (!caseData) return out;

  for (const r of caseData.rewards) {
    if (r.type === "stars") {
      out.push({ card: starsCard(r.amount), chance: r.chance });
    } else {
      // для редкостей показываем все предметы этого типа в ленте
      const pool = gifts.filter(
        (g) => g.rarity.toLowerCase() === r.type.toLowerCase()
      );
      pool.forEach((g) =>
        out.push({ card: g, chance: r.chance / (pool.length || 1) })
      );
    }
  }

  return out;
}

let runCounter = 0;

export const useGame = create(
  persist(
    (set, get) => ({
      balance: 500,
      xp: 0,
      level: 1,
      inventory: [],
      opened: 0,
      starsEarned: 0,
      inventoryValue: 0,
      lastDaily: 0,
      reward: null,
      pending: null,        // активный незавершённый прогон кейса
      settledCaseRun: 0,    // защита от двойного зачисления

      // ===== КЕЙСЫ =====

      // Проверка возможности открытия БЕЗ изменений состояния
      canOpen(id) {
        const box = getCase(id);
        if (!box) return false;
        if (box.price > get().balance) return false;
        if (box.id === "daily" && !get().dailyReady()) return false;
        return true;
      },

      // Детерминированный дроп: сначала считаем ЧТО выпало,
      // и именно это показывает рулетка.
      // ВАЖНО: этот метод ничего не меняет в сторе — только считает.
      rollDrop(id) {
        const state = get();
        const box = getCase(id);

        if (!box) return null;
        if (box.price > state.balance) return null;
        if (box.id === "daily" && !state.dailyReady()) return null;

        const reward = randomReward(box);
        if (!reward) return null;

        let winner;

        if (reward.type === "stars") {
          winner = {
            type: "stars",
            amount: reward.amount,
            card: starsCard(reward.amount),
          };
        } else {
          const gift = randomGiftByRarity(reward.type);
          if (!gift) return null;
          winner = { type: "gift", gift, card: gift };
        }

        // УНИКАЛЬНЫЙ runId: переживает перезагрузку страницы.
        // (обычный счётчик сбрасывался и settleDrop считал награду уже выданной)
        const runId = Date.now() * 1000 + ++runCounter;

        return {
          runId,
          caseId: id,
          price: box.price,
          ...winner,
        };
      },

      // АТОМАРНО: списываем цену кейса + запускаем кулдаун daily.
      // Возвращает drop, на котором должна остановиться рулетка.
      beginOpen(drop) {
        if (!drop) return null;

        const state = get();
        const box = getCase(drop.caseId);

        if (!box) return null;
        // «зависший» pending из прошлого сеанса (страницу закрыли во время
        // прокрутки) — разблокируем, новый прогон его перезапишет
        if (state.pending && !state.settledDrop(state.pending)) return null;
        if (box.price > state.balance) return null;
        if (box.id === "daily" && !state.dailyReady()) return null;

        set((s) => ({
          balance: s.balance - box.price,
          pending: drop,
          lastDaily: box.id === "daily" ? Date.now() : s.lastDaily,
        }));

        return drop;
      },

      // Выдаём награду ПОСЛЕ остановки ленты.
      // Идемпотентно: повторный вызов ничего не удвоит.
      settleDrop(drop) {
        const d = drop || get().pending;
        if (!d) return false;

        // уже зачислено — выходим без изменений
        if (get().settledCaseRun >= d.runId) return true;
        if (get().pending !== d) return false;

        if (d.type === "stars") {
          set((s) => ({
            balance: s.balance + d.amount,
            starsEarned: s.starsEarned + d.amount,
            opened: s.opened + 1,
            xp: s.xp + 20,
            level: levelFromXp(s.xp + 20),
            reward: { type: "stars", amount: d.amount },
            pending: null,
            settledCaseRun: d.runId,
          }));
          return true;
        }

        // Подарок сразу добавляем в инвентарь — награда гарантированно выдана
        set((s) => ({
          inventory: [
            ...s.inventory,
            {
              ...d.gift,
              uid: `${d.gift.id}-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
            },
          ],
          inventoryValue: s.inventoryValue + d.gift.sellPrice,
          opened: s.opened + 1,
          xp: s.xp + 30,
          level: levelFromXp(s.xp + 30),
          reward: { type: "gift", gift: d.gift, settled: true },
          pending: null,
          settledCaseRun: d.runId,
        }));
        return true;
      },

      // Одиночный «честный» прогон без анимации
      openCase(id) {
        const drop = get().rollDrop(id);
        if (!drop) return false;
        const begun = get().beginOpen(drop);
        if (!begun) return false;
        return get().settleDrop(begun);
      },

      // Отметить, что daily-кейс открыт (кулдаун 24ч)
      markDailyOpened() {
        set({ lastDaily: Date.now() });
      },

      dailyReady() {
        const box = getCase("daily");
        const cd = box?.cooldown || 86400000;
        return Date.now() - get().lastDaily >= cd;
      },

      // ===== UPGRADER =====
      // Формула «как в норм казино»: шанс = цена донора / цена цели,
      // НО с HOUSE EDGE ~12% — математическое ожидание всегда ниже ставки,
      // поэтому в долгую казино В ПОЛЮСЕ.
      upgradeChance(donor, target) {
        if (!donor || !target) return 0;
        const priceRatio = donor.sellPrice / Math.max(1, target.sellPrice);
        const raw = priceRatio * 100 * 0.88; // × house edge (казино в плюсе)
        return Math.max(3, Math.min(85, Math.round(raw)));
      },

      // Ожидаемый профит игрока при этой ставке (обычно отрицательный — так и задумано)
      upgradeEV(donor, target) {
        if (!donor || !target) return 0;
        const c = get().upgradeChance(donor, target) / 100;
        return Math.round(c * target.sellPrice - donor.sellPrice);
      },

      // Запуск апгрейда: списывает донора из инвентаря (по уникальному uid!),
      // возвращает { donor, chance, won, target }.
      startUpgrade(donorUid, targetGift) {
        const state = get();
        const donor = state.inventory.find(
          (x) => (x.uid || x.id) === donorUid
        );
        if (!donor || !targetGift) return null;

        const chance = state.upgradeChance(donor, targetGift);
        const won = Math.random() * 100 < chance;

        // Убираем донора из инвентаря сразу — ставка сделана
        set((s) => {
          const idx = s.inventory.findIndex(
            (x) => (x.uid || x.id) === donorUid
          );
          if (idx === -1) return s;
          const inv = [...s.inventory];
          inv.splice(idx, 1);
          return {
            inventory: inv,
            inventoryValue: s.inventoryValue - donor.sellPrice,
            upgradesTried: (s.upgradesTried || 0) + 1,
            upgradesWon: (s.upgradesWon || 0) + (won ? 1 : 0),
            xp: s.xp + 10,
            level: levelFromXp(s.xp + 10),
          };
        });

        return { donor, chance, won, target: targetGift };
      },

      // Применяем результат апгрейда после остановки анимации
      resolveUpgrade(result) {
        if (!result) return;
        if (result.won) {
          set((s) => ({
            inventory: [
              ...s.inventory,
              {
                ...result.target,
                uid: `${result.target.id}-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
              },
            ],
            inventoryValue: s.inventoryValue + result.target.sellPrice,
            reward: {
              type: "gift",
              gift: result.target,
              settled: true,
              upgraded: true,
            },
          }));
        } else {
          set({ reward: null });
        }
      },

      // Оставить подарок в инвентаре (он уже там после settleDrop)
      keepReward() {
        set({ reward: null });
      },

      // Продать только что выпавший подарок: убираем из инвентаря, начисляем звёзды
      sellReward() {
        const reward = get().reward;
        if (!reward || reward.type !== "gift") return;

        const gift = reward.gift;

        set((state) => {
          const idx = state.inventory.findLastIndex(
            (x) => x.id === gift.id
          );
          if (idx === -1) {
            return {
              balance: state.balance + gift.sellPrice,
              starsEarned: state.starsEarned + gift.sellPrice,
              reward: null,
            };
          }
          const inv = [...state.inventory];
          inv.splice(idx, 1);
          return {
            inventory: inv,
            inventoryValue: state.inventoryValue - gift.sellPrice,
            balance: state.balance + gift.sellPrice,
            starsEarned: state.starsEarned + gift.sellPrice,
            reward: null,
          };
        });
      },

      // Продать предмет из инвентаря по уникальному uid (или id как fallback)
      sellGift(uidOrId) {
        set((state) => {
          const idx = state.inventory.findIndex(
            (x) => (x.uid || x.id) === uidOrId
          );
          if (idx === -1) return state;

          const gift = state.inventory[idx];
          const inv = [...state.inventory];
          inv.splice(idx, 1);

          return {
            inventory: inv,
            inventoryValue: Math.max(0, state.inventoryValue - gift.sellPrice),
            balance: state.balance + gift.sellPrice,
            starsEarned: state.starsEarned + gift.sellPrice,
          };
        });
      },

      clearReward() {
        set({ reward: null });
      },

      addBalance(value) {
        set((s) => ({ balance: Math.max(0, s.balance + Math.floor(value)) }));
      },

      setBalance(value) {
        set({ balance: Math.max(0, Math.floor(value)) });
      },

      resetGame() {
        set({
          balance: 500,
          upgradesTried: 0,
          upgradesWon: 0,
          xp: 0,
          level: 1,
          inventory: [],
          opened: 0,
          starsEarned: 0,
          inventoryValue: 0,
          lastDaily: 0,
          reward: null,
          pending: null,
          settledCaseRun: 0,
        });
        cloudReset(); // чистим и облачный сейв Telegram
      },
    }),
    {
      name: "satoshi-gifts-save-v1",
      partialize: (s) => ({
        balance: s.balance,
        xp: s.xp,
        level: s.level,
        inventory: s.inventory,
        opened: s.opened,
        starsEarned: s.starsEarned,
        inventoryValue: s.inventoryValue,
        lastDaily: s.lastDaily,
        settledCaseRun: s.settledCaseRun || 0,
        upgradesTried: s.upgradesTried || 0,
        upgradesWon: s.upgradesWon || 0,
      }),
    }
  )
);

// ===== СИНХРОНИЗАЦИЯ С TELEGRAM CLOUD STORAGE (баланс привязан к аккаунту) =====

// 1) При старте тянем прогресс из облака TG (если есть) — перекрывает локальный сейв.
// ВАЖНО: применяем только если игрок ещё НЕ начал крутить рулетку,
// иначе асинхронная загрузка затирает pending/баланс и награда не выдаётся.
export async function syncFromTelegram() {
  const cloud = await cloudLoad();
  if (!cloud || cloud.foreignOwner) return;
  const cur = useGame.getState();
  if (cur.pending) return; // активный прогон кейса — не вмешиваемся
  // если локальный сейв свежее облачного (облако не записалось при закрытии) —
  // не откатываем прогресс, а допишем его в облако сами
  const local = useGame.getState();
  const cloudTime = Math.max(cloud.lastDaily || 0, 0);
  const localNewer =
    local.opened > cloud.opened ||
    local.xp > cloud.xp ||
    (local.lastDaily > 0 && local.lastDaily >= cloudTime && local.opened >= cloud.opened && local.xp >= cloud.xp && local.inventory.length >= (cloud.inventory?.length || 0));
  if (localNewer && (local.opened > 0 || local.xp > 0)) {
    cloudSave({
      balance: local.balance,
      xp: local.xp,
      opened: local.opened,
      starsEarned: local.starsEarned,
      lastDaily: local.lastDaily,
      inventory: local.inventory,
    });
    return;
  }
  useGame.setState({
    balance: cloud.balance,
    xp: cloud.xp,
    level: levelFromXp(cloud.xp),
    opened: cloud.opened,
    starsEarned: cloud.starsEarned,
    lastDaily: cloud.lastDaily,
    inventory: cloud.inventory,
    inventoryValue: cloud.inventoryValue,
  });
}

// 2) Любое изменение состояния → пишем в облако (debounce внутри cloudSave)
useGame.subscribe((s) =>
  cloudSave({
    balance: s.balance,
    xp: s.xp,
    opened: s.opened,
    starsEarned: s.starsEarned,
    lastDaily: s.lastDaily,
    inventory: s.inventory,
  })
);

// 3) При закрытии/сворачивании мини-аппа — мгновенный флеш, чтобы не потерять баланс
if (typeof window !== "undefined") {
  const flush = () => {
    const s = useGame.getState();
    cloudFlush({
      balance: s.balance,
      xp: s.xp,
      opened: s.opened,
      starsEarned: s.starsEarned,
      lastDaily: s.lastDaily,
      inventory: s.inventory,
    });
  };
  window.addEventListener("beforeunload", flush);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flush();
  });
}
