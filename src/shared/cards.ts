export type PlanetId = "cindra" | "vitrix" | "mosshara" | "nocthra";
export type Keyword = "rush" | "drift" | "grow" | "shell";
export type CardType = "monster" | "trick" | "gear";
export type Rarity = "common" | "uncommon" | "rare";
/** What a card is dropped on. "table" needs no aim. */
export type Aim = "table" | "ally" | "enemy" | "enemyOnMoon" | "moon";

export interface Planet { id: PlanetId; name: string; color: number; keyword: Keyword; style: string; }

export interface Card {
  id: string;
  name: string;
  /** None for café cards, which go in every deck. */
  planet?: PlanetId;
  type: CardType;
  cost: number;
  rarity: Rarity;
  aim: Aim;
  text: string;
  /** Base Power for monsters, bonus Power for gear, 0 for tricks. */
  power: number;
  keyword?: Keyword;
}

export const PLANET_IDS: PlanetId[] = ["cindra", "vitrix", "mosshara", "nocthra"];

export const PLANETS: Record<PlanetId, Planet> = {
  cindra: { id: "cindra", name: "Cindra", color: 0xff5a3c, keyword: "rush", style: "Fast and fiery. Strike before they settle in." },
  vitrix: { id: "vitrix", name: "Vitrix", color: 0x4da3ff, keyword: "drift", style: "Slippery and quick. Always where it matters." },
  mosshara: { id: "mosshara", name: "Mosshara", color: 0x5fd068, keyword: "grow", style: "Patient and huge. Wins the long game." },
  nocthra: { id: "nocthra", name: "Nocthra", color: 0x9b6bff, keyword: "shell", style: "Tough and sneaky. Hard to push off a moon." },
};

export const KEYWORDS: Record<Keyword, { name: string; text: string }> = {
  rush: { name: "Rush", text: "Enters ready, so it can move right away." },
  drift: { name: "Drift", text: "Moves twice per turn." },
  grow: { name: "Grow", text: "+1 Power at the start of each of your turns, up to +3." },
  shell: { name: "Shell", text: "+2 Power on a moon during the enemy's turn." },
};

const list: Card[] = [];

function monsters(planet: PlanetId, names: [string, string, string, string]) {
  const costs = [1, 2, 4, 6];
  const powers = [2, 3, 5, 8];
  names.forEach((name, i) => {
    const keyword = i === 1 || i === 3 ? PLANETS[planet].keyword : undefined;
    list.push({
      id: `${planet}-m${costs[i]}`, name, planet, type: "monster", cost: costs[i], power: powers[i], keyword,
      rarity: i === 3 ? "rare" : i === 1 ? "uncommon" : "common", aim: "table",
      text: keyword ? KEYWORDS[keyword].text : "",
    });
  });
}

function trick(planet: PlanetId, cost: 2 | 3, name: string, aim: Aim, text: string) {
  list.push({ id: `${planet}-t${cost}`, name, planet, type: "trick", cost, power: 0, rarity: cost === 3 ? "rare" : "common", aim, text });
}

function gear(planet: PlanetId, name: string) {
  const { keyword } = PLANETS[planet];
  list.push({
    id: `${planet}-g`, name, planet, type: "gear", cost: 2, power: 2, keyword, rarity: "uncommon", aim: "ally",
    text: `Your monster gets +2 Power and ${KEYWORDS[keyword].name}.`,
  });
}

monsters("cindra", ["Sparkbean", "Cinder Fox", "Toaster Golem", "Kiln Drake"]);
trick("cindra", 2, "Flare Shot", "enemy", "Deal 3 damage to an enemy monster.");
trick("cindra", 3, "Lava Spill", "moon", "Deal 2 damage to every enemy on a moon.");
gear("cindra", "Rocket Kettle");

monsters("vitrix", ["Dewdrop", "Glass Ray", "Storm Jelly", "Tempest Whale"]);
trick("vitrix", 2, "Cold Gust", "enemyOnMoon", "Send an enemy on a moon back to its dock.");
trick("vitrix", 3, "Second Wind", "ally", "Ready your monster and your strongest other one that can't move.");
gear("vitrix", "Drift Fins");

monsters("mosshara", ["Sproutling", "Moss Snail", "Fern Stag", "Canopy Titan"]);
trick("mosshara", 2, "Rich Soil", "ally", "Your monster gets +2 Power for good.");
trick("mosshara", 3, "Moonbloom", "table", "Flip an extra planet and gain its energy now.");
gear("mosshara", "Vine Mantle");

monsters("nocthra", ["Inkling", "Dusk Crab", "Night Owl", "Eclipse Tortoise"]);
trick("nocthra", 2, "Hush", "enemy", "An enemy monster can't move on its next turn.");
trick("nocthra", 3, "Long Shadow", "moon", "Your monsters on a moon get +2 Power until your next turn.");
gear("nocthra", "Obsidian Shell");

list.push({
  id: "cafe-t1", name: "Coffee Grounds", type: "trick", cost: 1, power: 0, rarity: "rare", aim: "table",
  text: "Look at the top 3 cards of your deck. Keep 1, the others go to the bottom.",
});

export const CARDS: Record<string, Card> = Object.fromEntries(list.map((card) => [card.id, card]));

/** Two of everything, except one of each Gear, each 3-cost Trick and the café card: 25 cards. */
export function buildDeck(planets: PlanetId[]): string[] {
  return list.filter((card) => !card.planet || planets.includes(card.planet)).flatMap((card) => {
    const single = card.type === "gear" || (card.type === "trick" && card.rarity === "rare");
    return single ? [card.id] : [card.id, card.id];
  });
}
