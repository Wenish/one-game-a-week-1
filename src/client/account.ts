import { NAME_LENGTH, PASSWORD_LENGTH, type OwnProfile } from "../shared/collection.js";
import { canUseDiscord, discordTicket } from "./discord.js";

const KEYS = "moonhold-key";
/**
 * Both keys work like passwords. `session` is there while logged in; `guest` is who this browser is otherwise.
 * `discord` says that the session came from Discord, `out` that the player chose to log out.
 */
interface Keys { guest: string; session?: string | null; discord?: boolean; out?: boolean; }

const secret = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** Storage can be blocked where the game is embedded; then what a guest collects lasts until the page closes. */
function loadKeys(): Keys {
  let keys: Keys | null = null;
  try { keys = JSON.parse(localStorage.getItem(KEYS)); } catch { /* blocked */ }
  if (typeof keys?.guest === "string") { return keys; }
  keys = { guest: secret() };
  saveKeys(keys);
  return keys;
}
function saveKeys(keys: Keys) {
  try { localStorage.setItem(KEYS, JSON.stringify(keys)); } catch { /* blocked */ }
}

/**
 * Creating an account and logging in, also with Discord: a real form over the canvas, so password managers and phone keyboards work.
 * It also keeps this browser's key.
 */
export function createAccount(send: (type: "register" | "login" | "logout" | "discord", data: object) => boolean) {
  const keys = loadKeys();
  const root = document.createElement("div");
  root.id = "account";
  root.hidden = true;
  root.innerHTML = `
    <form>
      <h2></h2>
      <p class="about"></p>
      <label>Name<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="${NAME_LENGTH.min}" maxlength="${NAME_LENGTH.max}" /></label>
      <label>Password<input name="password" type="password" required minlength="${PASSWORD_LENGTH.min}" maxlength="${PASSWORD_LENGTH.max}" /></label>
      <p class="error" role="alert"></p>
      <button class="primary" type="submit"></button>
      <button class="discord" type="button"></button>
      <p class="note">Everyone in the café then sees your Discord name.</p>
      <div class="row"><button class="swap" type="button"></button><button class="close" type="button">Close</button></div>
    </form>`;
  document.body.append(root);
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const form = find<HTMLFormElement>("form");
  const [heading, about, error, submit, swap] = ["h2", ".about", ".error", ".primary", ".swap"].map((s) => find(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLButtonElement, HTMLButtonElement];
  const discord = find<HTMLButtonElement>(".discord"), note = find(".note");
  const [name, password] = [...root.querySelectorAll("input")];

  let mode: "register" | "login" | "in" = "register";
  let account: string | null = null, discordName: string | null = null;
  let asked: "register" | "login" | "logout" | "discord" | null = null;
  /** Discord was asked who this is, which can take as long as the player likes. */
  let waiting = false;

  function show(next: typeof mode, text = "") {
    mode = next;
    heading.textContent = mode === "in" ? `Logged in as ${discordName ?? account}` : mode === "login" ? "Log in" : "Create an account";
    about.textContent = mode === "in" ? `Your cards, coins and deck are saved with your account. ${!discordName ? "Log in with the same name" : account ? `Log in with Discord or as ${account}` : "Log in with Discord"} on any device to use them.`
      : mode === "login" ? "Your account's cards and coins take the place of what you have here as a guest. That stays on this browser for when you log out."
      : "Keeps the cards, coins and deck you have now, and brings them to any device. Only you see this name. There's no email, so a forgotten password can't be reset.";
    for (const input of [name, password]) { input.parentElement.hidden = input.disabled = mode === "in"; }
    password.autocomplete = mode === "login" ? "current-password" : "new-password";
    submit.textContent = mode === "in" ? "Log out" : mode === "login" ? "Log in" : "Create account";
    swap.hidden = mode === "in";
    swap.textContent = mode === "login" ? "I'm new here" : "I have an account";
    discord.hidden = note.hidden = !canUseDiscord || (mode === "in" && discordName !== null);
    discord.textContent = waiting ? "Waiting for Discord…" : mode === "in" ? "Connect Discord" : "Continue with Discord";
    error.textContent = text;
    submit.disabled = asked !== null;
    discord.disabled = asked !== null || waiting;
  }
  function ask(type: typeof asked, data: object) {
    if (!send(type, data)) { return show(mode, "The café is out of reach. Try again in a moment"); }
    asked = type;
    show(mode);
  }
  /** Returns what went wrong, or null once the server was asked. Call it right in a click: it opens a window. */
  async function signIn(): Promise<string | null> {
    if (asked || waiting) { return null; }
    const before = keys.session;
    waiting = true;
    show(mode);
    let problem: string | null = null;
    try {
      const ticket = await discordTicket();
      // unless they logged in another way in the meantime
      if (!asked && keys.session === before) {
        if (send("discord", { ticket, key: keys.session })) { asked = "discord"; } else { problem = "The café is out of reach. Try again in a moment"; }
      }
    } catch (e) {
      problem = (e as Error).message;
    }
    waiting = false;
    show(mode, problem ?? "");
    return problem;
  }
  function close() {
    root.hidden = true;
    password.value = "";
    (document.activeElement as HTMLElement)?.blur();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (asked) { return; }
    if (mode === "in") { ask("logout", { key: keys.session, guest: keys.guest }); } else { ask(mode, { name: name.value, password: password.value }); }
  });
  swap.addEventListener("click", () => show(mode === "login" ? "register" : "login"));
  discord.addEventListener("click", signIn);
  find(".close").addEventListener("click", close);
  root.addEventListener("pointerdown", (e) => { if (e.target === root) { close(); } });
  root.addEventListener("keyup", (e) => e.stopPropagation());
  root.addEventListener("keydown", (e) => {
    e.stopPropagation(); // typing here doesn't walk or play
    if (e.key === "Escape") { close(); }
  });

  return {
    /** Tells the server who this is. */
    key: () => keys.session ?? keys.guest,
    isOpen: () => !root.hidden,
    open() {
      root.hidden = false;
      const known = account !== null || discordName !== null;
      show(known ? "in" : "register");
      (known ? submit : name).focus();
    },
    close,
    signIn,
    /** Inside Discord people are signed in by themselves, unless they logged out or use a name and password. */
    signsInAlone: () => !asked && !keys.out && (!keys.session || keys.discord === true),
    set(profile: OwnProfile) { account = profile.account; discordName = profile.discord; },
    /** The server's answer. Returns what to tell the player, or null when it didn't work. */
    answer({ key, claimed, profile, error }: { key?: string | null; claimed?: boolean; profile?: OwnProfile; error?: string }): string | null {
      const type = asked;
      asked = null;
      if (error) { show(mode, error); return null; }
      keys.session = key;
      // the guest became the account, so the next guest here is someone new
      if (type === "register" || claimed) { keys.guest = secret(); }
      keys.discord = type === "discord";
      keys.out = type === "logout";
      saveKeys(keys);
      if (!root.hidden) { close(); }
      return type === "discord" ? `Welcome, ${profile.discord}!` : type === "register" ? "Account created. Your collection is safe" : type === "login" ? "Welcome back!" : "Logged out";
    },
    /** The connection was lost before an answer came. Returns whether it was about Discord. */
    giveUp(): boolean {
      const type = asked;
      asked = null;
      if (type) { show(mode, "The connection was lost. Try again"); }
      return type === "discord";
    },
  };
}
