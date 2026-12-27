// webapp/src/data/cases.js
// Шансы в каждом кейсе суммируются ровно в 100.
// type:"stars" — возврат баланса звёздами, type:"common|rare|epic|legendary" — подарок.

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
    desc: "Стартовый кейс. Около половины пула возвращается звёздами, остальное — подарки.",
    rewards: [
      { type: "stars", amount: 25, chance: 25 },
      { type: "stars", amount: 50, chance: 18 },
      { type: "stars", amount: 120, chance: 7 },
      { type: "common", chance: 27 },
      { type: "rare", chance: 18 },
      { type: "epic", chance: 4 },
      { type: "legendary", chance: 1 },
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
      { type: "stars", amount: 75, chance: 22 },
      { type: "stars", amount: 150, chance: 15 },
      { type: "stars", amount: 350, chance: 5 },
      { type: "common", chance: 13 },
      { type: "rare", chance: 30 },
      { type: "epic", chance: 12 },
      { type: "legendary", chance: 3 },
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
      { type: "stars", amount: 150, chance: 18 },
      { type: "stars", amount: 300, chance: 12 },
      { type: "stars", amount: 700, chance: 4 },
      { type: "rare", chance: 26 },
      { type: "epic", chance: 32 },
      { type: "legendary", chance: 8 },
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
      { type: "stars", amount: 300, chance: 16 },
      { type: "stars", amount: 600, chance: 10 },
      { type: "stars", amount: 1500, chance: 4 },
      { type: "rare", chance: 15 },
      { type: "epic", chance: 35 },
      { type: "legendary", chance: 20 },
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
      { type: "stars", amount: 500, chance: 14 },
      { type: "stars", amount: 1000, chance: 8 },
      { type: "stars", amount: 2500, chance: 3 },
      { type: "epic", chance: 35 },
      { type: "legendary", chance: 40 },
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
