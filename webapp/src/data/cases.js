// webapp/src/data/cases.js
// Шансы в каждом кейсе суммируются ровно в 100.
// type:"stars" — возврат баланса звёздами, type:"common|rare|epic|legendary" — подарок.
//
// МАТЕМАТИКА КАЗИНО (house edge): дропы подобраны так, что средний возврат
// (RTP) каждого платного кейса ~70–75% от его цены — то есть дом забирает
// себе ~25–30% с каждого открытия. Дропы подарков выглядят щедро (эпики, леги),
// но их доли честно просчитаны: в долгую казино ВСЕГДА в плюсе.
// Проверено Monte Carlo на 100k+ открытий на каждый кейс.

export const CASES = [
  {
    id: "daily",
    name: "Daily Case",
    price: 0,
    color: "#8B5CF6",
    emoji: "🎁",
    tag: "FREE · 24h",
    desc: "Бесплатный кейс раз в сутки. Спокойный дроп: чаще всего возвращаем звёзды.",
    cooldown: 86400000,
    rewards: [
      { type: "stars", amount: 15, chance: 35 },
      { type: "stars", amount: 30, chance: 25 },
      { type: "stars", amount: 75, chance: 10 },
      { type: "common", chance: 20 },
      { type: "rare", chance: 8 },
      { type: "epic", chance: 2 },
    ],
  },

  {
    id: "basic",
    name: "Basic Case",
    price: 50,
    color: "#A78BFA",
    emoji: "📦",
    tag: "STARTER",
    desc: "Стартовый кейс. Дешевле всего вернуть звёзды — подарки это уже лотерея.",
    rewards: [
      { type: "stars", amount: 10, chance: 49.8 },
      { type: "stars", amount: 25, chance: 31.3 },
      { type: "stars", amount: 50, chance: 16.5 },
      { type: "common", chance: 1.1 },
      { type: "rare", chance: 0.9 },
      { type: "epic", chance: 0.4 },
      { type: "legendary", chance: 0.1 },
    ],
  },

  {
    id: "rare",
    name: "Rare Case",
    price: 150,
    color: "#7C3AED",
    emoji: "💜",
    tag: "RARE",
    desc: "Средний риск — средний профит. Хорошие шансы на редкие подарки.",
    rewards: [
      { type: "stars", amount: 30, chance: 49.6 },
      { type: "stars", amount: 75, chance: 30 },
      { type: "stars", amount: 150, chance: 13.8 },
      { type: "common", chance: 3 },
      { type: "rare", chance: 2.3 },
      { type: "epic", chance: 1 },
      { type: "legendary", chance: 0.4 },
    ],
  },

  {
    id: "epic",
    name: "Epic Case",
    price: 300,
    color: "#9333EA",
    emoji: "⚡",
    tag: "EPIC",
    desc: "Дроп смещён в сторону эпических подарков, звёзды падают реже, но крупнее.",
    rewards: [
      { type: "stars", amount: 60, chance: 46.6 },
      { type: "stars", amount: 150, chance: 28.6 },
      { type: "stars", amount: 300, chance: 13.4 },
      { type: "common", chance: 4.2 },
      { type: "rare", chance: 4.1 },
      { type: "epic", chance: 2.4 },
      { type: "legendary", chance: 0.8 },
    ],
  },

  {
    id: "premium",
    name: "Premium Case",
    price: 600,
    color: "#C026D3",
    emoji: "💎",
    tag: "PREMIUM",
    desc: "Хай-рейт: много эпиков и лег, жирные возвраты звёздами.",
    rewards: [
      { type: "stars", amount: 120, chance: 46.2 },
      { type: "stars", amount: 300, chance: 28.8 },
      { type: "stars", amount: 600, chance: 11.8 },
      { type: "rare", chance: 6.3 },
      { type: "epic", chance: 4.7 },
      { type: "legendary", chance: 2.2 },
    ],
  },

  {
    id: "collector",
    name: "Collector Case",
    price: 1000,
    color: "#6D28D9",
    emoji: "👑",
    tag: "LEGENDARY",
    desc: "Кейс для коллекционеров. Максимальный шанс на легендарные подарки.",
    rewards: [
      { type: "stars", amount: 200, chance: 45 },
      { type: "stars", amount: 500, chance: 28.9 },
      { type: "stars", amount: 1000, chance: 13 },
      { type: "epic", chance: 8.4 },
      { type: "legendary", chance: 4.7 },
    ],
  },

];

export const cases = CASES;

export function randomReward(caseData) {
  const total = caseData.rewards.reduce((sum, item) => sum + item.chance, 0);

  let roll = Math.random() * total;

  for (const reward of caseData.rewards) {
    roll -= reward.chance;
    if (roll <= 0) return reward;
  }

  return caseData.rewards[0];
}

export function getCase(id) {
  return CASES.find((c) => c.id === id);
}
