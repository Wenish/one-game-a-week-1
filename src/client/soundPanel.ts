import { audio } from "./sound.js";
import { CHANNELS, type Channel, type SoundId } from "./soundConfig.js";

/** What to play when a slider is let go, to hear how loud it is now. */
const SAMPLE: Partial<Record<Channel, SoundId>> = { master: "cardPlay", sfx: "cardPlay", ui: "click", ambience: "dishes" };

/** The volumes: page elements over the canvas, so sliders work with a finger, a mouse and the keyboard. */
export function createSoundPanel() {
  const root = document.createElement("div");
  root.id = "sound";
  root.hidden = true;
  root.innerHTML = `
    <form>
      <h2>Sound</h2>
      ${Object.entries(CHANNELS).map(([id, { name }]) => `<label><span>${name}</span><input type="range" name="${id}" min="0" max="100" /><output></output></label>`).join("")}
      <div class="row"><button class="mute" type="button"></button><button class="close" type="submit">Done</button></div>
    </form>`;
  document.body.append(root);
  const mute = root.querySelector<HTMLButtonElement>(".mute");
  const sliders = [...root.querySelectorAll("input")];

  function show() {
    for (const slider of sliders) {
      const percent = Math.round(audio.volume(slider.name as Channel) * 100);
      slider.value = String(percent);
      (slider.nextElementSibling as HTMLOutputElement).value = `${percent}%`;
    }
    mute.textContent = audio.isMuted() ? "Unmute" : "Mute all";
    root.classList.toggle("muted", audio.isMuted());
  }
  function close() {
    root.hidden = true;
    (document.activeElement as HTMLElement)?.blur();
  }

  for (const slider of sliders) {
    const channel = slider.name as Channel;
    slider.addEventListener("input", () => { audio.set({ channel, volume: Number(slider.value) / 100 }); show(); });
    slider.addEventListener("change", () => { if (SAMPLE[channel]) { audio.play(SAMPLE[channel]); } });
  }
  mute.addEventListener("click", () => { audio.set({ muted: !audio.isMuted() }); show(); });
  root.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); audio.play("click"); close(); });
  root.addEventListener("pointerdown", (e) => { if (e.target === root) { close(); } });
  root.addEventListener("keyup", (e) => e.stopPropagation());
  root.addEventListener("keydown", (e) => {
    e.stopPropagation(); // the arrow keys move a slider, not your guest
    if (e.key === "Escape") { close(); }
  });

  return {
    isOpen: () => !root.hidden,
    open() { root.hidden = false; show(); mute.focus(); },
    close,
  };
}
