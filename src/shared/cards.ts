export type PlanetId = "cindra" | "vitrix" | "mosshara" | "nocthra";
export type Keyword = "rush" | "drift" | "grow" | "shell";
export type CardType = "monster" | "trick" | "gear";
export type Rarity = "common" | "uncommon" | "rare";
/** What a card is dropped on. "table" needs no aim. */
export type Aim = "table" | "ally" | "enemy" | "enemyOnMoon" | "moon";

export interface Planet { id: PlanetId; name: string; color: number; keyword: Keyword; style: string; }

/** When a card came to the café: the game's editions. A new set of cards gets the next one. */
export const CENTURIES = [{ id: 1, name: "1st century" }] as const;
export type Century = (typeof CENTURIES)[number]["id"];

export interface Card {
  id: string;
  name: string;
  century: Century;
  /** None for café cards, which go with every planet. */
  planet?: PlanetId;
  type: CardType;
  cost: number;
  rarity: Rarity;
  aim: Aim;
  /** When the effect happens. None for cards without one. */
  trigger?: Trigger;
  /** What happens then, as printed on the card. */
  effect: string;
  /** Base Power for monsters, bonus Power for gear, 0 for tricks. */
  power: number;
  keyword?: Keyword;
  /** Tricks that can also be played in a showdown, by either player. */
  showdown?: boolean;
}

export const PLANET_IDS: PlanetId[] = ["cindra", "vitrix", "mosshara", "nocthra"];

export const PLANETS: Record<PlanetId, Planet> = {
  cindra: { id: "cindra", name: "Cindra", color: 0xff5a3c, keyword: "rush", style: "Fast and fiery. Strike before they settle in." },
  vitrix: { id: "vitrix", name: "Vitrix", color: 0x4da3ff, keyword: "drift", style: "Slippery and quick. Always where it matters." },
  mosshara: { id: "mosshara", name: "Mosshara", color: 0x5fd068, keyword: "grow", style: "Patient and huge. Wins the long game." },
  nocthra: { id: "nocthra", name: "Nocthra", color: 0x9b6bff, keyword: "shell", style: "Tough and sneaky. Hard to push off a moon." },
};

/**
 * The moments a card can act on. Every effect in the game names one of these, and the card shows it as
 * "<name>: <effect>." `rules.ts` fires them; the last three are lasting effects rather than moments.
 */
export const TRIGGERS = {
  played: { name: "When played", meaning: "Happens once, as soon as you play the card." },
  turnStart: { name: "When your turn starts", meaning: "Happens at the start of each of your turns, on a moon or in the dock." },
  moving: { name: "When moving", meaning: "Happens each time you move it, onto a moon or back to your dock. Being sent away by a Trick doesn't count." },
  attacking: { name: "When attacking", meaning: "Happens as it moves onto a moon with enemies, before anyone can respond." },
  capturing: { name: "When capturing", meaning: "Happens when it's on a moon as you capture it. Keeping a moon you already hold doesn't count." },
  destroyed: { name: "When destroyed", meaning: "Happens when its Power is used up by damage, on either player's turn." },
  defending: { name: "While defending", meaning: "Works while it's on a moon during the enemy's turn." },
  worn: { name: "While worn", meaning: "Works for as long as the monster wearing it is on the table." },
  always: { name: "Always", meaning: "Works all the time." },
} as const;
export type Trigger = keyof typeof TRIGGERS;

export const KEYWORDS: Record<Keyword, { name: string; trigger: Trigger; effect: string }> = {
  rush: { name: "Rush", trigger: "played", effect: "Ready this monster." },
  drift: { name: "Drift", trigger: "always", effect: "This monster can move twice per turn." },
  grow: { name: "Grow", trigger: "turnStart", effect: "Give this monster +1 Power, up to +3." },
  shell: { name: "Shell", trigger: "defending", effect: "This monster has +2 Power." },
};

/** The one way effects are written: "When attacking: Deal 2 damage to…" */
export const ruleText = ({ trigger, effect }: { trigger?: Trigger; effect: string }) =>
  trigger ? `${TRIGGERS[trigger].name}: ${effect}` : "";

const list: Card[] = [];

/** Costs 1, 2, 4 and 6. The 2 and the 6 have the planet's keyword, the 4 an effect of its own. */
function monsters(planet: PlanetId, names: [string, string, string, string], trigger: Trigger, effect: string) {
  const costs = [1, 2, 4, 6];
  const powers = [2, 3, 5, 8];
  names.forEach((name, i) => {
    const keyword = i === 1 || i === 3 ? PLANETS[planet].keyword : undefined;
    const rule = keyword ? KEYWORDS[keyword] : i === 2 ? { trigger, effect } : { trigger: undefined, effect: "" };
    list.push({
      id: `${planet}-m${costs[i]}`, name, century: 1, planet, type: "monster", cost: costs[i], power: powers[i], keyword,
      rarity: i === 3 ? "rare" : i === 1 ? "uncommon" : "common", aim: "table",
      trigger: rule.trigger, effect: rule.effect,
    });
  });
}

function trick(planet: PlanetId, cost: 2 | 3, name: string, aim: Aim, effect: string, showdown = false) {
  list.push({
    id: `${planet}-t${cost}`, name, century: 1, planet, type: "trick", cost, power: 0, rarity: cost === 3 ? "rare" : "common", aim,
    trigger: "played", effect, showdown,
  });
}

function gear(planet: PlanetId, name: string) {
  const { keyword } = PLANETS[planet];
  list.push({
    id: `${planet}-g`, name, century: 1, planet, type: "gear", cost: 2, power: 2, keyword, rarity: "uncommon", aim: "ally",
    trigger: "worn", effect: `This monster has +2 Power and ${KEYWORDS[keyword].name}.`,
  });
}

monsters("cindra", ["Sparkbean", "Cinder Fox", "Toaster Golem", "Kiln Drake"], "attacking", "Deal 2 damage to the enemy that arrived first.");
trick("cindra", 2, "Flare Shot", "enemy", "Deal 3 damage to 1 enemy.", true);
trick("cindra", 3, "Lava Spill", "moon", "Deal 2 damage to all enemies on 1 moon.", true);
gear("cindra", "Rocket Kettle");

monsters("vitrix", ["Dewdrop", "Glass Ray", "Storm Jelly", "Tempest Whale"], "capturing", "Draw 1 card.");
trick("vitrix", 2, "Cold Gust", "enemyOnMoon", "Send 1 enemy on a moon to its dock.", true);
trick("vitrix", 3, "Second Wind", "ally", "Ready 1 of your monsters and your strongest other one that can't move.");
list.push({
  id: "vitrix-star", name: "Dying Starlight", century: 1, planet: "vitrix", type: "trick", cost: 6, power: 0, rarity: "rare", aim: "table",
  trigger: "played", effect: "Destroy all monsters on the moons, yours too.",
});
gear("vitrix", "Drift Fins");

monsters("mosshara", ["Sproutling", "Moss Snail", "Fern Stag", "Canopy Titan"], "capturing", "Give this monster +1 Power for good.");
list.push({
  id: "mosshara-m4b", name: "Space Unicorn", century: 1, planet: "mosshara", type: "monster", cost: 4, power: 3, rarity: "uncommon", aim: "table",
  trigger: "moving", effect: "Draw 1 card.",
});
trick("mosshara", 2, "Rich Soil", "ally", "Give 1 of your monsters +2 Power for good.", true);
trick("mosshara", 3, "Moonbloom", "table", "Flip 1 extra planet and gain its energy now.");
gear("mosshara", "Vine Mantle");

monsters("nocthra", ["Inkling", "Dusk Crab", "Night Owl", "Eclipse Tortoise"], "destroyed", "Draw 1 card.");
trick("nocthra", 2, "Hush", "enemy", "Stop 1 enemy from moving on its next turn.");
trick("nocthra", 3, "Long Shadow", "moon", "Give your monsters on 1 moon +2 Power until your next turn.", true);
gear("nocthra", "Obsidian Shell");

list.push({
  id: "cafe-t1", name: "Stacked Coffee", century: 1, type: "trick", cost: 1, power: 0, rarity: "rare", aim: "table",
  trigger: "played", effect: "Look at your top 3 cards. Keep 1, the others go to the bottom.",
});

/** The café's own monsters. Everyone starts with two of each, to fill the gaps until better cards come. */
for (const [cost, power, name] of [[2, 3, "Sugar Mouse"], [3, 4, "Teapot Pup"], [5, 6, "Croissant Ram"], [6, 7, "Cake Colossus"]] as const) {
  list.push({ id: `cafe-m${cost}`, name, century: 1, type: "monster", cost, power, rarity: "common", aim: "table", effect: "" });
}

export const CARDS: Record<string, Card> = Object.fromEntries(list.map((card) => [card.id, card]));

/** Less energy than this, and no Trick can be played in a showdown. */
export const CHEAPEST_RESPONSE = Math.min(...list.filter((card) => card.showdown).map((card) => card.cost));

/** Monsters of one planet with the same cost share its two copies, so decks stay at 25 cards. */
const sharesCost = (card: Card) =>
  list.some((c) => c !== card && c.type === "monster" && card.type === "monster" && c.planet === card.planet && c.cost === card.cost);

/** Cards that gave up their second copy for an extra card of their planet: Cold Gust made room for Dying Starlight. */
const MADE_ROOM = ["vitrix-t2"];

/** How many of it a deck holds: two, except one of each Gear, rare Trick, monster that shares its cost and card that made room. */
export const copiesOf = (card: Card) =>
  (card.type === "gear" || (card.type === "trick" && card.rarity === "rare") || sharesCost(card) || MADE_ROOM.includes(card.id) ? 1 : 2);

/** A card's planet color. Café cards have the lamp's. */
export const colorOf = (card: Card) => (card.planet ? PLANETS[card.planet].color : 0xffb866);

/** The best 25 cards of two planets, for bots and balance runs. */
export function buildDeck(planets: PlanetId[]): string[] {
  return list.filter((card) => (card.planet ? planets.includes(card.planet) : card.rarity !== "common"))
    .flatMap((card) => Array.from({ length: copiesOf(card) }, () => card.id));
}
