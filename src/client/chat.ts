import { CHAT_LENGTH } from "../shared/lobby.js";

/** How many lines the log keeps. */
const LOG_LINES = 200;

/** Where the box goes, in CSS pixels. Without `bottom` it's at the top, where a phone's keyboard can't cover it. */
export interface ChatSpot { left: number; bottom: number | null; width: number; logHeight: number; font: number; faint: boolean }

/**
 * The chat at the bottom left: what was said, scrollable, over the line you type in. They're real page elements
 * over the canvas, so scrolling, phone keyboards, emoji pickers and other alphabets work. The bubbles are in `lobby.ts`.
 * `opened` is called when you start writing, and clicks on the canvas don't end it while `stay()` is true.
 */
export function createChat(canvas: HTMLCanvasElement, actions: { say(text: string): boolean; typing(on: boolean): void; opened(): void; stay(): boolean }) {
  const box = document.createElement("div");
  box.id = "chat";
  const log = document.createElement("div");
  log.className = "log";
  log.setAttribute("role", "log");
  log.hidden = true;
  const input = document.createElement("input");
  input.type = "text";
  input.maxLength = CHAT_LENGTH;
  input.setAttribute("aria-label", "Say something to everyone in the café");
  input.autocomplete = "off";
  input.enterKeyHint = "send";
  box.append(log, input);
  document.body.append(box);

  let open = false, typing = false;
  /** Reading the newest line. Scrolled up, new lines don't move what you read. */
  let atEnd = true;
  let placed = "";
  const invite = () => { input.placeholder = matchMedia("(pointer: coarse)").matches ? "Tap to chat" : "Press Enter to chat"; };
  invite();
  const scrollToEnd = () => { if (atEnd) { log.scrollTop = log.scrollHeight; } };
  function setTyping(on: boolean) {
    if (typing !== on) { typing = on; actions.typing(on); }
  }
  const update = () => setTyping(input.value.trim() !== "");
  /** What was typed but not sent stays for next time. */
  const close = () => input.blur();

  log.addEventListener("scroll", () => { atEnd = log.scrollTop + log.clientHeight > log.scrollHeight - 8; });
  input.addEventListener("input", update);
  input.addEventListener("focus", () => {
    open = true;
    box.classList.add("open");
    input.placeholder = "Enter to send";
    actions.opened();
    update();
  });
  input.addEventListener("blur", () => {
    open = false;
    box.classList.remove("open");
    invite();
    setTyping(false);
  });
  input.addEventListener("keyup", (e) => e.stopPropagation());
  input.addEventListener("keydown", (e) => {
    e.stopPropagation(); // letters here don't walk, and Space doesn't play
    if (e.isComposing) { return; }
    if (e.key === "Escape") { close(); }
    if (e.key === "Enter" && !e.repeat) {
      e.preventDefault();
      if (!input.value.trim() || actions.say(input.value)) { input.value = ""; atEnd = true; close(); }
    }
  });
  // Clicking the floor walks there without leaving the text field
  canvas.addEventListener("mousedown", (e) => { if (open && actions.stay()) { e.preventDefault(); } });

  return {
    isOpen: () => open,
    open() {
      box.style.visibility = "visible"; // or it can't get the focus
      input.focus();
    },
    close,
    show(on: boolean) { box.style.visibility = on ? "visible" : "hidden"; },
    /** The area it covers on screen. */
    bounds: () => box.getBoundingClientRect(),
    /** Adds what someone said to the log. */
    add(name: string, color: number, text: string) {
      const line = document.createElement("p");
      const who = document.createElement("b");
      who.textContent = name;
      who.style.color = `#${color.toString(16).padStart(6, "0")}`;
      line.append(who, ` ${text}`);
      log.append(line);
      log.hidden = false;
      if (log.childElementCount > LOG_LINES) { log.firstElementChild.remove(); }
      scrollToEnd();
    },
    place(spot: ChatSpot) {
      const key = JSON.stringify(spot);
      if (key === placed) { return; }
      placed = key;
      box.classList.toggle("faint", spot.faint);
      box.style.left = `${spot.left}px`;
      box.style.width = `${spot.width}px`;
      box.style.top = spot.bottom === null ? "12px" : "auto";
      box.style.bottom = spot.bottom === null ? "auto" : `${spot.bottom}px`;
      box.style.fontSize = `${spot.font}px`;
      log.style.maxHeight = `${spot.logHeight}px`;
      scrollToEnd();
    },
  };
}
