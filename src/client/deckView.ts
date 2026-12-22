import { Container, Graphics, Rectangle } from "pixi.js";
import { CARDS, CENTURIES, KEYWORDS, PLANETS, PLANET_IDS, TRIGGERS, buildDeck, copiesOf, ruleText, type Card, type Century, type PlanetId } from "../shared/cards.js";
import { CARD_HEIGHT, CARD_WIDTH, type CardArt, type CardView } from "./cardArt.js";
import { drawPlanet } from "./menu.js";
import { COLORS, label } from "./theme.js";
import { Button } from "./widgets.js";

type Tab = "mine" | "cafe" | PlanetId;
const TABS: Tab[] = ["mine", ...PLANET_IDS, "cafe"];
const EDGE = 24;
const SIDE = 276;
const BIG = 0.82;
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

function tabIcon(tab: Tab) {
  return (g: Graphics) => {
    if (tab === "mine") {
      g.roundRect(-9, -9, 12, 17, 3).fill(0x1f8f86).roundRect(-3, -7, 12, 17, 3).fill(COLORS.teal);
    } else if (tab === "cafe") {
      g.circle(7, 1, 5).stroke({ width: 3, color: COLORS.text }).roundRect(-9, -7, 16, 16, 4).fill(COLORS.text).ellipse(-1, -5, 6, 2).fill(0x4a2a1c);
    } else {
      drawPlanet(g, tab, 0, 0, 9, 1.5);
    }
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * The deck browser: your own deck, each planet's and the café's, filtered by century. It opens over the café,
 * the cashier or a match. `change` is null where the deck can't be changed.
 */
export function createDeckView(art: CardArt) {
  const root = new Container({ visible: false, eventMode: "static" });
  // nothing underneath may react
  root.on("pointerdown", (e) => e.stopPropagation());
  const dim = new Graphics();
  const page = new Container();
  const back = new Graphics();
  const title = label("", 28, { fontWeight: "900" });
  const summary = label("", 16, { fill: COLORS.muted });
  const centuryName = label("Century", 16, { fill: COLORS.muted });
  centuryName.anchor.set(1, 0.5);
  const empty = label("No cards from this century here yet", 20, { fill: COLORS.muted });
  empty.anchor.set(0.5);
  const grid = new Container();

  // the card you're reading
  const big = art.view();
  big.scale.set(BIG);
  const facts = label("", 16, { fill: COLORS.lamp, fontWeight: "800", wordWrap: true, wordWrapWidth: SIDE });
  const meaning = label("", 15, { fontWeight: "600", wordWrap: true, wordWrapWidth: SIDE, lineHeight: 20 });
  const status = label("", 18, { fontWeight: "800" });
  status.anchor.set(0.5);
  let onChange: (() => void) | null = null;
  const change = new Button("Change planets", SIDE, 44, "quiet", () => { hide(); onChange?.(); });
  const done = new Button("Done", SIDE, 58, "primary", hide);

  let tab: Tab = "mine";
  let century: Century | null = null;
  let planets: PlanetId[] = [];
  let pile: number | null = null;
  let selected = "";
  let size = { width: 1280, height: 720 };
  let cards: { card: Card; node: Container; sprite: CardView; blank: Graphics; glow: Graphics; hovered: boolean; scale: number }[] = [];

  const tabs = TABS.map((id) => ({
    id,
    chip: createChip(id === "mine" ? "Your deck" : id === "cafe" ? "Café" : PLANETS[id].name,
      id === "mine" ? COLORS.teal : id === "cafe" ? COLORS.lamp : PLANETS[id].color, () => open(id), tabIcon(id)),
  }));
  const centuries = [null, ...CENTURIES].map((id) => ({
    id,
    chip: createChip(id === null ? "All" : id.name, COLORS.lamp, () => { century = id?.id ?? null; fill(); }),
  }));
  page.addChild(back, ...tabs.map(({ chip }) => chip.root), title, summary, centuryName, ...centuries.map(({ chip }) => chip.root), empty, grid, big, facts, meaning, status, change, done);
  root.addChild(dim, page);

  function open(next: Tab) {
    tab = next;
    fill();
  }

  /** Shows the cards of the open tab. */
  function fill() {
    const all = tab === "mine" ? [...new Set(buildDeck(planets))].map((id) => CARDS[id])
      : Object.values(CARDS).filter((card) => (tab === "cafe" ? !card.planet : card.planet === tab));
    const list = all.filter((card) => century === null || card.century === century)
      .sort((a, b) => a.cost - b.cost || TYPES.indexOf(a.type) - TYPES.indexOf(b.type));
    for (const { node } of cards) { node.destroy({ children: true }); }
    cards = list.map((card, i) => {
      const node = new Container({ eventMode: "static", cursor: "pointer", alpha: 0, hitArea: new Rectangle(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT) });
      const glow = new Graphics().roundRect(-CARD_WIDTH / 2 - 10, -CARD_HEIGHT / 2 - 10, CARD_WIDTH + 20, CARD_HEIGHT + 20, 32).fill(COLORS.lamp);
      const sprite = art.view();
      sprite.visible = false;
      const count = new Container({ position: { x: 0, y: CARD_HEIGHT / 2 + 10 } });
      const number = label(`×${copiesOf(card)}`, 32, { fontWeight: "900" });
      number.anchor.set(0.5);
      count.addChild(new Graphics().roundRect(-38, -23, 76, 46, 23).fill(COLORS.panel).stroke({ width: 4, color: COLORS.lamp }), number);
      const blank = new Graphics().roundRect(-CARD_WIDTH / 2, -CARD_HEIGHT / 2, CARD_WIDTH, CARD_HEIGHT, 24).fill(0x2a2040);
      node.addChild(glow, blank, sprite, count);
      const entry = { card, node, sprite, blank, glow, hovered: false, scale: 0.8 - i * 0.02 };
      node.on("pointerover", () => { entry.hovered = true; read(card.id); });
      node.on("pointerout", () => { entry.hovered = false; });
      node.on("pointertap", () => read(card.id));
      grid.addChild(node);
      return entry;
    });
    empty.visible = list.length === 0;

    const total = (type?: string) => list.reduce((sum, card) => sum + (!type || card.type === type ? copiesOf(card) : 0), 0);
    title.text = tab === "cafe" ? "Café cards" : tab !== "mine" ? PLANETS[tab].name
      : planets.length ? planets.map((id) => PLANETS[id].name).join(" + ") + (planets.length === 1 ? " + a random planet" : "") : "Two random planets";
    title.style.fill = tab === "cafe" ? COLORS.lamp : tab === "mine" ? COLORS.teal : PLANETS[tab].color;
    summary.text = tab === "cafe" ? "In every deck, whatever planets you pick"
      : tab === "mine" && planets.length < 2 ? (planets.length ? "The other planet is a surprise until you sit down" : "Stacked Coffee is always in. The cashier lets you choose the rest")
      : [plural(total(), "card"), plural(total("monster"), "monster"), plural(total("trick"), "Trick"), `${total("gear")} Gear`,
        ...(tab === "mine" && pile !== null ? [`${pile} left to draw`] : [])].join(" · ");
    for (const { id, chip } of tabs) { chip.set(id === tab); }
    for (const { id, chip } of centuries) { chip.set((id?.id ?? null) === century); }
    read(list.some((card) => card.id === selected) ? selected : list[0]?.id ?? "");
    layout(size.width, size.height);
  }

  function read(id: string) {
    selected = id;
    const card = CARDS[id];
    big.visible = facts.visible = meaning.visible = !!card;
    if (!card) { return; }
    big.show(id);
    const rarity = card.rarity[0].toUpperCase() + card.rarity.slice(1);
    facts.text = `${rarity} · ${CENTURIES.find((c) => c.id === card.century).name}`;
    const lines = card.trigger ? [`${TRIGGERS[card.trigger].name}: ${TRIGGERS[card.trigger].meaning}`] : ["No effect, just Power."];
    if (card.type === "gear") { lines.push(`${KEYWORDS[card.keyword].name}. ${ruleText(KEYWORDS[card.keyword])}`); }
    if (card.showdown) { lines.push("Can also be played in a showdown."); }
    meaning.text = lines.join("\n");
  }

  function layout(w: number, h: number) {
    size = { width: w, height: h };
    if (!root.visible) { return; }
    dim.clear().rect(0, 0, w, h).fill({ color: COLORS.space, alpha: 0.78 });
    const fit = Math.min(1, h / 700);
    const narrow = w / fit < 1000;
    const width = Math.min(w / fit - 24, 1300), height = Math.min(h / fit - 24, narrow ? 1400 : 860);
    page.scale.set(fit);
    page.position.set((w - width * fit) / 2, (h - height * fit) / 2);
    back.clear().roundRect(0, 0, width, height, 24).fill({ color: COLORS.panel, alpha: 0.98 }).stroke({ width: 2, color: COLORS.line });

    const area = narrow ? width - EDGE * 2 : width - SIDE - EDGE * 3;
    const perRow = narrow ? 3 : TABS.length;
    const tabWidth = (area - (perRow - 1) * 8) / perRow;
    tabs.forEach(({ chip }, i) => chip.place(EDGE + (i % perRow) * (tabWidth + 8), 20 + Math.floor(i / perRow) * 54, tabWidth));
    let y = narrow ? 134 : 82;
    title.position.set(EDGE, y);
    summary.position.set(EDGE, y + 37);
    if (narrow) { y += 72; }
    let x = EDGE + area;
    for (const { id, chip } of [...centuries].reverse()) {
      const chipWidth = id === null ? 56 : 116;
      x -= chipWidth;
      chip.place(x, y + (narrow ? 0 : 10), chipWidth);
      x -= 8;
    }
    centuryName.position.set(x - 4, y + (narrow ? 18 : 28));
    y += narrow ? 52 : 74;

    // as large as the cards can be with all of them in view
    const bottom = narrow ? height - CARD_HEIGHT * BIG - EDGE * 2 : height - EDGE;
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

    const left = narrow ? EDGE : width - EDGE - SIDE;
    const top = narrow ? bottom + EDGE : 20;
    big.position.set(left + (narrow ? CARD_WIDTH * BIG : SIDE) / 2, top + (CARD_HEIGHT * BIG) / 2);
    const column = narrow ? width - EDGE - SIDE : left;
    facts.position.set(column, narrow ? top : top + CARD_HEIGHT * BIG + 12);
    meaning.position.set(column, facts.y + 28);
    done.position.set(column, height - EDGE - 58);
    change.position.set(column, done.y - 54);
    status.position.set(column + SIDE / 2, done.y - 26);
  }

  function hide() { root.visible = false; }

  return {
    root,
    isOpen: () => root.visible,
    /** `left` is how many cards are still to be drawn, in a match. */
    show(deck: PlanetId[], left: number | null, changeDeck: (() => void) | null) {
      root.visible = true;
      planets = deck;
      pile = left;
      onChange = changeDeck;
      change.visible = changeDeck !== null;
      done.set(left === null ? "Done" : "Back to the table");
      status.text = "";
      century = null;
      open("mine");
    },
    hide,
    /** The next tab to the left or right. */
    turn(by: number) { open(TABS[(TABS.indexOf(tab) + by + TABS.length) % TABS.length]); },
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
