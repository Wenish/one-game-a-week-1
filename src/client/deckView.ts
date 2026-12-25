import { Container, Graphics, Rectangle, type Text } from "pixi.js";
import { CARDS, CENTURIES, KEYWORDS, PLANETS, PLANET_IDS, TRIGGERS, keywordTerm, keywordsOn, type Card, type Century, totalCost, type Keyword, type PlanetId, type Term, type Trigger } from "../shared/cards.js";
import { matches, pageMarks, pagesFor } from "../shared/browse.js";
import { COPIES, DECK_MAX, DECK_MIN, autoDeck, autoEnergy, bestCopy, buyPrice, changeEnergy, copiesIn, freshProfile, isEnergy, isLent, mainPlanets, planetsOf, sellPrice, sellable, spares, whyNotAdd, whyNotDeck, type OwnProfile } from "../shared/collection.js";
import { GRADING_FEE, TOP_GRADE, gradeName, readWare, type Copy } from "../shared/grading.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt, type CardView } from "./cardArt.js";
import { drawPlanet } from "./menu.js";
import { inDiscord } from "./discord.js";
import { coveredTop, shapeOf, type Shape } from "./screen.js";
import { createSearchField } from "./searchField.js";
import { drawSetSymbol } from "./setSymbol.js";
import { audio } from "./sound.js";
import { COLORS, explainText, frame, label, term, termTags } from "./theme.js";
import { gradeColor } from "./wear.js";
import { Button, tile } from "./widgets.js";

/** Reading or building the deck, buying and selling at the cashier, or having cards graded. */
type Mode = "deck" | "trade" | "grade";
/** What each of them can show: `own` is every copy you could sell, `new` those without a grade yet. */
const VIEWS = { deck: ["mine", "all", "energy", "words"], trade: ["shop", "own", "words"], grade: ["new", "graded", "words"] } as const;
type View = (typeof VIEWS)[Mode][number];
const VIEW_NAMES: Record<View, string> = { mine: "Your deck", all: "All cards", energy: "Energy deck", shop: "Buy", own: "Sell", new: "No grade", graded: "Graded", words: "Keywords" };
/** The cards of one planet, or the café's, or at a counter the energy cards. */
type Group = PlanetId | "cafe" | "energy";
const GROUPS: Group[] = [...PLANET_IDS, "cafe", "energy"];
const groupName = (id: Group) => (id === "cafe" ? "Café" : id === "energy" ? "Energy" : PLANETS[id].name);
const groupColor = (id: Group) => (id === "cafe" || id === "energy" ? COLORS.lamp : PLANETS[id].color);
const groupOf = (card: Card): Group => (isEnergy(card) ? "energy" : card.planet ?? "cafe");
/** One switch more, that leaves only the cards most people look for. */
const ONLY: Partial<Record<View, string>> = { all: "Cards I own", shop: "New to me", own: "Spares" };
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
const SIDE = 276;
const BIG = 0.72;
/** The grades whose prices are shown before a card gets one. */
const SHOWN_GRADES = [4, 6, 8, 9, TOP_GRADE];
/** The most cards on a page, so they stay readable: rows of 7. On phones it's as many as fit at about this width. */
const PER_PAGE = 21, PHONE_CARD = 112;
/** The most page buttons in a row. */
const PAGE_MARKS = 7;
/** How far to swipe or scroll to turn a page, and for how many milliseconds the wheel then has to rest. */
const SWIPE = 60, WHEEL_REST = 140;
const TYPES = ["monster", "trick", "gear", "energy"];

/** A small switch: one of a row is on. */
function createChip(text: string, color: number, onPick: () => void, icon?: (g: Graphics) => void, sound: "click" | "cardFlip" = "click") {
  const root = new Container({ eventMode: "static", cursor: "pointer" });
  const back = new Graphics();
  const picture = new Graphics();
  const name = label(text, 17, { fontWeight: "800" });
  name.anchor.set(0.5);
  icon?.(picture);
  root.addChild(back, picture, name);
  let hovered = false, on = false, enabled = true, width = 0, height = 0;
  function redraw() {
    tile(back.clear(), 0, 0, width, height, height * 0.3, on ? color : null, hovered && enabled);
    name.style.fill = on || (hovered && enabled) ? COLORS.text : COLORS.muted;
    root.alpha = enabled ? 1 : 0.35;
    root.cursor = enabled ? "pointer" : "default";
  }
  root.on("pointerover", () => { hovered = true; redraw(); });
  root.on("pointerout", () => { hovered = false; redraw(); });
  root.on("pointertap", () => { if (enabled) { audio.play(sound); onPick(); } });
  return {
    root,
    set(selected: boolean, usable = true, text = name.text) { on = selected; enabled = usable; name.text = text; redraw(); },
    /** `plain` leaves out the picture where there's no room for it. */
    place(x: number, y: number, w: number, h: number, plain = false) {
      width = w;
      height = h;
      root.position.set(x, y);
      const inset = icon && !plain ? 28 : 0;
      picture.visible = !plain;
      name.scale.set(1);
      name.scale.set(Math.min(1, (w - inset - 16) / name.width));
      picture.position.set(name.text ? (w - name.width - inset) / 2 + 10 : w / 2, height / 2);
      name.position.set((w + inset) / 2, height / 2);
      redraw();
    },
  };
}
type Chip = ReturnType<typeof createChip>;

/** Puts chips in a row that is `width` wide, each as wide as its text needs. */
function placeRow(chips: { chip: Chip; share: number }[], x: number, y: number, width: number, height: number, gap = 8, plain = false) {
  const total = chips.reduce((sum, { share }) => sum + share, 0), room = width - gap * (chips.length - 1);
  for (const { chip, share } of chips) {
    const w = (room * share) / total;
    chip.place(x, y, w, height, plain);
    x += w + gap;
  }
}

function viewIcon(view: View) {
  return (g: Graphics) => {
    if (view === "mine") {
      g.roundRect(-9, -9, 12, 17, 3).fill(0x1d7f78).roundRect(-3, -7, 12, 17, 3).fill(COLORS.teal);
    } else if (view === "all") {
      for (const [x, y] of [[-9, -9], [1, -9], [-9, 1], [1, 1]]) { g.roundRect(x, y, 8, 8, 2).fill(COLORS.lamp); }
    } else if (view === "energy") {
      groupIcon("energy")(g);
    } else if (view === "shop" || view === "own") {
      drawCoin(g);
    } else if (view === "new") {
      g.circle(-2, -2, 8).stroke({ width: 3.5, color: COLORS.teal }).moveTo(4, 4).lineTo(10, 10).stroke({ width: 4.5, color: COLORS.teal, cap: "round" });
    } else if (view === "graded") {
      g.star(0, 0, 5, 11, 5).fill(gradeColor(TOP_GRADE));
    } else {
      g.roundRect(-10, -8, 9, 16, 2).fill(COLORS.text).roundRect(1, -8, 9, 16, 2).fill(COLORS.text);
    }
  };
}
const drawCoin = (g: Graphics, x = 0) => g.circle(x, 1, 10).fill(COLORS.lampDeep).circle(x, 0, 9).fill(COLORS.lamp).star(x, 0, 5, 5, 2.5).fill(COLORS.lampDeep);
function groupIcon(id: Group) {
  return (g: Graphics) => {
    if (id === "energy") {
      drawPlanet(g, "cindra", -6, -4, 5, 1); drawPlanet(g, "mosshara", 6, -4, 5, 1); g.circle(0, 6, 5).fill(COLORS.lamp);
    } else if (id === "cafe") {
      g.circle(7, 1, 5).stroke({ width: 3, color: COLORS.text }).roundRect(-9, -7, 16, 16, 4).fill(COLORS.text).ellipse(-1, -5, 6, 2).fill(0x4a2a1c);
    } else {
      drawPlanet(g, id, 0, 0, 9, 1.5);
    }
  };
}

/** On phones Discord lays its own bar over the top of the game, where nothing can be touched. In CSS pixels. */
function discordBar(): number {
  if (!inDiscord || !matchMedia("(pointer: coarse)").matches) { return 0; }
  // Discord tells its height to the page it opened, which has the game in a frame
  return coveredTop([window, parent].map((from) => {
    try { return getComputedStyle(from.document.documentElement).getPropertyValue("--discord-safe-area-inset-top"); } catch { return ""; }
  }));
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
 * Your deck and your collection, with how many of each card you own. Every view can be narrowed down to a planet, a
 * century or what's typed in the search field, and is split into pages. It has the glossary of keywords too.
 * At the cashier it's where single cards are bought and sold, and at the grading counter where one is picked. There
 * each of your copies has its own place, because no two are in the same shape.
 * On the café floor you build your deck here. During a match, or while watching one, it's only for reading.
 */
export function createDeckView(art: CardArt, actions: DeckActions) {
  const root = new Container({ visible: false, eventMode: "static" });
  // nothing underneath may react
  root.on("pointerdown", (e) => { e.stopPropagation(); field.leave(); swipe = { x: e.global.x, y: e.global.y }; });
  root.on("pointerup", (e) => {
    const across = swipe ? (e.global.x - swipe.x) / page.worldTransform.a : 0, down = swipe ? (e.global.y - swipe.y) / page.worldTransform.a : 0;
    swipe = null;
    if (Math.abs(across) > SWIPE && Math.abs(across) > Math.abs(down) * 1.5) { turnPage(across < 0 ? 1 : -1); }
  });
  root.on("pointerupoutside", () => { swipe = null; });
  root.on("wheel", (e) => {
    // a touchpad goes on for a while after the fingers left: one push turns one page
    const now = performance.now(), rested = now - wheel.last > WHEEL_REST || now - wheel.turned > 600;
    if (now - wheel.last > WHEEL_REST) { wheel.sum = 0; }
    wheel.last = now;
    if (wheel.waits && !rested) { return; }
    wheel.waits = false;
    wheel.sum += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(wheel.sum) < SWIPE) { return; }
    turnPage(wheel.sum > 0 ? 1 : -1);
    Object.assign(wheel, { sum: 0, turned: now, waits: true });
  });
  let swipe: { x: number; y: number } | null = null;
  const wheel = { sum: 0, last: 0, turned: 0, waits: false };
  const dim = new Graphics();
  const page = new Container();
  const back = new Graphics();
  const title = label("", 22, { fontWeight: "900" });
  const summary = label("", 16, { fill: COLORS.muted });
  /** At the right end of that line: your coins, or how far the deck is. */
  const tally = label("", 17, { fontWeight: "800" });
  tally.anchor.set(1, 0);
  const coin = new Graphics();
  drawCoin(coin);
  const empty = label("", 20, { fill: COLORS.muted, align: "center" });
  empty.anchor.set(0.5);
  const everything = new Button("Show everything", 200, 46, "quiet", () => { unfilter(); fill(); });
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
      back.clear().roundRect(0, 0, width, height, 14).fill({ color: selected?.key === example.id && reading === row ? COLORS.hover : COLORS.inset, alpha: 0.9 });
      if (keyword) { back.roundRect(8, height / 2 - 16, name.width + 24, 32, 11).fill(COLORS.hover).stroke({ width: 1.5, color: COLORS.lamp }); }
    }
    const show = () => { reading = row; read({ key: example.id, card: example, copy: null }); for (const word of words) { word.redraw(); } };
    row.on("pointerover", show);
    row.on("pointertap", () => { show(); openReader(); });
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

  // the card you're reading, and beside or below it what it means and what to do with it
  const big = art.view();
  const side = new Container();
  const facts = label("", 16, { fill: COLORS.lamp, fontWeight: "800", wordWrap: true, wordWrapWidth: SIDE });
  const meaning = label("", 15, { fontWeight: "600", wordWrap: true, wordWrapWidth: SIDE, lineHeight: 20, tagStyles: termTags(COLORS.lamp) });
  /** What the cashier pays for some grades, at the grading counter. */
  const worth = new Container();
  const worthBack = new Graphics();
  worth.addChild(worthBack);
  const WORTH_GAP = 6, WORTH_WIDTH = (SIDE - WORTH_GAP * (SHOWN_GRADES.length - 1)) / SHOWN_GRADES.length;
  const prices = SHOWN_GRADES.map((grade, i) => {
    const middle = i * (WORTH_WIDTH + WORTH_GAP) + WORTH_WIDTH / 2;
    const name = label(String(grade), 17, { fontWeight: "900", fill: gradeColor(grade) }), pays = label("", 15, { fontWeight: "800" });
    name.anchor.set(0.5);
    name.position.set(middle, 14);
    pays.anchor.set(0.5);
    pays.position.set(middle, 36);
    worthBack.roundRect(middle - WORTH_WIDTH / 2, 0, WORTH_WIDTH, 50, 9).fill(COLORS.inset).stroke({ width: 1.5, color: gradeColor(grade), alpha: 0.6 });
    worth.addChild(name, pays);
    return { grade, pays };
  });
  const status = label("", 18, { fontWeight: "800" });
  status.anchor.set(0.5);
  // changing the deck: right on the card with a mouse, and beside the large card on phones, where fingers have room
  const stepper = new Container({ visible: false, eventMode: "static" });
  const inDeck = label("", 17, { fontWeight: "800" });
  inDeck.anchor.set(0.5);
  const takeOne = new Button("−", 36, 36, "quiet", () => change(-1)), addOne = new Button("+", 36, 36, "quiet", () => change(1));
  stepper.addChild(new Graphics().roundRect(-62, -20, 124, 40, 13).fill(COLORS.panel).stroke({ width: 2, color: COLORS.lamp }), takeOne, addOne, inDeck);
  takeOne.position.set(-60, -18);
  addOne.position.set(24, -18);
  const less = new Button("−", 64, 54, "quiet", () => change(-1));
  const more = new Button("+", 64, 54, "quiet", () => change(1));
  const amount = label("", 17, { fontWeight: "800", align: "center" });
  amount.anchor.set(0.5);
  const buy = new Button("", SIDE, 58, "primary", () => {
    // twice, because coins are gone for good
    if (confirmed(selected.key)) { audio.play("register"); actions.buy(selected.key); }
    refresh();
  });
  const sell = new Button("", SIDE, 58, "primary", () => {
    // twice for one you may want to keep
    const { key, card, copy } = selected;
    if ((!copy.graded && profile.cards[card.id] > COPIES) || confirmed(key)) { audio.play("register"); actions.sell(card.id, [copy.id]); }
    refresh();
  });
  const sellSpares = new Button("", SIDE, 44, "quiet", () => {
    if (confirmed("spares")) { audio.play("register"); actions.sell(selected.card.id, spares(profile, selected.card.id).map(({ id }) => id)); }
    refresh();
  });
  const grade = new Button("", SIDE, 58, "primary", () => { audio.play("gradeStamp"); actions.grade(selected.card.id, selected.copy.id); });
  const auto = new Button("Build it for me", 172, 44, "quiet", () => {
    if (view === "energy") { return editEnergy(autoEnergy(profile.deck, profile.cards)); }
    // twice when it would replace a deck, because that's saved at once
    if (!draft.length || confirmed("auto")) { edit(autoDeck(profile.cards, mainPlanets(profile.cards, draft))); }
    refresh();
  });
  const clear = new Button("Clear", 96, 44, "quiet", () => { if (confirmed("clear")) { edit([]); } refresh(); });
  const refusal = label("", 15, { fill: COLORS.danger, align: "center", wordWrap: true, wordWrapWidth: SIDE });
  refusal.anchor.set(0.5, 1);
  // at a counter the main button is what you came for
  const done = new Button("Done", SIDE, 58, "primary", hide), leave = new Button("Done", SIDE, 44, "quiet", hide);
  side.addChild(facts, meaning, worth, status, less, more, amount, sell, sellSpares, buy, grade, auto, clear, refusal, done, leave);

  let view: View = "mine";
  let group: Group | null = null;
  let only = false;
  let typed = "";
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
  let size = { width: 1280, height: 720 }, pixels = 1;
  let cards: { item: Item; node: Container; sprite: CardView; blank: Graphics; glow: Graphics; hovered: boolean; scale: number; count: Text; badge: Graphics }[] = [];

  /** Every filter starts again at the first page. */
  function filter(change: () => void) { change(); sheet = 0; held = false; fill(); }
  const field = createSearchField((text) => filter(() => { typed = text; }), () => { if (waiting) { layout(waiting.width, waiting.height, pixels); } });
  const views = [...new Set(Object.values(VIEWS).flat())].map((id) => ({
    id, chip: createChip(VIEW_NAMES[id], id === "mine" || id === "new" ? COLORS.teal : COLORS.lamp, () => open(id), viewIcon(id)),
  }));
  /** On phones the planets, the centuries and the switch are behind a button, and lie where the large card is. */
  let filtering = false;
  const filterChip = createChip("Filter", COLORS.lamp, () => { filtering = !filtering; layout(size.width, size.height, pixels); });
  const closeChip = createChip("", COLORS.lamp, () => hide(), (g) => g.moveTo(-7, -7).lineTo(7, 7).moveTo(7, -7).lineTo(-7, 7).stroke({ width: 3.5, color: COLORS.text, cap: "round" }));
  const groups = [null, ...GROUPS].map((id) => ({
    id, share: id === null ? 62 : 54 + groupName(id).length * 8,
    chip: createChip(id === null ? "All" : groupName(id), id === null ? COLORS.lamp : groupColor(id), () => filter(() => { group = id; }), id === null ? undefined : groupIcon(id)),
  }));
  const onlyChip = createChip("", COLORS.teal, () => filter(() => { only = !only; }));
  const centuries = [null, ...CENTURIES].map((id) => ({
    id, share: id === null ? 126 : 74,
    chip: createChip(id === null ? "All centuries" : id.name.split(" ")[0], COLORS.lamp, () => filter(() => { century = id?.id ?? null; }),
      id === null ? undefined : (g) => drawSetSymbol(g, id.id, 0, 0, 20, COLORS.text, COLORS.inset)),
  }));
  /** Which page of the open view, when it has more cards than fit on one. */
  let sheet = 0, pages = 1;
  function goTo(next: number) {
    if (next === sheet || next < 0 || next >= pages) { return; }
    sheet = next;
    held = false;
    fill();
  }
  /** One page back or on, by swiping, scrolling or with the arrow keys. */
  function turnPage(by: number) {
    const before = sheet;
    goTo(sheet + by);
    if (sheet !== before) { audio.play("cardFlip"); }
  }
  /** Fewer page buttons where there isn't the room for all. */
  const shownMarks = () => pageMarks(sheet, pages, area < (isPhone() ? 560 : 760) ? 5 : PAGE_MARKS);
  const pager = new Container();
  const previous = createChip("‹", COLORS.lamp, () => goTo(sheet - 1), undefined, "cardFlip"), next = createChip("›", COLORS.lamp, () => goTo(sheet + 1), undefined, "cardFlip");
  const marks = Array.from({ length: PAGE_MARKS }, (_, i) => createChip("", COLORS.lamp, () => goTo(shownMarks()[i]), undefined, "cardFlip"));
  pager.addChild(previous.root, ...marks.map(({ root }) => root), next.root);
  page.addChild(back, ...views.map(({ chip }) => chip.root), ...groups.map(({ chip }) => chip.root), onlyChip.root, title, summary, tally, coin, ...centuries.map(({ chip }) => chip.root),
    filterChip.root, closeChip.root, pager, empty, everything, grid, stepper, glossary, big, side);
  root.addChild(dim, page);

  // on phones a tap on the large card shows it on the whole screen, with all of its text
  const reader = new Container({ visible: false, eventMode: "static", cursor: "pointer" });
  const readerBack = new Graphics();
  const readerCard = art.view();
  const readerText = label("", 18, { fontWeight: "600", wordWrap: true, lineHeight: 25, tagStyles: termTags(COLORS.lamp) });
  const readerHint = label("Tap to close", 16, { fill: COLORS.muted });
  readerHint.anchor.set(0.5);
  reader.addChild(readerBack, readerCard, readerText, readerHint);
  page.addChild(reader);
  reader.on("pointertap", () => { reader.visible = false; });
  big.eventMode = "static";
  big.on("pointertap", () => openReader());
  function openReader() {
    if (!isPhone() || !selected) { return; }
    audio.play("cardFlip");
    reader.visible = true;
    placeReader();
  }

  const deck = () => playing ?? draft;
  const energy = () => (playing ? playingEnergy : profile.energy);
  /** How many of a card are in the deck it goes in. */
  const usedOf = (card: Card) => copiesIn(isEnergy(card) ? energy() : deck(), card.id);
  /** The colors of your deck first, and the plainest of each first. */
  const energyOrder = (card: Card) => (planetsOf(playing ?? profile.deck).includes(card.planet) ? 0 : 100) + PLANET_IDS.indexOf(card.planet) * 10 - RARITIES.indexOf(card.rarity);
  const sorted = (list: Card[]) => list.sort((a, b) => totalCost(a) - totalCost(b) || a.cost - b.cost || TYPES.indexOf(a.type) - TYPES.indexOf(b.type));

  /** Changes the deck being built, and saves it whenever it can be played. */
  function edit(next: string[]) {
    draft = next;
    dirty = whyNotDeck(draft, profile.cards) !== null;
    if (!dirty) { profile.deck = [...draft]; actions.save(draft); }
    refusal.text = "";
    update();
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

  function open(next: View) {
    view = next;
    filtering = reader.visible = false;
    sheet = 0;
    held = only = false;
    sure = "";
    if (!groupsHere().includes(group)) { group = null; }
    fill();
  }
  function unfilter() {
    group = century = null;
    only = false;
    typed = "";
    sheet = 0;
    field.clear();
  }
  /** The planets and the rest to choose from. The deck has a view of its own for energy cards. */
  const groupsHere = (): (Group | null)[] => [null, ...GROUPS.filter((id) => (id !== "energy" || mode !== "deck") && (id !== "cafe" || view !== "energy"))];
  const inGroup = (card: Card) => group === null || (group === "energy" || view !== "energy" ? groupOf(card) === group : card.planet === group);
  const inFilter = (card: Card) => (century === null || card.century === century) && inGroup(card) && matches(card, typed)
    && (!only || (view === "own" ? spares(profile, card.id).length > 0 : view === "shop" ? !profile.cards[card.id] : !!profile.cards[card.id] || isLent(card)));

  /** What's in the open view, in order: the cards themselves, at a counter those in stock or each of your copies. */
  function find(): Item[] {
    if (view === "words") { return []; }
    if (view === "shop") {
      return Object.keys(stock).map((key) => ({ key, card: CARDS[readWare(key).card], copy: readWare(key).copy })).filter(({ card }) => inFilter(card))
        .sort((a, b) => buyPrice(b.card.id, b.copy) - buyPrice(a.card.id, a.copy) || (a.key < b.key ? -1 : 1));
    }
    const all = sorted((view === "mine" ? [...new Set(deck())].map((id) => CARDS[id])
      : Object.values(CARDS).filter((card) => (mode === "deck" ? isEnergy(card) === (view === "energy") : profile.cards[card.id]))).filter(inFilter));
    if (view === "energy") { all.sort((a, b) => energyOrder(a) - energyOrder(b)); }
    if (mode === "deck") { return all.map((card) => ({ key: card.id, card, copy: bestCopy(profile, card.id) })); }
    all.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));
    // copies without a grade are in no order that would give it away
    const copies = all.flatMap((card) => [...profile.copies[card.id] ?? []].filter((copy) => view === "own" || copy.graded === (view === "graded"))
      .sort((a, b) => Number(b.graded) - Number(a.graded) || (a.graded ? b.grade - a.grade : a.id - b.id))
      .map((copy) => ({ key: `${card.id}/${copy.id}`, card, copy })));
    // the best first, and at the cashier what he takes before what your deck needs
    if (view === "graded") { copies.sort((a, b) => b.copy.grade - a.copy.grade); }
    if (view === "own") { copies.sort((a, b) => Number(sellable(profile, b.card.id) > 0) - Number(sellable(profile, a.card.id) > 0) || sellPrice(b.card.id, b.copy) - sellPrice(a.card.id, a.copy)); }
    return copies;
  }
  /** What the open view shows, to fill it again only when that changed. */
  let listed = "";
  function update() {
    if (!root.visible) { return; }
    if (contents(find()) !== listed) { fill(); } else { refresh(); }
  }
  const contents = (items: Item[]) => items.map(({ key, copy }) => `${key}/${copy?.id}/${copy?.grade}/${copy?.graded}`).join();

  /** Shows the cards of the open view. */
  function fill() {
    const found = find();
    listed = contents(found);
    const most = perPage();
    filled = most;
    pages = view === "words" && isPhone() ? placeWords() : pagesFor(found.length, most);
    sheet = Math.min(sheet, pages - 1); // the last card of the last page may be gone
    const list = found.slice(sheet * most, (sheet + 1) * most);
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
      const blank = new Graphics().roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24).fill(COLORS.inset);
      node.addChild(glow, blank, sprite, badge, count);
      const entry = { item, node, sprite, blank, glow, count, badge, hovered: false, scale: 0.8 - i * 0.02 };
      node.on("pointerover", () => { entry.hovered = true; if (!held) { read(item); } });
      node.on("pointerout", () => { entry.hovered = false; });
      node.on("pointertap", () => { audio.play("cardFlip"); held = mode !== "deck" && !(held && selected?.key === item.key); read(item); if (filtering) { filtering = false; layout(size.width, size.height, pixels); } });
      grid.addChild(node);
      return entry;
    });
    glossary.visible = view === "words";
    const filtered = group !== null || century !== null || only || typed.trim() !== "";
    empty.visible = list.length === 0 && view !== "words";
    everything.visible = empty.visible && filtered;
    empty.text = filtered && !(view === "mine" && deck().length === 0) ? "No cards here match" : view === "mine" || view === "energy" ? (profile.starter ? "An empty deck. Add cards from “All cards”" : "Your free starter deck is waiting at the cashier")
      : view === "shop" ? "No single cards right now. The cashier sells what players sell him" : view === "new" ? "All your cards have a grade" : view === "graded" ? "None of your cards have a grade yet" : "You have no cards yet";
    for (const { id, chip } of views) { chip.set(id === view); }
    for (const { id, chip } of groups) { chip.set(id === group); }
    for (const { id, chip } of centuries) { chip.set((id?.id ?? null) === century); }
    onlyChip.set(only, true, ONLY[view] ?? "");
    if (view === "words") { words[0].show(); } else { read(list.find(({ key }) => key === selected?.key) ?? list[Math.max(0, Math.min(before, list.length - 1))] ?? null); }
    refresh();
    layout(size.width, size.height, pixels);
  }

  /** Everything that depends on what you own and what's in the deck. */
  function refresh() {
    const all = deck();
    const names = planetsOf(all).map((id) => PLANETS[id].name).join(" + ");
    const own = Object.values(profile.copies).flat();
    summary.style.fill = COLORS.muted;
    title.style.fill = group ? groupColor(group) : view === "mine" || view === "new" ? COLORS.teal : COLORS.lamp;
    if (view === "mine") {
      const total = (type: string) => all.filter((id) => CARDS[id].type === type).length;
      title.text = !all.length ? "Your deck" : names || "Café";
      title.style.fill = COLORS.teal;
      summary.text = all.length === 0 ? "" : [plural(total("monster"), "monster"), plural(total("trick"), "Trick"), `${total("gear")} Gear`, ...(pile !== null ? [`${pile} left to draw`] : [])].join(", ");
    } else if (view === "words") {
      title.text = "Keywords and triggers";
      summary.text = "X is the number on the card";
    } else if (view === "energy") {
      title.text = "2 flip each turn";
      const counts = planetsOf(playing ?? profile.deck).map((planet) => `${energy().filter((id) => CARDS[id].planet === planet).length} ${PLANETS[planet].name}`);
      summary.text = counts.length ? counts.join(" + ") : "It comes with your first deck";
    } else if (view === "all") {
      const here = Object.values(CARDS).filter((card) => !isEnergy(card) && inGroup(card));
      title.text = group ? groupName(group) : "All cards";
      summary.text = `${here.filter((card) => profile.cards[card.id]).length} of ${here.length} found`;
    } else {
      title.text = group ? groupName(group) : view === "shop" ? "Sold by players" : "Your cards";
      const extra = Object.keys(profile.cards).reduce((sum, id) => sum + spares(profile, id).length, 0);
      summary.text = view === "shop" ? plural(Object.values(stock).reduce((sum, count) => sum + count, 0), "card") : view === "own" ? `${plural(extra, "spare")} your deck never needs`
        : view === "new" ? `${own.filter(({ graded }) => !graded).length} without a grade` : `${own.filter(({ graded }) => graded).length} with a grade`;
    }
    coin.visible = mode !== "deck";
    tally.text = mode !== "deck" ? String(profile.coins) : view === "words" || view === "energy" || !profile.starter ? "" : playing ? plural(all.length, "card")
      : all.length < DECK_MIN ? `Your deck needs ${DECK_MIN - all.length} more` : `${all.length} in your deck, up to ${DECK_MAX}`;
    tally.style.fill = mode !== "deck" ? COLORS.lamp : !playing && all.length < DECK_MIN ? COLORS.danger : COLORS.teal;
    for (const { item: { key, card, copy }, count, badge, sprite } of cards) {
      const own = profile.cards[card.id] ?? 0, used = usedOf(card), missing = mode === "deck" && view !== "mine" && !own && !isLent(card);
      const fee = GRADING_FEE[card.rarity], poor = (view === "shop" && buyPrice(card.id, copy) > profile.coins) || (view === "new" && fee > profile.coins);
      count.text = view === "shop" ? `${(stock[key] ?? 0) > 1 ? `${stock[key]} × ` : ""}${buyPrice(card.id, copy)} coins` : view === "own" ? (sellable(profile, card.id) ? `+${sellPrice(card.id, copy)}` : "In deck")
        : view === "new" ? `${fee} coins` : view === "graded" ? gradeName(copy.grade) : missing ? "Not yet" : isLent(card) || (playing && (isEnergy(card) || view === "mine")) ? `×${used}` : editable ? `${used} of ${own}` : `×${own}`;
      const width = Math.max(76, count.width + 36), dull = missing || poor || (view === "own" && !sellable(profile, card.id));
      badge.clear().roundRect(-width / 2, -23, width, 46, 23).fill(COLORS.panel).stroke({ width: 4, color: dull ? COLORS.line : mode === "deck" && used ? COLORS.teal : COLORS.lamp });
      count.style.fill = dull ? COLORS.muted : COLORS.text;
      sprite.tint = missing ? 0x6a6078 : 0xffffff;
    }

    const active = editable && profile.starter && view !== "words";
    const { card, copy } = selected ?? { card: null, copy: null };
    const owned = card ? profile.cards[card.id] ?? 0 : 0;
    const building = active && !!card && mode === "deck";
    less.visible = more.visible = amount.visible = building && isPhone();
    stepper.visible = building && !isPhone() && (owned > 0 || isLent(card));
    buy.visible = active && !!copy && view === "shop";
    sell.visible = active && !!copy && view === "own";
    grade.visible = active && !!copy && mode === "grade";
    const extra = sell.visible ? spares(profile, card.id) : [];
    sellSpares.visible = extra.length > 1;
    if (building) {
      const used = usedOf(card), lent = isLent(card);
      amount.text = lent ? `${used} in deck\nThe café lends it` : owned ? `${used} in deck\nof ${owned} owned` : "Not found yet";
      inDeck.text = lent ? String(used) : `${used} of ${owned}`;
      for (const button of [less, takeOne]) { button.set("−", used > 0); }
      for (const button of [more, addOne]) { button.set("+", lent || used < owned); }
    }
    if (buy.visible) {
      const price = buyPrice(card.id, copy), short = price - profile.coins;
      buy.set(!stock[selected.key] ? "Just sold" : short > 0 ? `${plural(short, "coin")} short` : sure === selected.key ? `Pay ${price} coins?` : `Buy for ${price} coins`, !!stock[selected.key] && short <= 0);
    }
    if (sell.visible) {
      const free = sellable(profile, card.id) > 0, pays = sellPrice(card.id, copy);
      sell.set(!free ? "Your deck needs it" : sure === selected.key ? `Really sell for ${pays}?` : `Sell for ${pays} coins`, free);
      const all = extra.reduce((sum, other) => sum + sellPrice(card.id, other), 0);
      sellSpares.set(sure === "spares" ? `Sell the ${extra.length} most worn?` : `Sell ${extra.length} spares for ${all} coins`);
    }
    if (grade.visible) {
      const fee = GRADING_FEE[card.rarity], short = fee - profile.coins;
      grade.set(copy.graded ? "This grade stays forever" : short > 0 ? `${plural(short, "coin")} short` : `Grade for ${fee} coins`, !copy.graded && short <= 0);
    }
    worth.visible = grade.visible && !copy.graded;
    if (worth.visible) {
      for (const { grade, pays } of prices) {
        const coins = sellPrice(card.id, { ...copy, grade, graded: true });
        pays.text = String(coins);
        pays.style.fill = coins > sellPrice(card.id, copy) + GRADING_FEE[card.rarity] ? COLORS.lamp : COLORS.muted;
      }
    }
    auto.visible = active && (view === "mine" || view === "energy");
    auto.set(sure === "auto" ? "Replace this deck?" : "Build it for me");
    clear.visible = active && view === "mine" && draft.length > 0;
    clear.set(sure === "clear" ? "Really?" : "Clear");
    arrange();
  }

  /** What to know before paying for a grade: it's all about how the card looks. */
  function gradingHelp({ card, copy }: Item): string {
    if (copy.graded) { return `The cashier pays ${sellPrice(card.id, copy)} coins for it.`; }
    return `Look for wear: a clean card gets a high grade. It may come back better, never worse.\nIt sells for ${term(String(sellPrice(card.id, copy)))} now, and with a grade for:`;
  }

  function read(item: Item | null) {
    if (selected?.key !== item?.key) { refusal.text = ""; sure = ""; }
    selected = item;
    big.visible = facts.visible = meaning.visible = !!item && !(isPhone() && (view === "words" || filtering));
    if (item) {
      const { card, copy } = item;
      big.show(card.id, copy);
      const rarity = card.rarity === "super" ? "Super rare" : card.rarity[0].toUpperCase() + card.rarity.slice(1);
      facts.text = `${rarity}, ${mode === "deck" || !copy ? CENTURIES.find((c) => c.id === card.century).name : copy.graded ? `Grade ${copy.grade}, ${gradeName(copy.grade)}` : "No grade yet"}`;
      about = mode === "grade" && copy ? gradingHelp(item) : explainText(card);
      if (reader.visible) { placeReader(); }
    }
    refresh();
  }

  const shape = (): Shape => shapeOf(size.width, size.height, pixels);
  const isPhone = () => shape() !== "wide";

  /** What `big` and `side` tell about the selected card, in full. */
  let about = "";
  /** How many cards a page had room for when it was last filled. */
  let filled = 0;
  /** The size of the window that came while someone was writing. */
  let waiting: { width: number; height: number } | null = null;
  /** Where things go inside of the page, as `layout` last worked it out. */
  let edge = 24, area = 0, headingY = 0, sideHeight = 0, badgeScale = 1, bigScale = BIG;
  /** Where the text about the card goes: beside a small card and then below it, or all below each other. */
  let factsAt = { x: 0, y: 0, below: 0 };

  /**
   * The measures of the phone layouts. They count in units of about 0.7 CSS pixels, so buttons of 50 are large enough
   * for a finger. Held upright the card you're reading is at the bottom, sideways it's on the right.
   */
  function phonePlan() {
    const flat = shape() === "flat", covered = discordBar(), uncovered = size.height * pixels - covered;
    const unit = flat ? Math.max(0.62, Math.min(1, uncovered / 521)) : Math.max(0.64, Math.min(1, (size.width * pixels) / 500));
    const width = (size.width * pixels) / unit - 8, height = uncovered / unit - 8;
    const bar = 50, detail = flat ? { width: 290, height: height - 86 } : { width: width - 28, height: 270 };
    const across = flat && view !== "words" ? width - 42 - detail.width : width - 28;
    const top = (flat || view === "words" ? 12 + bar : 12 + bar + 8 + bar) + 8;
    let foot = height - 14 - bar - (flat || view === "words" ? 0 : detail.height + 10);
    // as many rows as there's room for at a good size, and at least two
    const room = foot - 14 - (top + 44), gap = 12, between = 22, tags = 30;
    const rows = Math.max(room > 230 ? 2 : 1, Math.floor((room + between) / ((PHONE_CARD / CARD_WIDTH) * (CARD_HEIGHT + tags) + between)));
    const tallest = (room - (rows - 1) * between) / (rows * CARD_HEIGHT + (rows - 1) * tags);
    const columns = Math.max(3, Math.round((across + gap) / (Math.min(PHONE_CARD, tallest * CARD_WIDTH) + gap)));
    if (!flat && view !== "words") {
      // what the rows leave free goes to the card below
      const scale = Math.min(0.5, tallest, (across - (columns - 1) * gap) / columns / CARD_WIDTH);
      const free = room - rows * CARD_HEIGHT * scale - (rows - 1) * (tags * scale + between);
      foot -= free;
      detail.height += free;
    }
    return { flat, unit, covered, width, height, bar, detail, across, top, foot, columns, rows, gap };
  }
  const perPage = () => {
    if (!isPhone()) { return PER_PAGE; }
    const { columns, rows } = phonePlan();
    return columns * rows;
  };

  /** Places everything whose size depends on its text. */
  function arrange() {
    const phone = isPhone();
    big.scale.set(bigScale * (selected?.copy?.graded ? 0.92 : 1)); // its case takes some room
    const tallyWidth = tally.width + (coin.visible ? 30 : 0);
    title.position.set(edge, headingY);
    summary.y = headingY + 6;
    // both get smaller together where there's no room for them, and on phones only the title stays
    const fitHeading = () => {
      title.scale.set(1);
      summary.scale.set(1);
      const fits = Math.min(1, (area - tallyWidth - 38) / (title.width + (summary.visible ? summary.width : 0)));
      title.scale.set(fits);
      summary.scale.set(fits);
      return fits;
    };
    summary.visible = true;
    if (fitHeading() < 0.85 && phone) { summary.visible = false; fitHeading(); }
    summary.x = edge + title.width + 14;
    tally.position.set(edge + area, headingY + 3);
    coin.position.set(edge + area - tally.width - 16, headingY + 15);

    // from the bottom up: the way out, the main button, and what else there is. Phones have a cross at the top instead
    const counter = mode !== "deck";
    done.visible = !counter && !phone;
    leave.visible = counter && !phone;
    done.y = sideHeight - 58;
    leave.y = sideHeight - 44;
    let y = phone ? sideHeight + 14 : counter ? leave.y : done.y;
    for (const button of [buy, sell, grade]) { button.y = y - 72; }
    if (buy.visible || sell.visible || grade.visible) { y -= 72; }
    sellSpares.y = y - 54;
    if (sellSpares.visible) { y -= 54; }
    auto.y = clear.y = y - 58;
    clear.x = SIDE - 96;
    if (auto.visible) { y -= 58; }
    less.y = more.y = y - 64;
    more.x = SIDE - 64;
    amount.position.set(SIDE / 2, y - 37);
    if (less.visible) { y -= 64; }
    status.position.set(SIDE / 2, y - 26);
    if (status.text) { y -= 44; }
    refusal.position.set(SIDE / 2, y - 8);
    if (refusal.text) { y -= refusal.height + 8; }

    facts.position.set(factsAt.x, factsAt.y);
    facts.style.wordWrapWidth = SIDE - factsAt.x;
    meaning.position.set(0, Math.max(factsAt.below, facts.y + facts.height + 6));
    if (meaning.visible) {
      const room = y - 8 - meaning.y - (worth.visible ? 58 : 0);
      meaning.text = about;
      for (let s = 1; s > (phone ? 0.85 : 0.6); s -= 0.07) {
        meaning.scale.set(s);
        meaning.style.wordWrapWidth = SIDE / s;
        if (meaning.height <= room) { break; }
      }
      // too small to read on a phone: the rest is a tap away
      for (const lines = about.split("\n"); phone && meaning.height > room && lines.length > 0;) {
        lines.pop();
        meaning.text = [...lines, term("Tap the card to read it all")].join("\n");
      }
    }
    worth.y = meaning.y + meaning.height + 8;

    const chosen = cards.find(({ item }) => item.key === selected?.key);
    if (stepper.visible && chosen) {
      stepper.position.set(grid.x + chosen.node.x * grid.scale.x, grid.y + (chosen.node.y + CARD_HEIGHT / 2 + 10) * grid.scale.y);
    } else {
      stepper.visible = false;
    }
    for (const { count, badge, node } of cards) {
      count.visible = badge.visible = !(stepper.visible && node === chosen?.node);
      badge.scale.set(badgeScale);
      count.scale.set(badgeScale);
    }
  }

  /** The buttons that turn pages, `width` wide in all at most. Returns how wide they are. */
  function placePager(right: number, y: number, width: number, height: number): number {
    const shown = shownMarks(), step = Math.min(height + (isPhone() ? 22 : 6), (width + 6) / (shown.length + 2)), mark = step - 6;
    const total = step * (shown.length + 2) - 6;
    pager.position.set(right - (isPhone() ? (width + total) / 2 : total), y);
    previous.set(false, sheet > 0);
    previous.place(0, 0, mark, height);
    marks.forEach((chip, i) => {
      chip.root.visible = i < shown.length;
      if (!chip.root.visible) { return; }
      chip.set(shown[i] === sheet, shown[i] !== null, shown[i] === null ? "…" : String(shown[i] + 1));
      chip.place(step * (i + 1), 0, mark, height);
    });
    next.set(false, sheet < pages - 1);
    next.place(step * (shown.length + 1), 0, mark, height);
    return total;
  }

  /** Puts the cards between `top` and `bottom`, as large as `places` of them can be: the same on every page. */
  function placeGrid(places: number, top: number, bottom: number, gap: number, most: number, readable: number, fixed?: number) {
    // between the rows there's the count of one card and the grade on top of the next
    const between = 22, tags = 30, room = bottom - top;
    let columns = fixed ?? 1, scale = 0;
    for (let n = fixed ?? 1; n <= (fixed ?? places); n++) {
      const rows = Math.ceil(places / n);
      const s = Math.min(most, (area - (n - 1) * gap) / n / CARD_WIDTH, (room - (rows - 1) * between) / (rows * CARD_HEIGHT + (rows - 1) * tags));
      if (s > scale + 0.001) { scale = s; columns = n; }
    }
    const stepX = CARD_WIDTH * scale + gap, stepY = (CARD_HEIGHT + tags) * scale + between;
    grid.scale.set(scale || 1);
    // at least readable, however small the cards are
    badgeScale = Math.max(1, readable / (scale || 1));
    grid.position.set(edge + (area - columns * stepX + gap) / 2 + (CARD_WIDTH * scale) / 2, top + (CARD_HEIGHT * scale) / 2);
    cards.forEach(({ node }, i) => node.position.set(((i % columns) * stepX) / scale, (Math.floor(i / columns) * stepY) / scale));
    empty.scale.set(1);
    empty.scale.set(Math.min(1, area / empty.width));
    empty.position.set(edge + area / 2, top + room / 2 - 30);
    everything.position.set(edge + area / 2 - 100, top + room / 2 + 4);
  }

  /** On phones the glossary keeps its size and has pages like the cards. Returns how many. */
  function placeWords(): number {
    const { flat, width, top, foot } = phonePlan();
    const across = flat ? 2 : 1, columnWidth = (width - 28 - (across - 1) * 14) / across, high = foot - 12 - (top + 40);
    let column = 0, y = 0;
    for (const word of words) {
      const height = word.place(0, 0, columnWidth);
      if (y > 0 && y + height > high) { column++; y = 0; }
      word.row.position.set((column % across) * (columnWidth + 14), y);
      word.row.visible = Math.floor(column / across) === sheet;
      y += height + 6;
    }
    glossary.scale.set(1);
    glossary.position.set(14, top + 40);
    return Math.floor(column / across) + 1;
  }

  function placeReader() {
    const { flat, width, height } = phonePlan();
    readerBack.clear().rect(0, 0, width, height).fill(COLORS.panel);
    const { card, copy } = selected;
    readerCard.show(card.id, copy);
    const scale = Math.min(1.1, flat ? (height - 90) / CARD_HEIGHT : (height * 0.52) / CARD_HEIGHT, (width * (flat ? 0.42 : 0.86)) / CARD_WIDTH);
    readerCard.scale.set(scale * (copy?.graded ? 0.92 : 1));
    readerCard.position.set(flat ? 30 + (CARD_WIDTH * scale) / 2 : width / 2, 34 + (CARD_HEIGHT * scale) / 2);
    const x = flat ? 60 + CARD_WIDTH * scale : 26, y = flat ? 34 : 60 + CARD_HEIGHT * scale;
    readerText.text = explainText(card);
    readerText.position.set(x, y);
    for (let s = 1; s > 0.6; s -= 0.07) {
      readerText.scale.set(s);
      readerText.style.wordWrapWidth = (width - x - 26) / s;
      if (readerText.height <= height - y - 44) { break; }
    }
    readerHint.position.set(width / 2, height - 22);
  }

  function layout(w: number, h: number, scale: number) {
    const turned = shapeOf(w, h, scale) !== shape();
    // a phone's keyboard takes half of the window: stay as it was until it's gone
    if (root.visible && field.writes() && isPhone() && Math.abs(w * scale - size.width * pixels) < 2) { waiting = { width: w, height: h }; pixels = scale; return; }
    waiting = null;
    size = { width: w, height: h };
    pixels = scale;
    if (!root.visible) { return; }
    if (turned) { filtering = reader.visible = false; }
    if (turned || filled !== perPage()) { return fill(); } // another number of cards per page
    dim.clear().rect(0, 0, w, h).fill({ color: COLORS.space, alpha: 0.78 });
    const phone = isPhone(), glossaryOpen = view === "words";
    const here = VIEWS[mode].map((id: View) => views.find((other) => other.id === id));
    for (const { chip, id } of views) { chip.root.visible = here.some((other) => other.id === id); }
    const sheetOpen = !glossaryOpen && (!phone || filtering);
    for (const { chip, id } of groups) { chip.root.visible = sheetOpen && groupsHere().includes(id); }
    for (const { chip } of centuries) { chip.root.visible = sheetOpen; }
    onlyChip.root.visible = sheetOpen && ONLY[view] !== undefined;
    filterChip.root.visible = phone && !glossaryOpen;
    closeChip.root.visible = phone;
    pager.visible = pages > 1 && (!glossaryOpen || phone);
    side.visible = !phone || !(glossaryOpen || filtering);
    big.visible = !!selected && side.visible;
    if (phone) { layoutPhone(here); } else { layoutWide(w, h, here); }
    arrange();
    if (reader.visible) { placeReader(); }
  }

  const viewShare = (id: View) => 60 + VIEW_NAMES[id].length * 8;

  function layoutWide(w: number, h: number, here: typeof views) {
    const fit = Math.min(1, h / 700);
    const width = Math.min(w / fit - 24, 1300), height = Math.min(h / fit - 24, 860);
    page.scale.set(fit);
    page.position.set((w - width * fit) / 2, (h - height * fit) / 2);
    frame(back.clear(), 0, 0, width, height, 24, { alpha: 0.98 });
    edge = 24;
    area = width - SIDE - edge * 3;
    const glossaryOpen = view === "words";

    // what to look at, and the search field
    const viewsWidth = Math.min(150 * here.length, area - 220), fieldWidth = Math.min(280, area - viewsWidth - 24);
    placeRow(here.map(({ chip, id }) => ({ chip, share: viewShare(id) })), edge, 20, viewsWidth, 46);
    searchBox = { x: edge + area - fieldWidth, y: 20, width: fieldWidth, height: 46 };

    // planets
    const choices = groups.filter(({ id }) => groupsHere().includes(id)), natural = choices.reduce((sum, { share }) => sum + share + 8, -8);
    placeRow(choices, edge, 76, Math.min(natural, area - 142), 36);
    onlyChip.place(edge + area - 118, 76, 118, 36);
    headingY = glossaryOpen ? 76 : 120;
    const top = headingY + 42;

    // at the bottom the centuries on the left, and the pages on the right
    const foot = height - edge - 38;
    const pagerWidth = pager.visible ? placePager(edge + area, foot, area, 38) + 16 : 0;
    placeRow(centuries, edge, foot, Math.min(centuries.reduce((sum, { share }) => sum + share + 6, -6), area - pagerWidth), 38, 6);
    placeGrid(pages > 1 ? PER_PAGE : cards.length, top, foot - 28, 20, 0.62, 0.42);

    if (glossaryOpen) {
      // two columns where they fit
      const split = area > 720;
      for (let s = 1; s > 0.5; s -= 0.05) {
        const columnWidth = split ? (area / s - 16) / 2 : area / s;
        const ends = [0, 0];
        for (const word of words) {
          const column = split && !word.keyword ? 1 : 0;
          word.row.visible = true;
          ends[column] += word.place(column * (columnWidth + 16), ends[column], columnWidth) + 6;
        }
        glossary.scale.set(s);
        glossary.position.set(edge, top);
        if (Math.max(...ends) * s <= height - edge - top) { break; }
      }
    }

    // the large card, and what's about it below
    bigScale = BIG;
    big.position.set(width - edge - SIDE / 2, 20 + (CARD_HEIGHT * BIG) / 2);
    factsAt = { x: 0, y: 0, below: 0 };
    side.scale.set(1);
    side.position.set(width - edge - SIDE, 32 + CARD_HEIGHT * BIG);
    sideHeight = height - edge - side.y;
  }

  function layoutPhone(here: typeof views) {
    const { flat, unit, covered, width, height, bar, detail, across, top, foot, columns, rows, gap } = phonePlan();
    page.scale.set(unit / pixels);
    page.position.set((4 / pixels) * unit, (covered + 4 * unit) / pixels);
    frame(back.clear(), 0, 0, width, height, 18, { alpha: 0.99 });
    edge = 14;
    area = across;
    const right = width - edge;

    // one line sideways, two upright: what to look at with the way out, and the search field with the filters
    closeChip.place(right - bar, 12, bar, bar);
    const viewsWidth = flat ? Math.min(410, (width - 100) * 0.5) : right - bar - 8 - edge;
    placeRow(here.map(({ chip, id }) => ({ chip, share: 24 + VIEW_NAMES[id].length * 8 })), edge, 12, viewsWidth, bar, 8, true);
    const line = flat ? 12 : 12 + bar + 8, end = flat ? right - bar - 8 : right, start = flat ? edge + viewsWidth + 8 : edge;
    filterChip.place(end - 100, line, 100, bar);
    filterChip.set(filtering || group !== null || century !== null || only);
    searchBox = { x: start, y: line, width: end - 108 - start, height: bar };
    headingY = top + 2;

    if (pager.visible) { placePager(edge + area, foot, area, bar); }
    placeGrid(pages > 1 ? columns * rows : cards.length, top + 44, foot - 14, gap, 0.5, 0.46, pages > 1 ? columns : undefined);
    if (view === "words") { placeWords(); return; }

    // the card you're reading, or the filters in its place
    const x = right - detail.width, y = height - 12 - detail.height;
    if (filtering) {
      const choices = groups.filter(({ id }) => groupsHere().includes(id)), perRow = flat ? 2 : 4, inRow = 4;
      const lines = [];
      for (let i = 0; i < choices.length; i += perRow) { lines.push(choices.slice(i, i + perRow)); }
      for (let i = 0; i < centuries.length; i += inRow) { lines.push(centuries.slice(i, i + inRow)); }
      if (onlyChip.root.visible) { lines.push([{ chip: onlyChip, share: 1 }]); }
      const each = Math.min(bar, (detail.height - (lines.length - 1) * 8) / lines.length);
      lines.forEach((row, i) => placeRow(row, x, y + i * (each + 8), detail.width, each));
    }
    bigScale = flat ? 0.44 : Math.min((area * 0.36) / CARD_WIDTH, (detail.height - 12) / CARD_HEIGHT);
    const wide = CARD_WIDTH * bigScale, high = CARD_HEIGHT * bigScale;
    big.position.set(x + wide / 2 + 4, y + high / 2 + 8);
    const beside = flat ? 0 : wide + 18, zoom = Math.min(1.4, (detail.width - beside) / SIDE);
    side.scale.set(zoom);
    side.position.set(x + beside, y);
    factsAt = flat ? { x: (wide + 18) / zoom, y: 8, below: (high + 20) / zoom } : { x: 0, y: 0, below: 0 };
    sideHeight = detail.height / zoom;
  }

  /** Where the search field goes in the page. */
  let searchBox = { x: 0, y: 0, width: 0, height: 0 };
  function placeField(covered: boolean) {
    field.show(root.visible && !covered && view !== "words" && !reader.visible);
    if (!root.visible) { return; }
    const { x, y } = page.toGlobal(searchBox), far = page.toGlobal({ x: searchBox.x + searchBox.width, y: searchBox.y + searchBox.height });
    field.place(x, y, far.x - x, far.y - y);
  }

  function hide() {
    if (!root.visible) { return; }
    reader.visible = false;
    root.visible = false;
    field.leave();
    field.show(false);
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
    /** Reads the deck of the match being played, with `left` cards still to be drawn. Without one it's for building, or for what's done at a counter, where `first` is what it opens with. */
    show(match: { deck: string[]; left: number; energy: string[] } | null, next: Mode = "deck", first: View = VIEWS[next][0]) {
      root.visible = true;
      mode = next;
      playing = match?.deck ?? null;
      playingEnergy = match?.energy ?? [];
      const left = pile = match?.left ?? null;
      editable = match === null;
      refusal.text = sure = "";
      done.set(left === null ? "Done" : "Back to the table");
      status.text = "";
      selected = null;
      unfilter();
      open(first);
    },
    hide,
    /** One page back or on. */
    turnPage,
    /** The next planet up or down the row. */
    turnGroup(by: number) {
      if (view === "words") { return; }
      const all = groupsHere();
      filter(() => { group = all[(all.indexOf(group) + by + all.length) % all.length]; });
    },
    /** Whose turn it is, so reading during a match doesn't cost you yours. */
    setStatus(text: string, color: number) {
      const makesRoom = !status.text !== !text;
      status.text = text;
      status.style.fill = color;
      if (makesRoom && root.visible) { arrange(); }
    },
    layout,
    /** `covered` is while another screen lies over this one. */
    tick(dt: number, covered: boolean) {
      placeField(covered);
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
