export type PlanetId = "cindra" | "vitrix" | "mosshara" | "nocthra";
/** Keywords a monster has, by itself or from its Gear. */
export type Ability = "ambush" | "drift" | "grow" | "shell" | "formation" | "shield" | "warp";
/** With the ones that are done to monsters. */
export type Keyword = Ability | "boost" | "surge" | "weaken" | "pin" | "ready";
export type CardType = "monster" | "trick" | "gear";
export type Rarity = "common" | "uncommon" | "rare" | "super";
/** What a card is dropped on. "table" needs no aim. */
export type Aim = "table" | "ally" | "enemy" | "enemyOnMoon" | "moon";

export interface Planet {
  id: PlanetId; name: string; color: number;
  /** What its monsters and Gear do, and the number that goes with it. */
  ability: Ability; value: number; style: string;
}

/** When a card came to the café: the game's editions. A new set of cards gets the next one. */
export const CENTURIES = [{ id: 1, name: "1st century" }, { id: 2, name: "2nd century" }, { id: 3, name: "3rd century" }] as const;
export type Century = (typeof CENTURIES)[number]["id"];

export interface Card {
  id: string;
  name: string;
  century: Century;
  /** None for café cards, which go with every planet. */
  planet?: PlanetId;
  type: CardType;
  /** Energy, from planets of any color. */
  cost: number;
  /** Its Power cost: how many of its player's planets of which color it destroys, dark or not, besides its energy. */
  recycle?: Partial<Record<PlanetId, number>>;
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
  /** With `aim: "moon"`: for a moon where you have monsters, instead of enemies. */
  friendly?: boolean;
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
 * "<name>: <effect>." `rules.ts` fires them; the last two are lasting effects rather than moments.
 */
export const TRIGGERS = {
  played: { name: "On Play", meaning: "Once, as soon as you play the card." },
  turnStart: { name: "Start of Turn", meaning: "At the start of each of your turns, on a moon or in the dock." },
  moving: { name: "On Move", meaning: "Each time you move it, onto a moon or back to your dock. Being sent away by a Trick doesn't count." },
  attacking: { name: "On Attack", meaning: "As it moves onto a moon with enemies, before anyone can respond." },
  capturing: { name: "On Capture", meaning: "When it's on a moon as you capture it. Keeping a moon you already hold doesn't count." },
  casting: { name: "On Trick", meaning: "Each time you play a Trick, on either player's turn, before the Trick does anything." },
  recycling: { name: "On Recycle", meaning: "Each time you play another card with a Power cost, on either player's turn, before that card does anything." },
  killing: { name: "On Kill", meaning: "When it's still standing after a clash that destroyed an enemy, on either player's turn." },
  destroyed: { name: "On Death", meaning: "When it's destroyed or its Power is used up, on either player's turn." },
  mourning: { name: "On Loss", meaning: "Each time another of your monsters is destroyed, on either player's turn." },
  turnEnd: { name: "End of Turn", meaning: "At the end of each of your turns, after moons are captured, on a moon or in the dock." },
  standing: { name: "On a Moon", meaning: "For as long as it stands on a moon." },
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
  formation: { name: "Formation", numbered: true, meaning: "Has +X Power while another of your monsters is on the same moon." },
  shield: { name: "Shield", meaning: "Blocks the next damage it takes, all of it, and is then used up. Doesn't stop Destroy or Weaken." },
  warp: { name: "Warp", meaning: "Can move from one moon straight to the other, without going back to the dock first." },
  boost: { name: "Boost", numbered: true, meaning: "+X Power for as long as the monster lives. Boosts add up." },
  surge: { name: "Surge", numbered: true, meaning: "+X Power until the end of this turn. Surges add up." },
  weaken: { name: "Weaken", numbered: true, meaning: "-X Power for as long as the monster lives. It adds up, and a monster with no Power left is destroyed." },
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

/** A card's Power cost, color by color. */
export const recycled = (card: Card) => Object.entries(card.recycle ?? {}) as [PlanetId, number][];
/** How big a card is: its energy and its Power cost together. */
export const totalCost = (card: Card) => recycled(card).reduce((sum, [, count]) => sum + count, card.cost);

/** What its Power cost and each keyword and trigger on a card mean. */
export const explain = (card: Card): Term[] => [
  ...recycled(card).map(([planet, count]) => ({
    name: `${count} ${PLANETS[planet].name} Power`,
    meaning: `Besides its energy, it destroys ${count} of your ${PLANETS[planet].name} planets. Planets that already paid energy count too. Destroyed ones go to the bottom of your planet pile.`,
  })),
  ...keywordsOn(card).map(([keyword, value]) => keywordTerm(keyword, value)),
  ...(card.trigger ? [TRIGGERS[card.trigger]] : []),
];

const list: Card[] = [];

/** Costs 1, 2, 4 and 6. The 2 and the 6 have the planet's ability, the 1 and the 4 something of their own. */
function monsters(planet: PlanetId, names: [string, string, string, string], small: Partial<Card>, trigger: Trigger, effect: string) {
  const costs = [1, 2, 4, 6];
  const powers = [2, 3, 5, 8];
  names.forEach((name, i) => {
    const { ability, value } = PLANETS[planet];
    list.push({
      id: `${planet}-m${costs[i]}`, name, century: 1, planet, type: "monster", cost: costs[i], power: powers[i],
      rarity: i === 3 ? "rare" : i === 1 ? "uncommon" : "common", aim: "table",
      abilities: i === 1 || i === 3 ? { [ability]: value } : undefined,
      trigger: i === 2 ? trigger : undefined, effect: i === 2 ? effect : "",
      ...(i === 0 ? small : {}),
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

monsters("cindra", ["Sparkbean", "Cinder Fox", "Toaster Golem", "Kiln Drake"], { trigger: "played", effect: "Deal 1 damage to the strongest enemy." }, "attacking", "Deal 2 damage to the enemy that arrived first.");
trick("cindra", 2, "Flare Shot", "enemy", "Deal 3 damage to 1 enemy.", true);
trick("cindra", 3, "Lava Spill", "moon", "Deal 2 damage to all enemies on 1 moon.", true);
gear("cindra", "Rocket Kettle");

monsters("vitrix", ["Dewdrop", "Glass Ray", "Storm Jelly", "Tempest Whale"], { trigger: "casting", effect: "{ready} this monster." }, "capturing", "Draw 1 card.");
trick("vitrix", 2, "Cold Gust", "enemyOnMoon", "Send 1 enemy on a moon to its dock.", true);
trick("vitrix", 3, "Second Wind", "ally", "{ready} 1 of your monsters and your strongest other one that can't move.");
list.push({
  id: "vitrix-star", name: "Dying Starlight", century: 1, planet: "vitrix", type: "trick", cost: 6, power: 0, rarity: "rare", aim: "table",
  trigger: "played", effect: "Destroy all monsters on the moons, yours too.",
});
gear("vitrix", "Drift Fins");

monsters("mosshara", ["Sproutling", "Moss Snail", "Fern Stag", "Canopy Titan"], { trigger: "destroyed", effect: "Give your weakest monster {boost:1}." }, "capturing", "Give this monster {boost:1}.");
list.push({
  id: "mosshara-m4b", name: "Space Unicorn", century: 1, planet: "mosshara", type: "monster", cost: 4, power: 3, rarity: "uncommon", aim: "table",
  trigger: "moving", effect: "Draw 1 card.",
});
trick("mosshara", 2, "Rich Soil", "ally", "Give 1 of your monsters {boost:2}.", true);
trick("mosshara", 3, "Moonbloom", "table", "Flip 1 extra planet and gain its energy now.");
gear("mosshara", "Vine Mantle");

monsters("nocthra", ["Inkling", "Dusk Crab", "Night Owl", "Eclipse Tortoise"], { trigger: "destroyed", effect: "{pin} the strongest enemy in their dock." }, "destroyed", "Draw 1 card.");
trick("nocthra", 2, "Hush", "enemy", "{pin} 1 enemy.");
trick("nocthra", 3, "Long Shadow", "moon", "Give your monsters on 1 moon +2 Power until your next turn.", true);
list.at(-1).friendly = true;
gear("nocthra", "Obsidian Shell");

list.push({
  id: "cafe-t1", name: "Stacked Coffee", century: 1, type: "trick", cost: 1, power: 0, rarity: "rare", aim: "table",
  trigger: "played", effect: "Look at your top 3 cards. Keep 1, the others go to the bottom.",
});

list.push({
  id: "cafe-lotus", name: "Dark Space Lotus", century: 1, type: "trick", cost: 1, power: 0, rarity: "super", aim: "table",
  trigger: "played", effect: "Flip 1 extra planet. It gives energy from your next turn.",
});

/** The café's own monsters. Everyone starts with two of each, to fill the gaps until better cards come. */
for (const [cost, power, name, trigger, effect] of [
  [2, 3, "Sugar Mouse", "played", "Give your strongest other monster {surge:2}."],
  [3, 4, "Teapot Pup", "played", "Give your weakest other monster {boost:1}."],
  [5, 6, "Croissant Ram", "attacking", "Give this monster {surge:2}."],
  [6, 7, "Cake Colossus", "destroyed", "Give all your monsters {boost:1}."],
] as const) {
  list.push({ id: `cafe-m${cost}`, name, century: 1, type: "monster", cost, power, rarity: "common", aim: "table", trigger, effect });
}

/** The 2nd century: ten more cards for each planet, 5 commons, 3 uncommons and 2 rares. */
function second(planet: PlanetId, id: string, type: CardType, rarity: Rarity, cost: number, power: number, name: string, rest: Partial<Card>) {
  list.push({ id: `${planet}-${id}`, name, century: 2, planet, type, cost, power, rarity, aim: "table", effect: "", ...rest });
}

// Red attacks: Surge, damage, and more for every enemy that falls
second("cindra", "match", "monster", "common", 1, 1, "Match Gremlin", { trigger: "attacking", effect: "Give this monster {surge:2}." });
second("cindra", "toad", "monster", "common", 2, 2, "Popcorn Toad", { trigger: "destroyed", effect: "Deal 2 damage to the strongest enemy on its moon." });
second("cindra", "boar", "monster", "common", 3, 4, "Cinder Boar", { trigger: "killing", effect: "Gain 2 energy." });
second("cindra", "heat", "trick", "common", 1, 0, "Overheat", { trigger: "played", aim: "ally", showdown: true, effect: "Give 1 of your monsters {surge:3}." });
second("cindra", "rain", "trick", "common", 2, 0, "Ember Rain", { trigger: "played", showdown: true, effect: "Deal 1 damage to all enemies, in the dock too." });
second("cindra", "rooster", "monster", "uncommon", 3, 3, "Pepper Rooster", { trigger: "attacking", effect: "Give all your monsters {surge:1}." });
second("cindra", "bite", "trick", "uncommon", 2, 0, "Last Bite", { trigger: "played", aim: "enemy", showdown: true, effect: "Destroy 1 damaged enemy." });
second("cindra", "bull", "monster", "uncommon", 5, 6, "Caldera Bull", { trigger: "killing", effect: "Deal 3 damage to the strongest enemy in their dock." });
second("cindra", "phoenix", "monster", "rare", 5, 5, "Comet Phoenix", { abilities: { ambush: 1 }, trigger: "destroyed", effect: "Return this card to your hand." });
second("cindra", "rhino", "monster", "rare", 6, 6, "Solar Rhino", { trigger: "killing", effect: "{ready} all your monsters." });

// Blue controls: Shields, better cards, and monsters that aren't where they were
second("vitrix", "shrimp", "monster", "common", 1, 1, "Static Shrimp", { trigger: "casting", effect: "Give this monster {boost:1}." });
second("vitrix", "seal", "monster", "common", 2, 2, "Bubble Seal", { abilities: { shield: 1 } });
second("vitrix", "heron", "monster", "common", 3, 3, "Telescope Heron", { trigger: "played", effect: "Look at your top 2 cards. Keep 1, the other goes to the bottom." });
second("vitrix", "slip", "trick", "common", 1, 0, "Slipstream", { trigger: "played", aim: "ally", showdown: true, effect: "Send 1 of your monsters to your dock and {ready} it." });
second("vitrix", "wrap", "trick", "common", 2, 0, "Bubble Wrap", { trigger: "played", aim: "ally", showdown: true, effect: "Give 1 of your monsters {shield}. Draw 1 card." });
second("vitrix", "helm", "gear", "uncommon", 1, 1, "Bubble Helmet", { trigger: "worn", aim: "ally", abilities: { shield: 1 }, effect: "Gives +1 Power and {shield}." });
second("vitrix", "zero", "trick", "uncommon", 4, 0, "Absolute Zero", { trigger: "played", effect: "{pin} all enemies in their dock." });
second("vitrix", "eel", "monster", "uncommon", 5, 4, "Undertow Eel", { trigger: "attacking", effect: "Send the weakest enemy there to its dock." });
second("vitrix", "swap", "trick", "rare", 4, 0, "Orbit Swap", { trigger: "played", effect: "Swap the monsters of both moons, yours and theirs." });
second("vitrix", "kraken", "monster", "rare", 5, 5, "Library Kraken", { trigger: "casting", effect: "Draw 1 card." });

// Green grows: many monsters that make each other bigger
second("mosshara", "cub", "monster", "common", 1, 1, "Clover Cub", { abilities: { formation: 2 } });
second("mosshara", "slug", "monster", "common", 2, 2, "Compost Slug", { trigger: "destroyed", effect: "Give your strongest monster {boost:2}." });
second("mosshara", "squirrel", "monster", "common", 3, 2, "Acorn Squirrel", { trigger: "played", effect: "Put 1 Sproutling in your dock." });
second("mosshara", "newt", "monster", "common", 3, 3, "Rain Newt", { trigger: "turnEnd", effect: "Give your weakest other monster {boost:1}." });
second("mosshara", "party", "trick", "common", 3, 0, "Garden Party", { trigger: "played", effect: "Give all your monsters {boost:1}." });
second("mosshara", "seeds", "trick", "uncommon", 2, 0, "Seed Bomb", { trigger: "played", effect: "Put 2 Sproutlings in your dock." });
second("mosshara", "ladybug", "monster", "uncommon", 3, 2, "Solar Ladybug", { trigger: "turnStart", effect: "Gain 1 energy." });
second("mosshara", "marshal", "monster", "uncommon", 4, 4, "Bramble Marshal", { trigger: "standing", effect: "Gives your other monsters there +1 Power." });
second("mosshara", "queen", "monster", "rare", 5, 4, "Mushroom Queen", { trigger: "turnEnd", effect: "Put 1 Sproutling in your dock." });
second("mosshara", "bear", "monster", "rare", 6, 4, "Great Grove Bear", { trigger: "standing", effect: "Has +1 Power for each of your other monsters." });

// Violet trades: Weaken, and monsters worth more once they're gone
second("nocthra", "moth", "monster", "common", 1, 1, "Gloom Moth", { trigger: "destroyed", effect: "Give the strongest enemy {weaken:2}." });
second("nocthra", "cat", "monster", "common", 2, 2, "Umbra Cat", { trigger: "mourning", effect: "Give this monster {boost:1}." });
second("nocthra", "bat", "monster", "common", 3, 3, "Siphon Bat", { trigger: "attacking", effect: "Give all enemies there {weaken:1}." });
second("nocthra", "roast", "trick", "common", 1, 0, "Dark Roast", { trigger: "played", aim: "ally", effect: "Destroy 1 of your monsters. Draw 2 cards." });
second("nocthra", "dim", "trick", "common", 2, 0, "Dim the Lights", { trigger: "played", aim: "enemy", showdown: true, effect: "Give 1 enemy {weaken:2}." });
second("nocthra", "echo", "trick", "uncommon", 1, 0, "Night Echo", { trigger: "played", effect: "Return the last monster you lost to your hand." });
second("nocthra", "angler", "monster", "uncommon", 3, 5, "Abyss Angler", { trigger: "played", effect: "Destroy your weakest other monster." });
second("nocthra", "raccoon", "monster", "uncommon", 3, 3, "Midnight Raccoon", { trigger: "mourning", effect: "Gain 1 energy." });
second("nocthra", "invite", "trick", "rare", 5, 0, "Moonlit Invitation", { trigger: "played", aim: "enemy", effect: "Take 1 enemy with 4 Power or less into your dock." });
second("nocthra", "ferry", "monster", "rare", 6, 5, "Nebula Ferryman", { trigger: "played", effect: "Put the last monster you lost into your dock." });

/** The 3rd century: ten more for each planet, stronger ones, that all cost Power of its color besides energy. */
function third(planet: PlanetId, id: string, type: CardType, rarity: Rarity, cost: number, recycle: number, power: number, name: string, rest: Partial<Card>) {
  list.push({ id: `${planet}-${id}`, name, century: 3, planet, type, cost, recycle: { [planet]: recycle }, power, rarity, aim: "table", effect: "", ...rest });
}

// Red destroys: damage as it attacks, and fires that set off the next one
third("cindra", "ferret", "monster", "common", 1, 1, 3, "Fuse Ferret", { trigger: "attacking", effect: "Deal 2 damage to the weakest enemy there." });
third("cindra", "mole", "monster", "common", 2, 1, 4, "Magma Mole", { trigger: "recycling", effect: "Give this monster {surge:2}." });
third("cindra", "lynx", "monster", "common", 3, 1, 4, "Lava Lynx", { abilities: { ambush: 1 }, trigger: "killing", effect: "Give this monster {boost:2}." });
third("cindra", "meteor", "trick", "common", 2, 1, 0, "Pocket Meteor", { trigger: "played", aim: "enemy", showdown: true, effect: "Deal 4 damage to 1 enemy." });
third("cindra", "flash", "trick", "common", 1, 1, 0, "Flashover", { trigger: "played", aim: "moon", friendly: true, showdown: true, effect: "Give your monsters on 1 moon {surge:2}." });
third("cindra", "hyena", "monster", "uncommon", 2, 2, 4, "Ember Hyena", { trigger: "recycling", effect: "Deal 2 damage to the weakest enemy." });
third("cindra", "back", "trick", "uncommon", 1, 2, 0, "Backdraft", { trigger: "played", aim: "moon", showdown: true, effect: "Deal 4 damage to all monsters on 1 moon, yours too." });
third("cindra", "newt", "monster", "uncommon", 4, 2, 7, "Siege Salamander", { trigger: "capturing", effect: "Deal 3 damage to all enemies on the other moon." });
third("cindra", "wyvern", "monster", "rare", 4, 3, 7, "Nova Wyvern", { abilities: { ambush: 1 }, trigger: "attacking", effect: "Deal 2 damage to all enemies there." });
third("cindra", "chain", "trick", "rare", 3, 3, 0, "Chain Reaction", { trigger: "played", aim: "enemy", effect: "Deal 4 damage to 1 enemy. If that destroys it, repeat this on the strongest one left." });

// Green spreads: Sproutlings on the moons themselves, and a table that keeps growing
third("mosshara", "bee", "monster", "common", 1, 1, 3, "Pollen Bee", { trigger: "moving", effect: "Give your strongest other monster {boost:1}." });
third("mosshara", "badger", "monster", "common", 2, 1, 4, "Beetroot Badger", { trigger: "capturing", effect: "Put 1 Sproutling in your dock." });
third("mosshara", "ram", "monster", "common", 3, 1, 4, "Thicket Ram", { abilities: { grow: 2, formation: 2 } });
third("mosshara", "regrow", "trick", "common", 1, 1, 0, "Regrowth", { trigger: "played", aim: "moon", friendly: true, showdown: true, effect: "Heal your monsters on 1 moon and give them {boost:1}." });
third("mosshara", "path", "trick", "common", 1, 1, 0, "Garden Path", { trigger: "played", effect: "Put 1 Sproutling on each moon where you have monsters." });
third("mosshara", "keeper", "monster", "uncommon", 2, 2, 4, "Orchard Otter", { trigger: "recycling", effect: "Put 1 Sproutling in your dock." });
third("mosshara", "crown", "gear", "uncommon", 1, 1, 1, "Flower Crown", { trigger: "worn", aim: "ally", abilities: { formation: 3 }, effect: "Gives +1 Power and {formation:3}." });
third("mosshara", "elk", "monster", "uncommon", 4, 2, 5, "Lantern Elk", { trigger: "turnStart", effect: "Give all your monsters on moons {boost:1}." });
third("mosshara", "oak", "monster", "rare", 4, 2, 5, "Grandmother Oak", { trigger: "played", effect: "Put a new copy of your strongest other monster in your dock." });
third("mosshara", "bloom", "trick", "rare", 2, 3, 0, "Overbloom", { trigger: "played", aim: "ally", effect: "Double the Power of 1 of your monsters for as long as it lives." });

// Blue decides who is where: Warp, sending away, and answers in showdowns
third("vitrix", "minnow", "monster", "common", 1, 1, 3, "Blink Minnow", { abilities: { warp: 1 } });
third("vitrix", "turtle", "monster", "common", 2, 1, 3, "Lens Turtle", { trigger: "recycling", effect: "Give this monster {shield}." });
third("vitrix", "squid", "monster", "common", 3, 1, 5, "Tractor Squid", { trigger: "played", effect: "Send the weakest enemy on a moon to its dock." });
third("vitrix", "check", "trick", "common", 2, 1, 0, "Rain Check", { trigger: "played", showdown: true, effect: "Send all attackers in this showdown to their dock." });
third("vitrix", "charts", "trick", "common", 1, 2, 0, "Star Charts", { trigger: "played", effect: "Draw 2 cards." });
third("vitrix", "belt", "gear", "uncommon", 1, 1, 2, "Portal Belt", { trigger: "worn", aim: "ally", abilities: { warp: 1 }, effect: "Gives +2 Power and {warp}." });
third("vitrix", "ray", "monster", "uncommon", 3, 2, 4, "Umbrella Ray", { trigger: "attacking", effect: "Give all your monsters there {shield}." });
third("vitrix", "tide", "trick", "uncommon", 2, 2, 0, "High Tide", { trigger: "played", aim: "moon", effect: "Send all enemies on 1 moon to their dock." });
third("vitrix", "manta", "monster", "rare", 4, 3, 6, "Gravity Manta", { abilities: { warp: 1 }, trigger: "attacking", effect: "Send the strongest enemy there to its dock and {pin} it." });
third("vitrix", "null", "trick", "rare", 1, 2, 0, "Null Signal", { trigger: "played", showdown: true, effect: "Stop the enemy Trick it answers and put that card in your hand." });

// Violet bargains: monsters that come back as something else, and energy out of losses
third("nocthra", "slime", "monster", "common", 1, 1, 2, "Ink Slime", { trigger: "destroyed", effect: "Put 1 Inkling in your dock." });
third("nocthra", "hedgehog", "monster", "common", 2, 1, 4, "Hex Hedgehog", { trigger: "recycling", effect: "Give the strongest enemy {weaken:1}." });
third("nocthra", "jackal", "monster", "common", 3, 1, 4, "Dusk Jackal", { abilities: { shell: 2 }, trigger: "killing", effect: "Draw 1 card." });
third("nocthra", "bargain", "trick", "common", 1, 1, 0, "Dark Bargain", { trigger: "played", aim: "ally", showdown: true, effect: "Destroy 1 of your monsters. Deal its Power as damage to the strongest enemy." });
third("nocthra", "creep", "trick", "common", 2, 2, 0, "Creeping Dark", { trigger: "played", aim: "moon", showdown: true, effect: "Give all enemies on 1 moon {weaken:2}." });
third("nocthra", "spider", "monster", "uncommon", 4, 2, 4, "Puppet Spider", { trigger: "played", effect: "Take the weakest enemy into your dock." });
third("nocthra", "pact", "trick", "uncommon", 1, 1, 0, "Eclipse Pact", { trigger: "played", aim: "ally", effect: "Destroy 1 of your monsters. Gain energy equal to its Power." });
third("nocthra", "moose", "monster", "uncommon", 3, 2, 5, "Mourning Moose", { trigger: "mourning", effect: "Give the strongest enemy {weaken:2}." });
third("nocthra", "empress", "monster", "rare", 4, 2, 6, "Midnight Empress", { trigger: "mourning", effect: "Put 1 Inkling in your dock." });
third("nocthra", "eclipse", "trick", "rare", 3, 3, 0, "Total Eclipse", { trigger: "played", effect: "Destroy all monsters but the strongest one of each player." });

export const CARDS: Record<string, Card> = Object.fromEntries(list.map((card) => [card.id, card]));

/** Less energy than this, and no Trick can be played in a showdown. */
export const CHEAPEST_RESPONSE = Math.min(...list.filter((card) => card.showdown).map((card) => card.cost));

/** A card's planet color. Café cards have the lamp's. */
export const colorOf = (card: Card) => (card.planet ? PLANETS[card.planet].color : 0xffb866);
