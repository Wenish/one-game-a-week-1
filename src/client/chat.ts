import { CHAT_LENGTH } from "../shared/lobby.js";

/**
 * The line you type in on the café floor. It's a real text field over the canvas, so phone keyboards,
 * emoji pickers and other alphabets work. What's said shows up as bubbles in `lobby.ts`.
 */
export function createChat(canvas: HTMLCanvasElement, actions: { say(text: string): boolean; typing(on: boolean): void }) {
  const input = document.createElement("input");
  input.id = "chat";
  input.type = "text";
  input.maxLength = CHAT_LENGTH;
  input.placeholder = "Say something, Enter to send";
  input.setAttribute("aria-label", "Say something to everyone in the café");
  input.autocomplete = "off";
  input.enterKeyHint = "send";
  input.hidden = true;
  document.body.append(input);

  let typing = false;
  function setTyping(on: boolean) {
    if (typing !== on) { typing = on; actions.typing(on); }
  }
  /** What was typed but not sent stays for next time. */
  function close() {
    if (input.hidden) { return; }
    input.hidden = true;
    input.blur();
    setTyping(false);
  }
  const update = () => setTyping(input.value.trim() !== "");

  input.addEventListener("input", update);
  input.addEventListener("blur", close);
  input.addEventListener("keyup", (e) => e.stopPropagation());
  input.addEventListener("keydown", (e) => {
    e.stopPropagation(); // letters here don't walk, and Enter doesn't play
    if (e.isComposing) { return; }
    if (e.key === "Escape") { close(); }
    if (e.key === "Enter") {
      e.preventDefault();
      if (!input.value.trim() || actions.say(input.value)) { input.value = ""; close(); }
    }
  });
  // Clicking the floor walks there without leaving the text field
  canvas.addEventListener("mousedown", (e) => { if (!input.hidden) { e.preventDefault(); } });

  return {
    isOpen: () => !input.hidden,
    open() {
      input.hidden = false;
      input.focus();
      update();
    },
    close,
    /** Its distance from the bottom, or null for the top, where a phone's keyboard can't cover it. */
    place(bottom: number | null) {
      input.style.top = bottom === null ? "12px" : "auto";
      input.style.bottom = bottom === null ? "auto" : `${bottom}px`;
    },
  };
}
