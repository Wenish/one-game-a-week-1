import { NAME_LENGTH, PASSWORD_LENGTH } from "../shared/collection.js";

const KEYS = "moonhold-key";
/** Both work like passwords. `session` is there while logged in; `guest` is who this browser is otherwise. */
interface Keys { guest: string; session?: string | null; }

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
 * Creating an account and logging in: a real form over the canvas, so password managers and phone keyboards work.
 * It also keeps this browser's key.
 */
export function createAccount(send: (type: "register" | "login" | "logout", data: object) => boolean) {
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
      <div class="row"><button class="swap" type="button"></button><button class="close" type="button">Close</button></div>
    </form>`;
  document.body.append(root);
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const form = find<HTMLFormElement>("form");
  const [heading, about, error, submit, swap] = ["h2", ".about", ".error", ".primary", ".swap"].map((s) => find(s)) as [HTMLElement, HTMLElement, HTMLElement, HTMLButtonElement, HTMLButtonElement];
  const [name, password] = [...root.querySelectorAll("input")];

  let mode: "register" | "login" | "in" = "register";
  let account: string | null = null;
  let asked: "register" | "login" | "logout" | null = null;

  function show(next: typeof mode, text = "") {
    mode = next;
    heading.textContent = mode === "in" ? `Logged in as ${account}` : mode === "login" ? "Log in" : "Create an account";
    about.textContent = mode === "in" ? "Your cards, coins and deck are saved with your account. Log in with the same name on any device to use them."
      : mode === "login" ? "Your account's cards and coins take the place of what you have here as a guest. That stays on this browser for when you log out."
      : "Keeps the cards, coins and deck you have now, and brings them to any device. Only you see this name. There's no email, so a forgotten password can't be reset.";
    for (const input of [name, password]) { input.parentElement.hidden = input.disabled = mode === "in"; }
    password.autocomplete = mode === "login" ? "current-password" : "new-password";
    submit.textContent = mode === "in" ? "Log out" : mode === "login" ? "Log in" : "Create account";
    swap.hidden = mode === "in";
    swap.textContent = mode === "login" ? "I'm new here" : "I have an account";
    error.textContent = text;
    submit.disabled = asked !== null;
  }
  function ask(type: typeof asked, data: object) {
    if (!send(type, data)) { return show(mode, "The café is out of reach. Try again in a moment"); }
    asked = type;
    show(mode);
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
      show(account ? "in" : "register");
      (account ? submit : name).focus();
    },
    close,
    set(current: string | null) { account = current; },
    /** The server's answer. Returns what to tell the player, or null when it didn't work. */
    answer({ key, error }: { key?: string | null; error?: string }): string | null {
      const type = asked;
      asked = null;
      if (error) { show(mode, error); return null; }
      keys.session = key;
      // the guest became the account, so the next guest here is someone new
      if (type === "register") { keys.guest = secret(); }
      saveKeys(keys);
      close();
      return type === "register" ? "Account created. Your collection is safe" : type === "login" ? "Welcome back!" : "Logged out";
    },
    /** The connection was lost before an answer came. */
    giveUp() { if (asked) { asked = null; show(mode, "The connection was lost. Try again"); } },
  };
}
