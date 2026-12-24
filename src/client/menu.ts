import { Container, FillGradient, Graphics, Rectangle } from "pixi.js";
import { CARDS, PLANETS, PLANET_IDS, keywordName, keywordTerm, type PlanetId } from "../shared/cards.js";
import { BOOSTER_PRICE, COINS, ENERGY_BOOSTER_PRICE, STAMPS, boosterPrice, freshProfile, isEnergy, isFree, planetsOf, type BoosterKind, type OwnProfile } from "../shared/collection.js";
import { drawPack } from "./booster.js";
import { audio } from "./sound.js";
import { PALETTE, mixColor } from "./style.js";
import { COLORS, label } from "./theme.js";
import { Button, panel, soundButton, tile as surface, type Tooltip } from "./widgets.js";

const TILE = { width: 172, height: 208, gap: 16 };
/** How tall the cashier's panel is. */
const COUNTER = 382;

const shades = new Map<number, FillGradient>();
/** A ball lit from the top left, that falls into plum on the other side. */
function planetShade(color: number): FillGradient {
  if (!shades.has(color)) {
    shades.set(color, new FillGradient({
      type: "radial", center: { x: 0.34, y: 0.28 }, innerRadius: 0, outerCenter: { x: 0.45, y: 0.42 }, outerRadius: 0.62, textureSpace: "local",
      colorStops: [[0, mixColor(color, 0xffffff, 0.55)], [0.3, color], [0.72, mixColor(color, PALETTE.plum, 0.6)], [1, mixColor(color, PALETTE.void, 0.8)]].map(([offset, tone]) => ({ offset, color: tone })),
    }));
  }
  return shades.get(color);
}

export function drawPlanet(g: Graphics, id: PlanetId, x: number, y: number, r: number, ring = 4) {
  const { color } = PLANETS[id];
  if (r > 20) { for (const [out, alpha] of [[1.5, 0.05], [1.28, 0.08], [1.12, 0.14]]) { g.circle(x, y, r * out).fill({ color, alpha }); } }
  g.circle(x, y, r).fill(planetShade(color));
  g.ellipse(x - r * 0.05, y - r * 0.3, r * 0.82, r * 0.12).fill({ color: 0xffffff, alpha: 0.12 });
  g.ellipse(x + r * 0.1, y + r * 0.28, r * 0.84, r * 0.17).fill({ color: PALETTE.void, alpha: 0.22 });
  g.moveTo(x + r * 0.96 * Math.cos(0.25), y + r * 0.96 * Math.sin(0.25)).arc(x, y, r * 0.96, 0.25, 1.9).stroke({ width: Math.max(1, r * 0.06), color: PALETTE.pink, alpha: 0.7 });
  if (id === "vitrix" || id === "nocthra") {
    g.ellipse(x, y, r * 1.45, r * 0.32).stroke({ width: ring, color: COLORS.text, alpha: 0.7 });
  }
}

export interface MenuActions {
  /** The primary button on the café floor. */
  act(): void;
  /** The second button at the coffee machine. */
  cappuccino(): void;
  sip(): void;
  /** Lets go of the cup. */
  drop(): void;
  /** Opens the deck browser. */
  browse(): void;
  /** Opens the cashier's single cards: those for sale, or your own to sell. */
  trade(view: "shop" | "own"): void;
  /** Takes the free starter deck. */
  starter(planets: PlanetId[]): void;
  /** Buys a booster, or opens a free one. */
  booster(kind: BoosterKind): void;
  account(): void;
  sound(): void;
  cancel(): void;
}

/** What lies over the café: the floor's buttons, the cashier's shop, and the short wait for an opponent. */
export function createMenu(tooltip: Tooltip, saved: PlanetId[], actions: MenuActions) {
  const root = new Container();
  const title = label("Moonhold Café", 46, { fontWeight: "900", dropShadow: { color: COLORS.pink, blur: 14, distance: 0, alpha: 0.9 } });
  title.anchor.set(0.5);
  const hint = label("", 18, { fontWeight: "600", stroke: { color: COLORS.space, width: 5 } });
  hint.anchor.set(0.5);
  root.addChild(title, hint);

  // --- walking around ---
  const floor = new Container();
  const act = new Button("Play", 300, 66, "primary", actions.act);
  const deck = new Button("Deck", 250, 46, "quiet", actions.browse);
  tooltip.attach(deck, () => ({ title: "Your deck", text: "Build it from the cards you own, and see which ones are still out there." }));
  // the other coffee, next to the main button, and what to do with the cup in your hand
  const cappuccino = new Button("Cappuccino", 200, 66, "primary", actions.cappuccino);
  const sip = new Button("", 146, 46, "quiet", actions.sip);
  const drop = new Button("", 96, 46, "quiet", actions.drop);
  for (const button of [cappuccino, sip, drop]) { button.visible = false; }
  floor.addChild(act, deck, cappuccino, sip, drop);

  // --- coins, stamps and account ---
  const wallet = new Container();
  const coins = label("", 24, { fontWeight: "900", fill: COLORS.lamp });
  coins.position.set(46, 8);
  const stamps = new Graphics();
  wallet.addChild(panel(252, 48), new Graphics().circle(27, 24, 12).fill(COLORS.lampDeep).circle(27, 23, 11).fill(COLORS.lamp).star(27, 23, 5, 6, 3).fill(COLORS.lampDeep), coins, stamps);
  tooltip.attach(wallet, () => ({
    title: "Coins and stamps",
    text: `A win against a player gives ${COINS.win} coins, a loss ${COINS.loss}. Against a bot it's ${COINS.botWin} and ${COINS.botLoss}. Your first win each day gives ${COINS.firstWin} more.\nEvery finished match is a stamp, won or lost. ${STAMPS} stamps are a free booster.`,
  }));
  const account = new Button("Log in", 150, 46, "quiet", actions.account);
  tooltip.attach(account, () => profile.discord ? { title: profile.discord, text: "Signed in with Discord. Your collection is saved with your account." }
    : profile.account ? { title: profile.account, text: "Your collection is saved with your account." }
    : { title: "Playing as a guest", text: "Your collection is only on this browser. Create an account to keep it and to play from anywhere." });

  const sound = soundButton(46, actions.sound);
  tooltip.attach(sound, () => ({ title: "Sound", text: "Volumes and mute." }));

  // --- the cashier ---
  let profile: OwnProfile = { ...freshProfile(), account: null, discord: null };
  /** The two planets of the starter deck, and then the one booster picked. */
  let picked = saved;
  let chosen: BoosterKind | null = null;
  const canOpen = (kind: BoosterKind) => profile.starter && (isFree(kind, profile) || profile.coins >= boosterPrice(kind));
  const picker = new Container({ visible: false });
  const width = TILE.width * 4 + TILE.gap * 3 + 48;
  const heading = label("", 19, { fill: COLORS.muted });
  heading.anchor.set(0.5);
  heading.position.set(width / 2, 30);
  picker.addChild(panel(width, COUNTER), heading);
  const order = new Button("Order", 300, 68, "primary", take);
  order.position.set(width / 2 - 150, 290);

  const browse = new Button("", 194, 50, "quiet", () => { if (profile.starter) { actions.trade("shop"); } else { actions.browse(); } });
  browse.position.set(width - 24 - 194, 299);
  tooltip.attach(browse, () => (profile.starter ? { title: "Buy single cards", text: "Exactly the card you're after, if another player sold it here." } : null));
  const sell = new Button("Sell my cards", 194, 50, "quiet", () => actions.trade("own"));
  sell.position.set(24, 299);
  tooltip.attach(sell, () => ({ title: "Sell my cards", text: "Coins for cards you don't need. What's in your deck stays yours." }));
  const close = new Button("Close", 100, 38, "quiet", () => show(floor));
  close.position.set(width - 112, 9);
  close.hitArea = new Rectangle(-12, -26, 124, 70); // easier to hit on a phone, where it's small

  // the energy booster is only there once you have your starter deck, and the others make room for it
  const tiles = [...PLANET_IDS, "energy" as const].map((id) => {
    const tile = new Container({ cursor: "pointer" });
    const back = new Graphics();
    const art = new Graphics();
    const name = label(id === "energy" ? "Energy" : PLANETS[id].name, 22, { fontWeight: "800" });
    const keyword = label("", 16, { fill: COLORS.muted });
    const price = label("", 18, { fontWeight: "900" });
    for (const text of [name, keyword, price]) { text.anchor.set(0.5); }
    tile.addChild(back, art, name, keyword, price);
    tooltip.attach(tile, () => {
      if (id === "energy") { return { title: "Energy booster", text: `3 energy cards of any planet for ${ENERGY_BOOSTER_PRICE} coins: 2 commons and 1 uncommon. With luck a common is an uncommon, a rare or even a super rare instead, and the uncommon a rare. They can be graded at the counter on the left too.` }; }
      if (profile.starter) { return { title: `${PLANETS[id].name} booster`, text: "5 cards: 3 commons, 1 uncommon and 1 rare. With luck the rare is a super rare. Cards you have fewer than 2 of come up more often, and you can sell your spares here. Look at their condition: clean ones are worth a grade at the counter on the left." }; }
      const { name, style, ability, value } = PLANETS[id];
      const keyword = keywordTerm(ability, value);
      return { title: name, text: `${style}\n${keyword.name}: ${keyword.meaning}` };
    });
    tile.on("pointertap", () => {
      audio.play("click");
      if (profile.starter) { chosen = id; } else if (id !== "energy") { picked = picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id].slice(-2); }
      redraw();
    });
    picker.addChild(tile);
    return { id, tile, back, art, name, keyword, price };
  });
  function take() {
    if (!order.enabled) { return; }
    if (profile.starter) { actions.booster(chosen); } else { actions.starter(picked); }
  }
  picker.addChild(order, browse, sell, close);

  function redraw() {
    const shop = profile.starter;
    const count = shop ? tiles.length : PLANET_IDS.length, tileWidth = (width - 48 - TILE.gap * (count - 1)) / count;
    tiles.forEach(({ id, tile, back, art, name, keyword, price }, i) => {
      tile.visible = i < count;
      const on = shop ? chosen === id : id !== "energy" && picked.includes(id);
      const color = id === "energy" ? COLORS.lamp : PLANETS[id].color;
      tile.position.set(24 + i * (tileWidth + TILE.gap), 56);
      name.position.set(tileWidth / 2, shop ? 134 : 146);
      keyword.position.set(tileWidth / 2, shop ? 158 : 173);
      price.position.set(tileWidth / 2 + 11, 185);
      price.visible = shop;
      art.clear();
      art.position.set(tileWidth / 2, shop ? 64 : 74);
      if (shop) {
        const free = isFree(id, profile), short = !canOpen(id);
        price.text = free ? "Free" : String(boosterPrice(id));
        price.style.fill = free ? COLORS.teal : short ? COLORS.muted : COLORS.lamp;
        drawPack(art, id, 0.3);
        // a coin before the price
        const x = 11 - price.width / 2 - 14, y = 185 - 64;
        if (free) { price.x = tileWidth / 2; } else { art.circle(x, y + 1, 9).fill(COLORS.lampDeep).circle(x, y, 8).fill(short ? COLORS.muted : COLORS.lamp).star(x, y, 5, 4.5, 2.2).fill(COLORS.lampDeep); }
      } else if (id !== "energy") { drawPlanet(art, id, 0, 0, 42); }
      const cards = Object.values(CARDS).filter((card) => (id === "energy" ? isEnergy(card) : card.planet === id));
      keyword.text = shop || id === "energy" ? `${cards.filter((card) => profile.cards[card.id]).length} of ${cards.length} found` : keywordName(PLANETS[id].ability, PLANETS[id].value);
      surface(back.clear(), 0, 0, tileWidth, TILE.height, 16, on ? color : null);
    });
    browse.set(shop ? "Buy single cards" : "Browse cards");
    sell.visible = shop;
    heading.text = shop && chosen === "energy" ? "Energy booster: 2 commons and 1 uncommon, or better" : shop ? "Boosters: 3 commons, 1 uncommon and 1 rare" : "Welcome! Pick two planets for your free starter deck";
    if (shop && chosen) {
      const price = boosterPrice(chosen), short = price - profile.coins;
      order.set(isFree(chosen, profile) ? `Open for free${profile.packs > 1 ? ` (${profile.packs})` : ""}` : short > 0 ? `${short} coins short` : `Buy for ${price} coins`, canOpen(chosen));
    } else {
      order.set(picked.length === 2 ? "Take my starter deck" : picked.length === 1 ? "Pick one more" : "Pick two planets", picked.length === 2);
    }
    deck.set(shop ? `Deck: ${planetsOf(profile.deck).map((id) => PLANETS[id].name).join(" + ")}` : "Cards");
    coins.text = String(profile.coins);
    account.set(profile.discord ?? profile.account ?? "Log in");
    stamps.clear();
    for (let i = 0; i < STAMPS; i++) {
      const x = 132 + i * 25, on = i < profile.stamps;
      stamps.circle(x + 7, 24, 4).stroke({ width: 2.5, color: on ? COLORS.teal : COLORS.off }).roundRect(x - 8, 16, 15, 16, 4).fill(on ? COLORS.teal : COLORS.off);
    }
  }
  redraw();

  // --- waiting ---
  const waiting = new Container({ visible: false });
  const status = label("", 28, { fontWeight: "800" });
  const detail = label("", 18, { fill: COLORS.muted });
  for (const [text, y] of [[status, 56], [detail, 98]] as const) {
    text.anchor.set(0.5);
    text.position.set(230, y);
  }
  const cancel = new Button("Cancel", 150, 48, "quiet", actions.cancel);
  cancel.position.set(155, 134);
  waiting.addChild(panel(460, 210), status, detail, cancel);
  root.addChild(floor, picker, waiting, wallet, account, sound);
  let size = { width: 1280, height: 720 };
  const roomy = () => size.width > 860;

  function show(screen: Container) {
    for (const each of [floor, picker, waiting]) { each.visible = each === screen; }
    title.visible = hint.visible = screen === floor;
    wallet.visible = screen !== waiting;
    account.visible = sound.visible = screen === floor;
    tooltip.hide();
  }

  return {
    root,
    /** The primary action, for Space. */
    press: () => { if (floor.visible) { actions.act(); } else if (picker.visible) { take(); } },
    setProfile(next: OwnProfile) {
      profile = next;
      if (profile.starter) { chosen ??= planetsOf(profile.deck)[0] ?? PLANET_IDS[0]; }
      redraw();
    },
    /** There's something to pick up at the cashier. */
    offer: () => (!profile.starter ? "starter" : profile.packs > 0 ? "free" : profile.coins >= BOOSTER_PRICE ? "booster" : null),
    canOpen,
    walking: () => root.visible && floor.visible,
    ordering: () => root.visible && picker.visible,
    /** How far from the bottom the chat goes, if it reaches this far from the left: beside what's in the middle, or above it. */
    chatBottom(right: number) {
      const [half, top] = picker.visible ? [picker.width / 2, picker.height + 36] : waiting.visible ? [230, 246] : [260, drop.visible ? 256 : 200];
      return right + 12 > size.width / 2 - half ? top : 24;
    },
    showFloor: () => show(floor),
    /** Where the list of first steps goes: over the buttons at the right, or under the ones at the top on phones. */
    guideArea: () => ({ width: size.width, right: roomy() ? size.width - 20 : size.width / 2 + 260, bottom: size.height - (drop.visible ? 142 : 86), top: 144, narrow: !roomy() }),
    showPicker: () => show(picker),
    showWaiting(heading: string, text: string) {
      if (!waiting.visible) { show(waiting); }
      status.text = heading;
      detail.text = text;
    },
    /** What the primary button does here, and one line about where to go. */
    advise(action: string, text: string) {
      act.set(action);
      if (hint.text !== text) { hint.text = text; }
    },
    /** Whether there are two coffees to choose from, and the cup in your hand: `sips` is null for one you don't drink yourself. */
    serve(choosing: boolean, cup: { sips: number | null; keys: boolean } | null) {
      const { width: w, height: h } = size;
      cappuccino.visible = choosing;
      act.resize(choosing ? 200 : 300);
      act.x = w / 2 - (choosing ? 206 : 150);
      cappuccino.position.set(w / 2 + 6, h - 90);
      drop.visible = cup !== null;
      sip.visible = cup !== null && cup.sips !== null;
      if (!cup) { return; }
      const left = roomy() ? w - 270 : w / 2 - 125, y = roomy() ? h - 128 : h - 240;
      sip.set(cup.sips ? `Sip${cup.keys ? " (E)" : ""}, ${cup.sips} left` : "Empty", !!cup.sips);
      sip.position.set(left, y);
      drop.resize(sip.visible ? 96 : 250);
      drop.set(cup.keys ? "Drop (Q)" : "Drop");
      drop.position.set(sip.visible ? left + 154 : left, y);
    },
    layout(w: number, h: number) {
      size = { width: w, height: h };
      title.position.set(roomy() ? 24 + title.width / 2 : w / 2, 44);
      wallet.position.set(roomy() ? w - 276 : w / 2 - 208, roomy() ? 20 : 84);
      account.position.set(roomy() ? w - 438 : w / 2 + 54, roomy() ? 21 : 85);
      sound.position.set(roomy() ? w - 494 : w / 2 + 214, account.y);
      act.position.set(w / 2 - 150, h - 90);
      deck.position.set(roomy() ? w - 270 : w / 2 - 125, roomy() ? h - 72 : h - 148);
      hint.position.set(w / 2, roomy() ? h - 112 : h - 172);
      const fit = Math.min(1, (w - 24) / width);
      picker.scale.set(fit);
      picker.position.set((w - width * fit) / 2, h - COUNTER * fit - 24);
      waiting.position.set((w - 460) / 2, h - 234);
    },
  };
}
