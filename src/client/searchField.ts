/**
 * The text field that looks for cards. Like the chat it's a real page element over the canvas, so phone keyboards and
 * other alphabets work. `changed` gets what's typed, every time it changes, and `left` is called when you stop writing.
 */
export function createSearchField(changed: (text: string) => void, left: () => void) {
  const input = document.createElement("input");
  input.id = "search";
  input.type = "search";
  input.maxLength = 40;
  input.placeholder = "Search cards";
  input.setAttribute("aria-label", "Search cards by name, type, rarity or text");
  input.autocomplete = "off";
  input.spellcheck = false;
  input.enterKeyHint = "search";
  input.hidden = true;
  document.body.append(input);
  let placed = "";
  input.addEventListener("input", () => changed(input.value));
  input.addEventListener("blur", left);
  input.addEventListener("keyup", (e) => e.stopPropagation());
  input.addEventListener("keydown", (e) => {
    e.stopPropagation(); // letters here don't walk or turn pages, and Space doesn't close the screen
    if (e.isComposing) { return; }
    if (e.key === "Enter") { input.blur(); }
    if (e.key === "Escape") {
      e.preventDefault();
      // first it empties the field, then it leaves it
      if (input.value) { input.value = ""; changed(""); } else { input.blur(); }
    }
  });
  return {
    clear() { input.value = ""; },
    leave() { input.blur(); },
    writes: () => document.activeElement === input,
    show(on: boolean) { if (input.hidden === on) { input.hidden = !on; } },
    /** Where it goes, in CSS pixels. */
    place(left: number, top: number, width: number, height: number) {
      const key = [left, top, width, height].map(Math.round).join();
      if (key === placed) { return; }
      placed = key;
      Object.assign(input.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`, fontSize: `${Math.max(16, height * 0.42)}px`, borderRadius: `${height * 0.25}px` });
    },
  };
}
