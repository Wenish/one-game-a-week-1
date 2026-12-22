export type PlanetId = "cindra" | "vitrix" | "mosshara" | "nocthra";
/** Keywords a monster has, by itself or from its Gear. */
export type Ability = "ambush" | "drift" | "grow" | "shell";
/** With the ones that are done to monsters. */
export type Keyword = Ability | "boost" | "pin" | "ready";
export type CardType = "monster" | "trick" | "gear";
export type Rarity = "common" | "uncommon" | "rare";
/** What a card is dropped on. "table" needs no aim. */
export type Aim = "table" | "ally" | "enemy" | "enemyOnMoon" | "moon";

export interface Planet {
  id: PlanetId; name: string; color: number;
  /** What its monsters and Gear do, and the number that goes with it. */
  ability: Ability; value: number; style: string;
}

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
  /** What happens then. Keywords in it are written {pin} or {boost:2}: see `effectText`. */
  effect: string;
  /** Base Power for monsters, bonus Power for gear, 0 for tricks. */
  power: number;
  /** The keywords it has, or gives as Gear, each with its number (1 for those without). */
  abilities?: Partial<Record<Ability, number>>;
  /** Tricks that can also be played in a showdown, by either player. */
  showdown?: boolean;
}

export const PLANET_IDS: PlanetId[] = ["cindra", "vitrix", "mosshara", "nocthra"];

export const PLANETS: Record<PlanetId, Planet> = {
  cindra: { id: "cindra", name: "Cindra", color: 0xff5a3c, ability: "ambush", value: 1, style: "Fast and fiery. Strike before they settle in." },
  vitrix: { id: "vitrix", name: "Vitrix", color: 0x4da3ff, ability: "drift", value: 1, style: "Slippery and quick. Always where it matters." },
  mosshara: { id: "mosshara", name: "Mosshara", color: 0x5fd068, ability: "grow", value: 3, style: "Patient and huge. Wins the long game." },
  nocthra: { id: "nocthra", name: "Nocthra", color: 0x9b6bff, ability: "shell", value: 2, style: "Tough and sneaky. Hard to push off a moon." },
};

/**
 * The moments a card can act on. Every effect that isn't a keyword names one of these, and the card shows it as
 * "<name>: <effect>." `rules.ts` fires them; the last one is a lasting effect rather than a moment.
 */
export const TRIGGERS = {
  played: { name: "On Play", meaning: "Once, as soon as you play the card." },
  turnStart: { name: "Start of Turn", meaning: "At the start of each of your turns, on a moon or in the dock." },
  moving: { name: "On Move", meaning: "Each time you move it, onto a moon or back to your dock. Being sent away by a Trick doesn't count." },
  attacking: { name: "On Attack", meaning: "As it moves onto a moon with enemies, before anyone can respond." },
  capturing: { name: "On Capture", meaning: "When it's on a moon as you capture it. Keeping a moon you already hold doesn't count." },
  destroyed: { name: "On Death", meaning: "When damage uses up its Power, on either player's turn." },
  worn: { name: "While Worn", meaning: "For as long as the monster wearing it is on the table." },
} as const;
export type Trigger = keyof typeof TRIGGERS;

/**
 * Every keyword's one definition: cards, tooltips and the glossary all read it from here. X is the number after
 * the name, on keywords that have one. Abilities are printed on monsters and Gear; the others are used in texts.
 */
export const KEYWORDS: Record<Keyword, { name: string; numbered?: true; meaning: string }> = {
  ambush: { name: "Ambush", meaning: "Doesn't rest on the turn it's played: it can move and attack at once." },
  drift: { name: "Drift", meaning: "Can move one more time each turn. A second Drift adds nothing." },
  grow: { name: "Grow", numbered: true, meaning: "Gets +1 Power at the start of each of your turns, up to +X in all." },
  shell: { name: "Shell", numbered: true, meaning: "Has +X Power on a moon during the enemy's turn." },
  boost: { name: "Boost", numbered: true, meaning: "+X Power for as long as the monster lives. Boosts add up." },
  pin: { name: "Pin", meaning: "A pinned monster can't move until its owner's next turn is over." },
  ready: { name: "Ready", meaning: "It can move again this turn, even if it just arrived. Doesn't undo Pin." },
};

/** As printed: "Drift", "Shell 2". */
export const keywordName = (keyword: Keyword, value: number | string) =>
  KEYWORDS[keyword].numbered ? `${KEYWORDS[keyword].name} ${value}` : KEYWORDS[keyword].name;

export interface Term { name: string; meaning: string; }
export const keywordTerm = (keyword: Keyword, value: number | string = "X"): Term =>
  ({ name: keywordName(keyword, value), meaning: KEYWORDS[keyword].meaning.replace(/\bX\b/, String(value)) });

/** Effects name keywords as {pin} or {boost:2}. */
const IN_TEXT = /\{(\w+)(?::(\d+))?\}/g;

/** An effect as players read it. `mark` can make its keywords stand out. */
export const effectText = (effect: string, mark = (name: string) => name) =>
  effect.replace(IN_TEXT, (_, keyword: Keyword, value) => mark(keywordName(keyword, value)));

export const abilitiesOf = (card: Card) => Object.entries(card.abilities ?? {}) as [Ability, number][];

/** Every keyword on a card with its number: its abilities, then those its text names. */
export const keywordsOn = (card: Card): [Keyword, number][] => [
  ...abilitiesOf(card),
  ...[...card.effect.matchAll(IN_TEXT)].map(([, keyword, value]): [Keyword, number] => [keyword as Keyword, Number(value ?? 1)])
    .filter(([keyword]) => !(keyword in (card.abilities ?? {}))),
];

/** What each keyword and trigger on a card means. */
export const explain = (card: Card): Term[] => [
  ...keywordsOn(card).map(([keyword, value]) => keywordTerm(keyword, value)),
  ...(card.trigger ? [TRIGGERS[card.trigger]] : []),
];

const list: Card[] = [];

/** Costs 1, 2, 4 and 6. The 2 and the 6 have the planet's ability, the 4 an effect of its own. */
function monsters(planet: PlanetId, names: [string, string, string, string], trigger: Trigger, effect: string) {
  const costs = [1, 2, 4, 6];
  const powers = [2, 3, 5, 8];
  names.forEach((name, i) => {
    const { ability, value } = PLANETS[planet];
    list.push({
      id: `${planet}-m${costs[i]}`, name, century: 1, planet, type: "monster", cost: costs[i], power: powers[i],
      rarity: i === 3 ? "rare" : i === 1 ? "uncommon" : "common", aim: "table",
      abilities: i === 1 || i === 3 ? { [ability]: value } : undefined,
      trigger: i === 2 ? trigger : undefined, effect: i === 2 ? effect : "",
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
  const { ability, value } = PLANETS[planet];
  list.push({
    id: `${planet}-g`, name, century: 1, planet, type: "gear", cost: 2, power: 2, abilities: { [ability]: value }, rarity: "uncommon", aim: "ally",
    trigger: "worn", effect: `Gives +2 Power and {${ability}:${value}}.`,
  });
}

monsters("cindra", ["Sparkbean", "Cinder Fox", "Toaster Golem", "Kiln Drake"], "attacking", "Deal 2 damage to the enemy that arrived first.");
trick("cindra", 2, "Flare Shot", "enemy", "Deal 3 damage to 1 enemy.", true);
trick("cindra", 3, "Lava Spill", "moon", "Deal 2 damage to all enemies on 1 moon.", true);
gear("cindra", "Rocket Kettle");

monsters("vitrix", ["Dewdrop", "Glass Ray", "Storm Jelly", "Tempest Whale"], "capturing", "Draw 1 card.");
trick("vitrix", 2, "Cold Gust", "enemyOnMoon", "Send 1 enemy on a moon to its dock.", true);
trick("vitrix", 3, "Second Wind", "ally", "{ready} 1 of your monsters and your strongest other one that can't move.");
list.push({
  id: "vitrix-star", name: "Dying Starlight", century: 1, planet: "vitrix", type: "trick", cost: 6, power: 0, rarity: "rare", aim: "table",
  trigger: "played", effect: "Destroy all monsters on the moons, yours too.",
});
gear("vitrix", "Drift Fins");

monsters("mosshara", ["Sproutling", "Moss Snail", "Fern Stag", "Canopy Titan"], "capturing", "Give this monster {boost:1}.");
list.push({
  id: "mosshara-m4b", name: "Space Unicorn", century: 1, planet: "mosshara", type: "monster", cost: 4, power: 3, rarity: "uncommon", aim: "table",
  trigger: "moving", effect: "Draw 1 card.",
});
trick("mosshara", 2, "Rich Soil", "ally", "Give 1 of your monsters {boost:2}.", true);
trick("mosshara", 3, "Moonbloom", "table", "Flip 1 extra planet and gain its energy now.");
gear("mosshara", "Vine Mantle");

monsters("nocthra", ["Inkling", "Dusk Crab", "Night Owl", "Eclipse Tortoise"], "destroyed", "Draw 1 card.");
trick("nocthra", 2, "Hush", "enemy", "{pin} 1 enemy.");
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
