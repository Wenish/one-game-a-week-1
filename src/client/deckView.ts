import { Container, Graphics, Rectangle, type Text } from "pixi.js";
import { CARDS, CENTURIES, KEYWORDS, PLANETS, PLANET_IDS, TRIGGERS, keywordTerm, keywordsOn, type Card, type Century, totalCost, type Keyword, type PlanetId, type Term, type Trigger } from "../shared/cards.js";
import { CARD_PRICE, COPIES, DECK_MAX, DECK_MIN, SELL_COINS, autoDeck, copiesIn, freshProfile, mainPlanets, planetsOf, sellable, whyNotAdd, whyNotDeck, type OwnProfile } from "../shared/collection.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt, type CardView } from "./cardArt.js";
import { drawPlanet } from "./menu.js";
import { COLORS, explainText, label, termTags } from "./theme.js";
import { Button } from "./widgets.js";

type CardTab = "mine" | "shop" | "cafe" | PlanetId;
type Tab = CardTab | "words";
/** The first is "shop" at the cashier. */
const TABS: CardTab[] = ["mine", ...PLANET_IDS, "cafe"];
const RARITIES = ["super", "rare", "uncommon", "common"];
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
const TYPES = ["monster", "trick", "gear"];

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
  root.on("pointertap", onPick);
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
    } else if (tab === "shop") {
      g.circle(0, 1, 10).fill(0x9a6230).circle(0, 0, 9).fill(COLORS.lamp).star(0, 0, 5, 5, 2.5).fill(0x9a6230);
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
  buy(card: string): void;
  sell(card: string, count: number): void;
  say(text: string, color: number): void;
}

/**
 * Your deck and your collection: the cards of each planet and the café, with how many you own, filtered by century.
 * It has the glossary of keywords too.
 * At the cashier it's where single cards are bought and sold.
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
      back.clear().roundRect(0, 0, width, height, 14).fill({ color: selected === example.id && reading === row ? 0x3a2c50 : 0x2a2040, alpha: 0.9 });
      if (keyword) { back.roundRect(8, height / 2 - 16, name.width + 24, 32, 11).fill(0x4a3a63).stroke({ width: 2, color: COLORS.lamp }); }
    }
    const show = () => { reading = row; read(example.id); for (const word of words) { word.redraw(); } };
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
    if (sure === selected) { sure = ""; actions.buy(selected); } else { sure = selected; }
    refresh();
  });
  const sell = new Button("", SIDE, 44, "quiet", () => {
    // twice for one you may want to play
    const key = `sell/${selected}`;
    if (sure === key || (profile.cards[selected] ?? 0) > COPIES) { sure = ""; actions.sell(selected, 1); } else { sure = key; }
    refresh();
  });
  const sellSpares = new Button("", (SIDE - 8) / 2, 44, "quiet", () => actions.sell(selected, profile.cards[selected] - COPIES));
  sellSpares.x = (SIDE + 8) / 2;
  const auto = new Button("Build it for me", 172, 44, "quiet", () => edit(autoDeck(profile.cards, mainPlanets(profile.cards, draft))));
  const clear = new Button("Clear", 96, 44, "quiet", () => edit([]));
  tools.addChild(less, more, amount, sell, sellSpares, buy, auto, clear);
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
  let editable = false;
  /** At the cashier, buying and selling, and what's in stock there. */
  let trading = false;
  let stock: Record<string, number> = {};
  /** The card that a second press on Buy pays for, or on Sell with "sell/" before it. */
  let sure = "";
  let pile: number | null = null;
  /** The card shown large, and the one clicked last: pointing at others only shows them for a moment. */
  let selected = "", pinned = "";
  let size = { width: 1280, height: 720 };
  let cards: { card: Card; node: Container; sprite: CardView; blank: Graphics; glow: Graphics; hovered: boolean; scale: number; count: Text; badge: Graphics }[] = [];

  const tabs = (["shop", ...TABS] as CardTab[]).map((id) => ({
    id,
    chip: createChip(id === "mine" ? "Your deck" : id === "shop" ? "For sale" : id === "cafe" ? "Café" : PLANETS[id].name,
      id === "mine" ? COLORS.teal : id === "cafe" || id === "shop" ? COLORS.lamp : PLANETS[id].color, () => open(id), tabIcon(id)),
  }));
  const wordsChip = createChip("Keywords", COLORS.lamp, () => { moments = false; open("words"); });
  /** Phones don't have the height for the whole glossary: there the triggers are a page of their own. */
  let moments = false;
  const momentsChip = createChip("Triggers", COLORS.lamp, () => { moments = true; open("words"); });
  const centuries = [null, ...CENTURIES].map((id) => ({
    id,
    chip: createChip(id === null ? "All" : id.name, COLORS.lamp, () => { century = id?.id ?? null; sheet = 0; fill(); }),
  }));
  /** Which page of the open tab, when it has more cards than fit on one. */
  let sheet = 0;
  const nextPage = new Button("", 128, 38, "quiet", () => { sheet++; fill(); });
  page.addChild(back, ...tabs.map(({ chip }) => chip.root), title, summary, ...centuries.map(({ chip }) => chip.root), wordsChip.root, momentsChip.root, nextPage, empty, grid, glossary, big, facts, meaning, status, tools, refusal, done);
  root.addChild(dim, page);

  const deck = () => playing ?? draft;
  const tabIds = (): CardTab[] => (trading ? ["shop", ...TABS.slice(1)] : TABS);
  const sorted = (list: Card[]) => list.sort((a, b) => totalCost(a) - totalCost(b) || a.cost - b.cost || TYPES.indexOf(a.type) - TYPES.indexOf(b.type));

  /** Changes the deck being built, and saves it whenever it can be played. */
  function edit(next: string[]) {
    draft = next;
    dirty = whyNotDeck(draft, profile.cards) !== null;
    if (!dirty) { profile.deck = [...draft]; actions.save(draft); }
    refusal.text = "";
    if (tab === "mine") { fill(); } else { refresh(); }
  }
  function change(by: number) {
    if (by > 0) {
      const reason = whyNotAdd(draft, selected, profile.cards);
      if (reason) { refusal.text = reason; return; }
      edit([...draft, selected]);
    } else {
      const i = draft.lastIndexOf(selected);
      if (i !== -1) { edit(draft.filter((_, n) => n !== i)); }
    }
  }

  function open(next: Tab) {
    tab = next;
    sheet = 0;
    fill();
  }

  /** The cards of the open tab, in order. At the cashier those in stock, and on the other tabs those you have. */
  function find(): Card[] {
    const all = tab === "words" ? [] : tab === "mine" ? [...new Set(deck())].map((id) => CARDS[id])
      : tab === "shop" ? Object.keys(stock).map((id) => CARDS[id])
      : Object.values(CARDS).filter((card) => (tab === "cafe" ? !card.planet : card.planet === tab) && (!trading || profile.cards[card.id]));
    const found = sorted(all.filter((card) => century === null || card.century === century));
    return tab === "shop" ? found.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity)) : found;
  }
  /** What the open tab shows, to fill it again only when that changed. */
  let listed = "";
  function update() {
    if (!root.visible) { return; }
    if (tab === "mine" || find().map((card) => card.id).join() !== listed) { fill(); } else { refresh(); }
  }

  /** Shows the cards of the open tab. */
  function fill() {
    const found = find();
    listed = found.map((card) => card.id).join();
    const most = isNarrow() ? PER_NARROW_PAGE : PER_PAGE, pages = Math.max(1, Math.ceil(found.length / most));
    sheet %= pages;
    const list = found.slice(sheet * most, (sheet + 1) * most);
    nextPage.visible = pages > 1;
    nextPage.set(`Page ${sheet + 1} of ${pages} ›`);
    for (const { node } of cards) { node.destroy({ children: true }); }
    cards = list.map((card, i) => {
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
      const entry = { card, node, sprite, blank, glow, count, badge, hovered: false, scale: 0.8 - i * 0.02 };
      node.on("pointerover", () => { entry.hovered = true; read(card.id); });
      node.on("pointerout", () => { entry.hovered = false; read(pinned); });
      node.on("pointertap", () => { pinned = card.id; read(card.id); });
      grid.addChild(node);
      return entry;
    });
    glossary.visible = tab === "words";
    empty.visible = list.length === 0 && tab !== "words";
    empty.text = tab === "mine" && deck().length === 0 ? (profile.starter ? "An empty deck. Add cards from the other tabs" : "Your free starter deck is waiting at the cashier")
      : century !== null ? "No cards from this century here yet"
      : tab === "shop" ? "No single cards right now. The cashier sells what players sell him" : "You have none of these to sell";
    title.style.fill = tab === "cafe" || tab === "words" || tab === "shop" ? COLORS.lamp : tab === "mine" ? COLORS.teal : PLANETS[tab].color;
    for (const { id, chip } of tabs) { chip.set(id === tab); }
    for (const { id, chip } of centuries) { chip.set((id?.id ?? null) === century); }
    if (tab === "words") { words[0].show(); } else if (!list.some((card) => card.id === pinned)) { pinned = list[0]?.id ?? ""; }
    if (tab !== "words") { read(pinned); }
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
    } else if (trading) {
      const total = Object.values(stock).reduce((sum, count) => sum + count, 0);
      title.text = tab === "shop" ? "Single cards" : tab === "cafe" ? "Your café cards" : `Your ${PLANETS[tab].name} cards`;
      summary.text = `${plural(profile.coins, "coin")} · ${tab === "shop" ? `${plural(total, "card")} sold by players` : "Pick one to sell"}`;
      summary.style.fill = COLORS.muted;
    } else {
      const here = Object.values(CARDS).filter((card) => (tab === "cafe" ? !card.planet : card.planet === tab));
      title.text = tab === "cafe" || tab === "shop" ? "Café cards" : PLANETS[tab].name;
      summary.text = `${here.filter((card) => profile.cards[card.id]).length} of ${here.length} found${editable ? ` · Deck ${all.length} of ${DECK_MIN}–${DECK_MAX}` : ""}`;
      summary.style.fill = COLORS.muted;
    }
    for (const { card, count, badge, sprite } of cards) {
      const own = profile.cards[card.id] ?? 0, used = copiesIn(all, card.id);
      count.text = tab === "shop" ? `${stock[card.id] ?? 0} left` : tab === "mine" ? `×${used}` : !own ? "Not yet" : editable && !trading ? `${used} of ${own}` : `×${own}`;
      const width = Math.max(76, count.width + 36);
      badge.clear().roundRect(-width / 2, -23, width, 46, 23).fill(COLORS.panel).stroke({ width: 4, color: tab === "shop" ? COLORS.lamp : tab !== "mine" && !own ? COLORS.line : used ? COLORS.teal : COLORS.lamp });
      count.style.fill = tab !== "mine" && tab !== "shop" && !own ? COLORS.muted : COLORS.text;
      sprite.tint = tab !== "mine" && tab !== "shop" && !own ? 0x6a6078 : 0xffffff;
    }

    tools.visible = editable && profile.starter && tab !== "words";
    const card = CARDS[selected];
    const own = card ? profile.cards[selected] ?? 0 : 0;
    less.visible = more.visible = amount.visible = !!card && !trading;
    sell.visible = buy.visible = !!card && trading;
    const spare = own - COPIES;
    sellSpares.visible = trading && spare > 1;
    if (card) {
      amount.text = own ? `${copiesIn(draft, selected)} in deck\nof ${own} owned` : "Not found yet";
      less.set("−", copiesIn(draft, selected) > 0);
      more.set("+", copiesIn(draft, selected) < own);
      const price = CARD_PRICE[card.rarity], pays = SELL_COINS[card.rarity], left = stock[selected] ?? 0;
      buy.set(!left ? "None in stock" : profile.coins < price ? `1 of ${left} costs ${price} coins` : sure === selected ? `Pay ${price} coins?` : `Buy 1 of ${left} for ${price} coins`, left > 0 && profile.coins >= price);
      sell.resize(sellSpares.visible ? (SIDE - 8) / 2 : SIDE);
      sell.set(!own ? "You have none to sell" : !sellable(profile, selected) ? "Yours is in your deck" : sellSpares.visible ? `Sell 1: +${pays}` : sure === `sell/${selected}` ? `Sell it for ${pays} coins?` : `Sell 1 of your ${own} for ${pays} coins`, sellable(profile, selected) > 0);
      sellSpares.set(`${spare} spares: +${pays * spare}`);
    }
    auto.visible = clear.visible = tab === "mine";
  }

  function read(id: string) {
    if (selected !== id) { refusal.text = ""; sure = ""; }
    selected = id;
    const card = CARDS[id];
    big.visible = facts.visible = meaning.visible = !!card;
    if (!card) { return; }
    big.show(id);
    const rarity = card.rarity === "super" ? "Super rare" : card.rarity[0].toUpperCase() + card.rarity.slice(1);
    facts.text = `${rarity} · ${CENTURIES.find((c) => c.id === card.century).name}`;
    meaning.text = explainText(card);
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
    const perRow = narrow ? 3 : TABS.length;
    const tabWidth = (area - (perRow - 1) * 8) / perRow;
    for (const { id, chip } of tabs) { chip.root.visible = tabIds().includes(id); }
    tabs.filter(({ id }) => tabIds().includes(id)).forEach(({ chip }, i) => chip.place(EDGE + (i % perRow) * (tabWidth + 8), 20 + Math.floor(i / perRow) * 54, tabWidth));
    let y = narrow ? 134 : 82;
    title.position.set(EDGE, y);
    summary.position.set(EDGE, y + 37);
    if (narrow) { y += 72; }
    let x = EDGE + area;
    for (const { id, chip } of [...centuries].reverse()) {
      const chipWidth = id === null ? 56 : narrow ? Math.min(116, (area - 56 - 110 - 8 * (CENTURIES.length + 1)) / CENTURIES.length) : 104;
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
    buy.y = auto.y = clear.y = 54;
    clear.x = SIDE - 96;
    refusal.position.set(column + SIDE / 2, done.y - 112);
    status.position.set(column + SIDE / 2, done.y - 26);
  }

  function hide() {
    if (!root.visible) { return; }
    root.visible = false;
    if (editable && !trading && dirty && draft.length) { actions.say(`Your deck has ${draft.length} cards and needs ${DECK_MIN}. You still play with your last one`, COLORS.danger); }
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
      if (trading) { update(); }
    },
    /** Reads the deck of the match being played, with `left` cards still to be drawn. Without one it's for building, or for trading at the cashier. */
    show(match: { deck: string[]; left: number } | null, atCashier = false) {
      root.visible = true;
      trading = atCashier;
      playing = match?.deck ?? null;
      const left = pile = match?.left ?? null;
      editable = match === null;
      refusal.text = sure = "";
      done.set(left === null ? "Done" : "Back to the table");
      status.text = "";
      century = null;
      open(trading ? "shop" : "mine");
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
      for (const { card, sprite, blank } of cards) {
        if (sprite.visible || (drawn && !art.has(card.id))) { continue; }
        drawn ||= !art.has(card.id);
        sprite.show(card.id);
        sprite.visible = true;
        blank.visible = false; // it would stick out behind a leaning card
      }
      const ease = 1 - Math.exp(-14 * dt);
      for (const entry of cards) {
        const { node, glow, hovered, card } = entry;
        glow.visible = card.id === selected;
        entry.scale += ((hovered ? 1.05 : 1) - entry.scale) * ease;
        node.scale.set(entry.scale);
        node.alpha += (1 - node.alpha) * ease;
      }
    },
  };
}
