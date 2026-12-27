import { create } from "zustand";
import { persist } from "zustand/middleware";
import { gifts } from "../data/gifts";
import { getCase, randomReward } from "../data/cases";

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

  for (const r of caseData.rewards) {
    if (r.type === "stars") {
      out.push({ card: starsCard(r.amount), chance: r.chance });
    } else {
      // для редкостей показываем по одному representative-предмету в ленте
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

  // Детерминированный дроп: сначала считаем ЧТО выпало,
  // и именно это показывает рулетка.
  rollDrop(id) {

    const box = getCase(id);

    if (!box) return null;

    if (box.price > get().balance) return null;

    const reward = randomReward(box);

    if (!reward) return null;

    let winner;

    if (reward.type === "stars") {
      winner = { type: "stars", amount: reward.amount, card: starsCard(reward.amount) };
    } else {
      const gift = randomGiftByRarity(reward.type);
      if (!gift) return null;
      winner = { type: "gift", gift, card: gift };
    }

    return { caseId: id, price: box.price, ...winner };

  },

  // Списываем цену (уже сделано при запуске) и выдаём награду ПОСЛЕ остановки ленты
  settleDrop(drop) {

    if (!drop) return false;

    if (drop.type === "stars") {

      set((state) => ({

        balance: state.balance + drop.amount,

        starsEarned: state.starsEarned + drop.amount,

        opened: state.opened + 1,

        xp: state.xp + 20,

        level: Math.floor((state.xp + 20) / 500) + 1,

        reward: {
          type: "stars",
          amount: drop.amount
        }

      }));

      return true;

    }

    // Подарок сразу добавляем в инвентарь — награда гарантированно выдана
    set((state) => ({

      inventory: [...state.inventory, drop.gift],

      inventoryValue: state.inventoryValue + drop.gift.sellPrice,

      opened: state.opened + 1,

      xp: state.xp + 30,

      level: Math.floor((state.xp + 30) / 500) + 1,

      reward: {
        type: "gift",
        gift: drop.gift,
        settled: true
      }

    }));

    return true;

  },

  openCase(id) {

    const drop = get().rollDrop(id);

    if (!drop) return false;

    return get().settleDrop(drop);

  },

  // Оставить подарок в инвентаре (он уже там после settleDrop)
  keepReward() {

    set({ reward: null });

  },

  // Продать только что выпавший подарок: убираем из инвентаря, начисляем звёзды
  sellReward() {

    const reward = get().reward;

    if (!reward) return;

    if (reward.type !== "gift") return;

    const gift = reward.gift;

    set((state) => {

      const idx = state.inventory.findLastIndex(
        (x) => x.id === gift.id
      );

      const inv = [...state.inventory];

      if (idx !== -1) inv.splice(idx, 1);

      return {

        inventory: inv,

        inventoryValue: state.inventoryValue - gift.sellPrice,

        balance: state.balance + gift.sellPrice,

        starsEarned: state.starsEarned + gift.sellPrice,

        reward: null

      };

    });

  },

  sellGift(id) {

    const gift = get().inventory.find(
      (x) => x.id === id
    );

    if (!gift) return;

    set((state) => ({

      balance:
        state.balance + gift.sellPrice,

      inventory:
        state.inventory.filter(
          (x) => x.id !== id
        ),

      inventoryValue:
        state.inventoryValue - gift.sellPrice

    }));

  },

  clearReward() {

    set({
      reward: null
    });

  },

  setBalance(value) {

    set({ balance: Math.max(0, Math.floor(value)) });

  },

  addStars(amount) {

    set((state) => ({
      balance: state.balance + amount,
      starsEarned: state.starsEarned + amount,
    }));

  },

  // Атомарное списание цены кейса (защита от устаревшего замыкания в компоненте)
  deductStars(amount) {

    set((state) => ({
      balance: Math.max(0, state.balance - amount),
    }));

  },

  resetGame() {

    set({
      balance: 500,
      xp: 0,
      level: 1,
      inventory: [],
      opened: 0,
      starsEarned: 0,
      inventoryValue: 0,
      reward: null,
    });

  }

}),
{
  name: "satoshi-game-v2",
  // награда-модалка не должна «застревать» между сессиями
  partialize: (state) => ({
    balance: state.balance,
    xp: state.xp,
    level: state.level,
    inventory: state.inventory,
    opened: state.opened,
    starsEarned: state.starsEarned,
    inventoryValue: state.inventoryValue,
    lastDaily: state.lastDaily,
  }),
}
));
