import { Container, Graphics, Rectangle, type Text } from "pixi.js";
import { CARDS, CENTURIES, KEYWORDS, PLANETS, PLANET_IDS, TRIGGERS, keywordTerm, keywordsOn, type Card, type Century, totalCost, type Keyword, type PlanetId, type Term, type Trigger } from "../shared/cards.js";
import { COPIES, DECK_MAX, DECK_MIN, autoDeck, autoEnergy, bestCopy, buyPrice, changeEnergy, copiesIn, freshProfile, isEnergy, isLent, mainPlanets, planetsOf, sellPrice, sellable, spares, whyNotAdd, whyNotDeck, type OwnProfile } from "../shared/collection.js";
import { GRADING_FEE, TOP_GRADE, gradeName, readWare, type Copy } from "../shared/grading.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt, type CardView } from "./cardArt.js";
import { drawPlanet } from "./menu.js";
import { audio } from "./sound.js";
import { COLORS, explainText, label, term, termTags } from "./theme.js";
import { Button } from "./widgets.js";

type CardTab = "mine" | "energy" | "shop" | "new" | "cafe" | PlanetId;
type Tab = CardTab | "words";
/** Reading or building the deck, buying and selling at the cashier, or having cards graded. */
type Mode = "deck" | "trade" | "grade";
/** The first is "shop" at the cashier, and "new" where cards are graded: all that have no grade yet. */
const TABS: CardTab[] = ["mine", "energy", ...PLANET_IDS, "cafe"];
const RARITIES = ["super", "rare", "uncommon", "common"];
/** One picture in the grid: a card with the best copy you have of it, one of your copies, or one kind the cashier has. */
interface Item { key: string; card: Card; copy: Copy | null; }
/** What the glossary lists, each with a card that has it: every keyword, then when effects happen. */
const GLOSSARY: { term: Term; example: Card; keyword: boolean }[] = [
  ...(Object.keys(KEYWORDS) as Keyword[]).map((id) => ({
    term: keywordTerm(id), keyword: true, example: Object.values(CARDS).find((card) => keywordsOn(card).some(([keyword]) => keyword === id)),
  })),
  ...(Object.keys(TRIGGERS) as Trigger[]).map((id) => ({
    term: TRIGGERS[id], keyword: false, example: Object.values(CARDS).find((card) => card.trigger === id),
  })),
].filter(({ example }) => example);
const NAME_WIDTH = 146;
const EDGE = 24;
const SIDE = 276;
const BIG = 0.72;
/** The most cards on a page, so they stay readable. */
const PER_PAGE = 18, PER_NARROW_PAGE = 12;
const TYPES = ["monster", "trick", "gear", "energy"];

/** A small switch: one of a row is on. */
function createChip(text: string, color: number, onPick: () => void, icon?: (g: Graphics) => void) {
  const root = new Container({ eventMode: "static", cursor: "pointer" });
  const back = new Graphics();
  const picture = new Graphics();
  const name = label(text, 17, { fontWeight: "800" });
  name.anchor.set(0.5);
  icon?.(picture);
  root.addChild(back, picture, name);
  let hovered = false, on = false, width = 0;
  const height = icon ? 46 : 36;
  function redraw() {
    back.clear().roundRect(0, 0, width, height, height * 0.36)
      .fill({ color: on ? color : hovered ? 0x3a2c50 : 0x2a2040, alpha: on ? 0.32 : 0.9 })
      .stroke({ width: on ? 3 : 2, color: on ? color : COLORS.line });
    name.style.fill = on || hovered ? COLORS.text : COLORS.muted;
  }
  root.on("pointerover", () => { hovered = true; redraw(); });
  root.on("pointerout", () => { hovered = false; redraw(); });
  root.on("pointertap", () => { audio.play("click"); onPick(); });
  return {
    root,
    set(selected: boolean) { on = selected; redraw(); },
    place(x: number, y: number, w: number) {
      width = w;
      root.position.set(x, y);
      const inset = icon ? 32 : 0;
      name.scale.set(1);
      name.scale.set(Math.min(1, (w - inset - 18) / name.width));
      const total = name.width + inset;
      picture.position.set((w - total) / 2 + 10, height / 2);
      name.position.set((w + inset) / 2, height / 2);
      redraw();
    },
  };
}

function tabIcon(tab: CardTab) {
  return (g: Graphics) => {
    if (tab === "mine") {
      g.roundRect(-9, -9, 12, 17, 3).fill(0x1f8f86).roundRect(-3, -7, 12, 17, 3).fill(COLORS.teal);
    } else if (tab === "energy") {
      drawPlanet(g, "cindra", -6, -4, 5, 1); drawPlanet(g, "mosshara", 6, -4, 5, 1); g.circle(0, 6, 5).fill(COLORS.lamp);
    } else if (tab === "shop") {
      g.circle(0, 1, 10).fill(0x9a6230).circle(0, 0, 9).fill(COLORS.lamp).star(0, 0, 5, 5, 2.5).fill(0x9a6230);
    } else if (tab === "new") {
      g.circle(-2, -2, 8).stroke({ width: 3.5, color: COLORS.teal }).moveTo(4, 4).lineTo(10, 10).stroke({ width: 4.5, color: COLORS.teal, cap: "round" });
    } else if (tab === "cafe") {
      g.circle(7, 1, 5).stroke({ width: 3, color: COLORS.text }).roundRect(-9, -7, 16, 16, 4).fill(COLORS.text).ellipse(-1, -5, 6, 2).fill(0x4a2a1c);
    } else {
      drawPlanet(g, tab, 0, 0, 9, 1.5);
    }
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export interface DeckActions {
  /** A finished deck to play with from now on. */
  save(deck: string[]): void;
  /** The energy deck, always a full one. */
  saveEnergy(energy: string[]): void;
  /** One of a kind the cashier has, by its `wareKey`. */
  buy(ware: string): void;
  sell(card: string, ids: number[]): void;
  grade(card: string, id: number): void;
  say(text: string, color: number): void;
}

/**
 * Your deck and your collection: the cards of each planet and the café, with how many you own, filtered by century.
 * It has the glossary of keywords too.
 * At the cashier it's where single cards are bought and sold, and at the grading counter where one is picked. There
 * each of your copies has its own place, because no two are in the same shape.
 * On the café floor you build your deck here. During a match, or while watching one, it's only for reading.
 */
export function createDeckView(art: CardArt, actions: DeckActions) {
  const root = new Container({ visible: false, eventMode: "static" });
  // nothing underneath may react
  root.on("pointerdown", (e) => e.stopPropagation());
  const dim = new Graphics();
  const page = new Container();
  const back = new Graphics();
  const title = label("", 28, { fontWeight: "900" });
  const summary = label("", 16, { fill: COLORS.muted });
  const empty = label("No cards from this century here yet", 20, { fill: COLORS.muted });
  empty.anchor.set(0.5);
  const grid = new Container();
  const glossary = new Container();
  const words = GLOSSARY.map(({ term, example, keyword }) => {
    const row = new Container({ eventMode: "static", cursor: "pointer" });
    const back = new Graphics();
    const name = label(term.name, 17, { fontWeight: "800", fill: keyword ? COLORS.text : COLORS.lamp });
    name.anchor.set(0, 0.5);
    const text = label(term.meaning, 16, { fontWeight: "600", wordWrap: true, lineHeight: 21 });
    text.anchor.set(0, 0.5);
    row.addChild(back, name, text);
    let width = 0, height = 0;
    function redraw() {
      back.clear().roundRect(0, 0, width, height, 14).fill({ color: selected?.key === example.id && reading === row ? 0x3a2c50 : 0x2a2040, alpha: 0.9 });
      if (keyword) { back.roundRect(8, height / 2 - 16, name.width + 24, 32, 11).fill(0x4a3a63).stroke({ width: 2, color: COLORS.lamp }); }
    }
    const show = () => { reading = row; read({ key: example.id, card: example, copy: null }); for (const word of words) { word.redraw(); } };
    row.on("pointerover", show);
    row.on("pointertap", show);
    glossary.addChild(row);
    return {
      row, keyword, show, redraw,
      /** Returns how tall it is. */
      place(x: number, y: number, w: number) {
        width = w;
        text.style.wordWrapWidth = w - NAME_WIDTH - 14;
        height = Math.max(44, text.height + 14);
        row.position.set(x, y);
        name.position.set(keyword ? 20 : 12, height / 2);
        text.position.set(NAME_WIDTH, height / 2);
        redraw();
        return height;
      },
    };
  });
  let reading: Container = null;

  // the card you're reading
  const big = art.view();
  big.scale.set(BIG);
  const facts = label("", 16, { fill: COLORS.lamp, fontWeight: "800", wordWrap: true, wordWrapWidth: SIDE });
  const meaning = label("", 15, { fontWeight: "600", wordWrap: true, wordWrapWidth: SIDE, lineHeight: 20, tagStyles: termTags(COLORS.lamp) });
  const status = label("", 18, { fontWeight: "800" });
  status.anchor.set(0.5);
  // changing the deck
  const tools = new Container();
  const less = new Button("−", 60, 44, "quiet", () => change(-1));
  const more = new Button("+", 60, 44, "quiet", () => change(1));
  const amount = label("", 17, { fontWeight: "800", align: "center" });
  amount.anchor.set(0.5);
  const buy = new Button("", SIDE, 44, "quiet", () => {
    // twice, because coins are gone for good
    if (confirmed(selected.key)) { audio.play("register"); actions.buy(selected.key); }
    refresh();
  });
  const sell = new Button("", SIDE, 44, "quiet", () => {
    // twice for one you may want to keep
    const { key, card, copy } = selected;
    if ((!copy.graded && profile.cards[card.id] > COPIES) || confirmed(key)) { audio.play("register"); actions.sell(card.id, [copy.id]); }
    refresh();
  });
  const sellSpares = new Button("", SIDE, 44, "quiet", () => {
    if (confirmed("spares")) { audio.play("register"); actions.sell(selected.card.id, spares(profile, selected.card.id).map(({ id }) => id)); }
    refresh();
  });
  const grade = new Button("", SIDE, 44, "quiet", () => { audio.play("gradeStamp"); actions.grade(selected.card.id, selected.copy.id); });
  const auto = new Button("Build it for me", 172, 44, "quiet", () => (tab === "energy" ? editEnergy(autoEnergy(profile.deck, profile.cards)) : edit(autoDeck(profile.cards, mainPlanets(profile.cards, draft)))));
  const clear = new Button("Clear", 96, 44, "quiet", () => edit([]));
  tools.addChild(less, more, amount, sell, sellSpares, buy, grade, auto, clear);
  const refusal = label("", 15, { fill: COLORS.danger, align: "center", wordWrap: true, wordWrapWidth: SIDE });
  refusal.anchor.set(0.5, 1);
  const done = new Button("Done", SIDE, 58, "primary", hide);

  let tab: Tab = "mine";
  let century: Century | null = null;
  let profile: OwnProfile = { ...freshProfile(), account: null, discord: null };
  /** The deck being built. It stays here, unsaved, while it can't be played yet. */
  let draft: string[] = [];
  let dirty = false;
  /** The deck of the match being played, or null outside of one. */
  let playing: string[] | null = null;
  /** The energy deck of that match. */
  let playingEnergy: string[] = [];
  let editable = false;
  let mode: Mode = "deck";
  /** What the cashier has, by `wareKey`. */
  let stock: Record<string, number> = {};
  /** What a second press on a button does, because it can't be undone. */
  let sure = "";
  function confirmed(what: string): boolean {
    const yes = sure === what;
    sure = yes ? "" : what;
    return yes;
  }
  let pile: number | null = null;
  /** The card shown large: the last one pointed at. It stays when the pointer leaves, so the gaps between cards don't make it flicker. */
  let selected: Item | null = null;
  /** At a counter, a click holds on to a copy, so passing over others on the way to the buttons doesn't sell or grade the wrong one. */
  let held = false;
  let size = { width: 1280, height: 720 };
  let cards: { item: Item; node: Container; sprite: CardView; blank: Graphics; glow: Graphics; hovered: boolean; scale: number; count: Text; badge: Graphics }[] = [];

  const tabs = (["shop", "new", ...TABS] as CardTab[]).map((id) => ({
    id,
    chip: createChip(id === "mine" ? "Your deck" : id === "shop" ? "For sale" : id === "new" ? "No grade" : id === "cafe" ? "Café" : id === "energy" ? "Energy" : PLANETS[id].name,
      id === "mine" || id === "new" ? COLORS.teal : id === "cafe" || id === "shop" || id === "energy" ? COLORS.lamp : PLANETS[id].color, () => open(id), tabIcon(id)),
  }));
  const wordsChip = createChip("Keywords", COLORS.lamp, () => { moments = false; open("words"); });
  /** Phones don't have the height for the whole glossary: there the triggers are a page of their own. */
  let moments = false;
  const momentsChip = createChip("Triggers", COLORS.lamp, () => { moments = true; open("words"); });
  const centuries = [null, ...CENTURIES].map((id) => ({
    id,
    chip: createChip(id === null ? "All centuries" : id.name.split(" ")[0], COLORS.lamp, () => { century = id?.id ?? null; sheet = 0; fill(); }),
  }));
  /** Which page of the open tab, when it has more cards than fit on one. */
  let sheet = 0;
  const nextPage = new Button("", 128, 38, "quiet", () => { audio.play("cardFlip"); sheet++; held = false; fill(); });
  page.addChild(back, ...tabs.map(({ chip }) => chip.root), title, summary, ...centuries.map(({ chip }) => chip.root), wordsChip.root, momentsChip.root, nextPage, empty, grid, glossary, big, facts, meaning, status, tools, refusal, done);
  root.addChild(dim, page);

  const deck = () => playing ?? draft;
  const energy = () => (playing ? playingEnergy : profile.energy);
  /** How many of a card are in the deck it goes in. */
  const usedOf = (card: Card) => copiesIn(isEnergy(card) ? energy() : deck(), card.id);
  /** The colors of your deck first, and the plainest of each first. */
  const energyOrder = (card: Card) => (planetsOf(playing ?? profile.deck).includes(card.planet) ? 0 : 100) + PLANET_IDS.indexOf(card.planet) * 10 - RARITIES.indexOf(card.rarity);
  const tabIds = (): CardTab[] => (mode === "trade" ? ["shop", ...TABS.slice(1)] : mode === "grade" ? ["new", ...TABS.slice(1)] : TABS);
  const sorted = (list: Card[]) => list.sort((a, b) => totalCost(a) - totalCost(b) || a.cost - b.cost || TYPES.indexOf(a.type) - TYPES.indexOf(b.type));

  /** Changes the deck being built, and saves it whenever it can be played. */
  function edit(next: string[]) {
    draft = next;
    dirty = whyNotDeck(draft, profile.cards) !== null;
    if (!dirty) { profile.deck = [...draft]; actions.save(draft); }
    refusal.text = "";
    if (tab === "mine") { fill(); } else { refresh(); }
  }
  function editEnergy(next: string[]) {
    profile.energy = next;
    actions.saveEnergy(next);
    refusal.text = "";
    refresh();
  }
  function refuse(reason: string) { refusal.text = reason; audio.play("error"); }
  function change(by: 1 | -1) {
    if (isEnergy(selected.card)) {
      const next = changeEnergy(profile.energy, selected.card.id, by, profile.deck, profile.cards);
      if (typeof next === "string") { refuse(next); } else { editEnergy(next); }
      return;
    }
    if (by > 0) {
      const reason = whyNotAdd(draft, selected.card.id, profile.cards);
      if (reason) { return refuse(reason); }
      edit([...draft, selected.card.id]);
    } else {
      const i = draft.lastIndexOf(selected.card.id);
      if (i !== -1) { edit(draft.filter((_, n) => n !== i)); }
    }
  }

  function open(next: Tab) {
    tab = next;
    sheet = 0;
    held = false;
    fill();
  }

  const inTab = (card: Card) => (tab === "energy" ? isEnergy(card) : tab === "cafe" ? !card.planet : card.planet === tab && !isEnergy(card));
  /** What's in the open tab, in order: the cards themselves, at a counter those in stock or each of your copies. */
  function find(): Item[] {
    if (tab === "words") { return []; }
    const shown = ({ century: from }: Card) => century === null || from === century;
    if (tab === "shop") {
      return Object.keys(stock).map((key) => ({ key, card: CARDS[readWare(key).card], copy: readWare(key).copy })).filter(({ card }) => shown(card))
        .sort((a, b) => buyPrice(b.card.id, b.copy) - buyPrice(a.card.id, a.copy) || (a.key < b.key ? -1 : 1));
    }
    const all = sorted((tab === "mine" ? [...new Set(deck())].map((id) => CARDS[id])
      : Object.values(CARDS).filter((card) => (tab === "new" || inTab(card)) && (mode === "deck" || profile.cards[card.id]))).filter(shown));
    if (tab === "energy") { all.sort((a, b) => energyOrder(a) - energyOrder(b)); }
    if (mode === "deck") { return all.map((card) => ({ key: card.id, card, copy: bestCopy(profile, card.id) })); }
    if (tab === "new") { all.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity)); }
    // copies without a grade are in no order that would give it away
    return all.flatMap((card) => [...profile.copies[card.id] ?? []].filter((copy) => tab !== "new" || !copy.graded)
      .sort((a, b) => Number(b.graded) - Number(a.graded) || (a.graded ? b.grade - a.grade : a.id - b.id))
      .map((copy) => ({ key: `${card.id}/${copy.id}`, card, copy })));
  }
  /** What the open tab shows, to fill it again only when that changed. */
  let listed = "";
  function update() {
    if (!root.visible) { return; }
    if (tab === "mine" || contents(find()) !== listed) { fill(); } else { refresh(); }
  }
  const contents = (items: Item[]) => items.map(({ key, copy }) => `${key}/${copy?.grade}/${copy?.graded}`).join();

  /** Shows the cards of the open tab. */
  function fill() {
    const found = find();
    listed = contents(found);
    const most = isNarrow() ? PER_NARROW_PAGE : PER_PAGE, pages = Math.max(1, Math.ceil(found.length / most));
    sheet %= pages;
    const list = found.slice(sheet * most, (sheet + 1) * most);
    nextPage.visible = pages > 1;
    nextPage.set(`Page ${sheet + 1} of ${pages} ›`);
    for (const { node } of cards) { node.destroy({ children: true }); }
    // what was there is gone, or graded now: go on with the one in its place
    const before = cards.findIndex(({ item }) => item.key === selected?.key);
    cards = list.map((item, i) => {
      const node = new Container({ eventMode: "static", cursor: "pointer", alpha: 0, hitArea: new Rectangle(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT) });
      const glow = new Graphics().roundRect(-CARD_WIDTH / 2 - 10, -CARD_HEIGHT / 2 - 10, CARD_WIDTH + 20, CARD_HEIGHT + 20, 32).fill(COLORS.lamp);
      const sprite = art.view();
      sprite.visible = false;
      const count = label("", 32, { fontWeight: "900" });
      count.anchor.set(0.5);
      const badge = new Graphics({ y: CARD_HEIGHT / 2 + 10 });
      count.y = badge.y;
      const blank = new Graphics().roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24).fill(0x2a2040);
      node.addChild(glow, blank, sprite, badge, count);
      const entry = { item, node, sprite, blank, glow, count, badge, hovered: false, scale: 0.8 - i * 0.02 };
      node.on("pointerover", () => { entry.hovered = true; if (!held) { read(item); } });
      node.on("pointerout", () => { entry.hovered = false; });
      node.on("pointertap", () => { audio.play("cardFlip"); held = mode !== "deck"; read(item); });
      grid.addChild(node);
      return entry;
    });
    glossary.visible = tab === "words";
    empty.visible = list.length === 0 && tab !== "words";
    empty.text = tab === "mine" && deck().length === 0 ? (profile.starter ? "An empty deck. Add cards from the other tabs" : "Your free starter deck is waiting at the cashier")
      : century !== null ? "No cards from this century here yet"
      : tab === "shop" ? "No single cards right now. The cashier sells what players sell him" : tab === "new" ? "All your cards have a grade" : "You have none of these";
    title.style.fill = tab === "cafe" || tab === "energy" || tab === "words" || tab === "shop" ? COLORS.lamp : tab === "mine" || tab === "new" ? COLORS.teal : PLANETS[tab].color;
    for (const { id, chip } of tabs) { chip.set(id === tab); }
    for (const { id, chip } of centuries) { chip.set((id?.id ?? null) === century); }
    if (tab === "words") { words[0].show(); } else { read(list.find(({ key }) => key === selected?.key) ?? list[Math.max(0, Math.min(before, list.length - 1))] ?? null); }
    refresh();
    layout(size.width, size.height);
  }

  /** Everything that depends on what you own and what's in the deck. */
  function refresh() {
    const all = deck();
    const names = planetsOf(all).map((id) => PLANETS[id].name).join(" + ");
    if (tab === "mine") {
      const total = (type: string) => all.filter((id) => CARDS[id].type === type).length;
      title.text = !all.length ? "Your deck" : playing ? names : `${names || "Café"} · ${all.length} cards`;
      summary.text = all.length === 0 ? "" : !playing && all.length < DECK_MIN ? `${plural(DECK_MIN - all.length, "card")} to go. A deck has ${DECK_MIN} to ${DECK_MAX}`
        : [...(playing ? [plural(all.length, "card")] : []), plural(total("monster"), "monster"), plural(total("trick"), "Trick"), `${total("gear")} Gear`, ...(pile !== null ? [`${pile} left to draw`] : [])].join(" · ");
      summary.style.fill = !playing && all.length > 0 && all.length < DECK_MIN ? COLORS.danger : COLORS.muted;
    } else if (tab === "words") {
      title.text = "Keywords";
      summary.text = "X is the number on the card";
      summary.style.fill = COLORS.muted;
    } else if (mode === "grade") {
      title.text = tab === "new" ? "Card grading" : tab === "cafe" ? "Your café cards" : tab === "energy" ? "Your energy cards" : `Your ${PLANETS[tab as PlanetId].name} cards`;
      summary.text = `${plural(profile.coins, "coin")} · Click the one to grade`;
      summary.style.fill = COLORS.muted;
    } else if (mode === "trade") {
      const total = Object.values(stock).reduce((sum, count) => sum + count, 0);
      title.text = tab === "shop" ? "Single cards" : tab === "cafe" ? "Your café cards" : tab === "energy" ? "Your energy cards" : `Your ${PLANETS[tab as PlanetId].name} cards`;
      summary.text = `${plural(profile.coins, "coin")} · ${tab === "shop" ? `${plural(total, "card")} sold by players` : "Click the one to sell"}`;
      summary.style.fill = COLORS.muted;
    } else if (tab === "energy") {
      title.text = "Energy deck";
      const counts = planetsOf(playing ?? profile.deck).map((planet) => `${energy().filter((id) => CARDS[id].planet === planet).length} ${PLANETS[planet].name}`);
      summary.text = counts.length ? `${counts.join(" + ")} · 2 flip each turn` : "It comes with your first deck";
      summary.style.fill = COLORS.muted;
    } else {
      const here = Object.values(CARDS).filter(inTab);
      title.text = tab === "cafe" ? "Café cards" : PLANETS[tab as PlanetId].name;
      summary.text = `${here.filter((card) => profile.cards[card.id]).length} of ${here.length} found${editable ? ` · Deck ${all.length} of ${DECK_MIN}–${DECK_MAX}` : ""}`;
      summary.style.fill = COLORS.muted;
    }
    for (const { item: { key, card, copy }, count, badge, sprite } of cards) {
      const own = profile.cards[card.id] ?? 0, used = usedOf(card), missing = mode === "deck" && tab !== "mine" && !own && !isLent(card);
      count.text = tab === "shop" ? `${(stock[key] ?? 0) > 1 ? `${stock[key]} × ` : ""}${buyPrice(card.id, copy)} coins` : mode === "trade" ? (sellable(profile, card.id) ? `+${sellPrice(card.id, copy)}` : "In deck")
        : mode === "grade" ? (copy.graded ? gradeName(copy.grade) : "No grade") : tab === "mine" ? `×${used}` : missing ? "Not yet" : isLent(card) || (playing && isEnergy(card)) ? `×${used}` : editable ? `${used} of ${own}` : `×${own}`;
      const width = Math.max(76, count.width + 36);
      badge.clear().roundRect(-width / 2, -23, width, 46, 23).fill(COLORS.panel).stroke({ width: 4, color: missing ? COLORS.line : mode === "deck" && used ? COLORS.teal : mode === "grade" && !copy.graded ? COLORS.line : COLORS.lamp });
      count.style.fill = missing ? COLORS.muted : COLORS.text;
      sprite.tint = missing ? 0x6a6078 : 0xffffff;
    }

    tools.visible = editable && profile.starter && tab !== "words";
    const { card, copy } = selected ?? { card: null, copy: null };
    const own = card ? profile.cards[card.id] ?? 0 : 0;
    less.visible = more.visible = amount.visible = !!card && mode === "deck";
    buy.visible = !!copy && tab === "shop";
    sell.visible = !!copy && mode === "trade" && tab !== "shop";
    grade.visible = !!copy && mode === "grade";
    const extra = sell.visible ? spares(profile, card.id) : [];
    sellSpares.visible = extra.length > 1;
    if (card && mode === "deck") {
      const used = usedOf(card), lent = isLent(card);
      amount.text = lent ? `${used} in deck\nThe café lends it` : own ? `${used} in deck\nof ${own} owned` : "Not found yet";
      less.set("−", used > 0);
      more.set("+", lent || used < own);
    }
    if (buy.visible) {
      const price = buyPrice(card.id, copy), left = stock[selected.key] ?? 0;
      buy.set(!left ? "Just sold" : profile.coins < price ? `1 of ${left} costs ${price} coins` : sure === selected.key ? `Pay ${price} coins?` : `Buy 1 of ${left} for ${price} coins`, left > 0 && profile.coins >= price);
    }
    if (sell.visible) {
      const free = sellable(profile, card.id) > 0, pays = sellPrice(card.id, copy);
      sell.set(!free ? "Yours is in your deck" : sure === selected.key ? `Sell it for ${pays} coins?` : `Sell this one for ${pays} coins`, free);
      const all = extra.reduce((sum, other) => sum + sellPrice(card.id, other), 0);
      sellSpares.set(sure === "spares" ? `Sell the ${extra.length} most worn?` : `Sell ${extra.length} spares for ${all} coins`);
    }
    if (grade.visible) {
      const fee = GRADING_FEE[card.rarity];
      grade.set(copy.graded ? "This grade stays forever" : profile.coins < fee ? `Grading costs ${fee} coins` : `Grade it for ${fee} coins`, !copy.graded && profile.coins >= fee);
    }
    auto.visible = tab === "mine" || (tab === "energy" && mode === "deck");
    clear.visible = tab === "mine";
  }

  /** What to know before paying for a grade: it's all about how the card looks. */
  function gradingHelp({ card, copy }: Item): string {
    if (copy.graded) { return `${term(`Grade ${copy.grade}:`)} ${gradeName(copy.grade)}. The cashier pays ${sellPrice(card.id, copy)} coins.`; }
    const worth = [4, 6, 8, 9, TOP_GRADE].map((grade) => `${term(`${grade}:`)} ${sellPrice(card.id, { ...copy, grade, graded: true })}`).join(" · ");
    return `Look for wear: a clean card gets a high grade. It may come back better, never worse.\nSells for ${sellPrice(card.id, copy)} now. With a grade of\n${worth}`;
  }


  function read(item: Item | null) {
    if (selected?.key !== item?.key) { refusal.text = ""; sure = ""; }
    selected = item;
    big.visible = facts.visible = meaning.visible = !!item;
    if (item) {
      const { card, copy } = item;
      big.show(card.id, copy);
      big.scale.set(copy?.graded ? 0.66 : BIG); // its case takes some room
      const rarity = card.rarity === "super" ? "Super rare" : card.rarity[0].toUpperCase() + card.rarity.slice(1);
      facts.text = `${rarity} · ${mode === "deck" || !copy ? CENTURIES.find((c) => c.id === card.century).name : copy.graded ? `Grade ${copy.grade}, ${gradeName(copy.grade)}` : "No grade yet"}`;
      meaning.text = mode === "grade" && copy ? gradingHelp(item) : explainText(card);
    }
    refresh();
  }

  const isNarrow = () => size.width / Math.min(1, size.height / 700) < 1000;

  function layout(w: number, h: number) {
    const was = isNarrow();
    size = { width: w, height: h };
    if (!root.visible) { return; }
    if (was !== isNarrow()) { return fill(); } // another number of cards per page
    dim.clear().rect(0, 0, w, h).fill({ color: COLORS.space, alpha: 0.78 });
    const fit = Math.min(1, h / 700);
    const narrow = isNarrow();
    const width = Math.min(w / fit - 24, 1300), height = Math.min(h / fit - 24, narrow ? 1400 : 860);
    page.scale.set(fit);
    page.position.set((w - width * fit) / 2, (h - height * fit) / 2);
    back.clear().roundRect(0, 0, width, height, 24).fill({ color: COLORS.panel, alpha: 0.98 }).stroke({ width: 2, color: COLORS.line });

    const area = narrow ? width - EDGE * 2 : width - SIDE - EDGE * 3;
    const perRow = narrow ? 4 : TABS.length;
    const tabWidth = (area - (perRow - 1) * 8) / perRow;
    for (const { id, chip } of tabs) { chip.root.visible = tabIds().includes(id); }
    tabs.filter(({ id }) => tabIds().includes(id)).forEach(({ chip }, i) => chip.place(EDGE + (i % perRow) * (tabWidth + 8), 20 + Math.floor(i / perRow) * 54, tabWidth));
    let y = narrow ? 134 : 82;
    title.position.set(EDGE, y);
    summary.position.set(EDGE, y + 37);
    if (narrow) { y += 72; }
    let x = EDGE + area;
    for (const { id, chip } of [...centuries].reverse()) {
      const chipWidth = id === null ? 126 : 54;
      x -= chipWidth;
      chip.place(x, y + (narrow ? 0 : 10), chipWidth);
      x -= 8;
    }
    for (const { chip } of centuries) { chip.root.visible = tab !== "words"; }
    momentsChip.root.visible = narrow && tab === "words";
    wordsChip.set(tab === "words" && !(narrow && moments));
    momentsChip.set(moments);
    momentsChip.place(EDGE + 118, y, 110);
    if (narrow) { wordsChip.place(EDGE, y, 110); } else { wordsChip.place(tab === "words" ? EDGE + area - 110 : x - 126, y + 10, 110); }
    y += narrow ? 52 : 74;

    // as large as the cards can be with all of them in view
    const foot = nextPage.visible ? 50 : 0;
    const bottom = (narrow ? height - CARD_HEIGHT * BIG - EDGE * 2 : height - EDGE) - foot;
    nextPage.position.set(EDGE + (area - 128) / 2, bottom + 12);
    const gap = 20, room = bottom - y - 14;
    let columns = 1, scale = 0;
    for (let n = 1; n <= cards.length; n++) {
      const rows = Math.ceil(cards.length / n);
      const s = Math.min(0.62, (area - (n - 1) * gap) / n / CARD_WIDTH, (room - (rows - 1) * gap) / rows / CARD_HEIGHT);
      if (s > scale + 0.001) { scale = s; columns = n; }
    }
    const stepX = CARD_WIDTH * scale + gap, stepY = CARD_HEIGHT * scale + gap;
    grid.scale.set(scale);
    grid.position.set(EDGE + (area - columns * stepX + gap) / 2 + (CARD_WIDTH * scale) / 2, y + (CARD_HEIGHT * scale) / 2);
    cards.forEach(({ node }, i) => node.position.set(((i % columns) * stepX) / scale, (Math.floor(i / columns) * stepY) / scale));
    empty.position.set(EDGE + area / 2, y + room / 2);

    if (tab === "words") {
      // two columns where they fit, and smaller on phones, which show no card here
      big.visible = facts.visible = meaning.visible = !narrow;
      const tall = height - EDGE - (narrow ? 58 + 44 : 0) - y;
      const split = area > 640;
      const shown = words.filter(({ row, keyword }) => (row.visible = !narrow || keyword !== moments));
      for (let s = 1; s > 0.5; s -= 0.05) {
        const columnWidth = split ? (area / s - 16) / 2 : area / s;
        const ends = [0, 0];
        for (const word of shown) {
          const column = split && !word.keyword ? 1 : 0;
          ends[column] += word.place(column * (columnWidth + 16), ends[column], columnWidth) + 6;
        }
        glossary.scale.set(s);
        glossary.position.set(EDGE, y);
        if (Math.max(...ends) * s <= tall) { break; }
      }
    }

    const left = narrow ? EDGE : width - EDGE - SIDE;
    const top = narrow ? bottom + foot + EDGE : 20;
    big.position.set(left + (narrow ? CARD_WIDTH * BIG : SIDE) / 2, top + (CARD_HEIGHT * BIG) / 2);
    const column = narrow ? width - EDGE - SIDE : left;
    facts.position.set(column, narrow ? top : top + CARD_HEIGHT * BIG + 12);
    meaning.position.set(column, facts.y + 28);
    done.position.set(column, height - EDGE - 58);
    tools.position.set(column, done.y - 108);
    more.x = SIDE - 60;
    amount.position.set(SIDE / 2, 22);
    buy.y = sell.y = grade.y = auto.y = clear.y = 54;
    clear.x = SIDE - 96;
    refusal.position.set(column + SIDE / 2, done.y - 112);
    status.position.set(column + SIDE / 2, done.y - 26);
  }

  function hide() {
    if (!root.visible) { return; }
    root.visible = false;
    if (editable && mode === "deck" && dirty && draft.length) { actions.say(`Your deck has ${draft.length} cards and needs ${DECK_MIN}. You still play with your last one`, COLORS.danger); }
  }

  return {
    root,
    isOpen: () => root.visible,
    setProfile(next: OwnProfile) {
      if (next.account !== profile.account || next.discord !== profile.discord) { dirty = false; }
      profile = next;
      if (!dirty) { draft = [...profile.deck]; }
      update();
    },
    /** What the cashier has. */
    setStock(next: Record<string, number>) {
      stock = next;
      if (mode === "trade") { update(); }
    },
    /** Reads the deck of the match being played, with `left` cards still to be drawn. Without one it's for building, or for what's done at a counter. */
    show(match: { deck: string[]; left: number; energy: string[] } | null, next: Mode = "deck") {
      root.visible = true;
      mode = next;
      playing = match?.deck ?? null;
      playingEnergy = match?.energy ?? [];
      const left = pile = match?.left ?? null;
      editable = match === null;
      refusal.text = sure = "";
      done.set(left === null ? "Done" : "Back to the table");
      status.text = "";
      century = null;
      selected = null;
      open(tabIds()[0]);
    },
    hide,
    /** The next tab to the left or right. */
    turn(by: number) {
      const all: Tab[] = [...tabIds(), "words"];
      open(all[(all.indexOf(tab) + by + all.length) % all.length]);
    },
    /** Whose turn it is, so reading during a match doesn't cost you yours. */
    setStatus(text: string, color: number) {
      status.text = text;
      status.style.fill = color;
    },
    layout,
    tick(dt: number) {
      if (!root.visible) { return; }
      // card pictures are drawn the first time they're needed: one per frame, so opening never stalls
      let drawn = false;
      for (const { item: { card, copy }, sprite, blank } of cards) {
        if (sprite.visible || (drawn && !art.has(card.id))) { continue; }
        drawn ||= !art.has(card.id);
        sprite.show(card.id, copy);
        sprite.visible = true;
        blank.visible = false; // it would stick out behind a leaning card
      }
      const ease = 1 - Math.exp(-14 * dt);
      for (const entry of cards) {
        const { node, glow, hovered, item } = entry;
        glow.visible = item.key === selected?.key;
        entry.scale += ((hovered ? 1.05 : 1) - entry.scale) * ease;
        node.scale.set(entry.scale);
        node.alpha += (1 - node.alpha) * ease;
      }
    },
  };
}
