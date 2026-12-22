declare global { interface Window { loadingFailed(): void; } }

/** The loading screen. It's drawn by `index.html`, so it's there before any of this code is. */
export function createLoading() {
  const root = document.getElementById("loading");
  const status = root.querySelector(".status");
  let open = true;
  const progress = (to: number, seconds: number) => {
    root.style.setProperty("--pace", `${seconds}s`);
    root.style.setProperty("--progress", String(to));
  };
  return {
    isOpen: () => open,
    say(text: string) { status.textContent = text; },
    /** Shows what's happening and how far it is, 0 to 1. Await it before something that keeps the page busy, so it's painted. */
    step(text: string, to: number) {
      status.textContent = text;
      progress(to, 1.5);
      return new Promise((resolve) => setTimeout(resolve, 50));
    },
    /** Everything behind it is drawn: the moon comes all the way up, and the screen fades. */
    finish() {
      open = false;
      progress(1, 0.35);
      setTimeout(() => root.classList.add("done"), 300);
      setTimeout(() => root.remove(), 1100);
    },
    fail() { if (open) { window.loadingFailed(); } },
  };
}
