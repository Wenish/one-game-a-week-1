/** Sounds are made in code, so there's nothing to load. */
let audio: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/** Browsers only allow sound after a click or a key. */
export function allowSound() {
  const wake = () => {
    audio ??= new AudioContext();
    if (audio.state !== "running") { audio.resume().catch(() => {}); }
  };
  for (const type of ["pointerdown", "pointerup", "keydown"]) { addEventListener(type, wake, true); }
}

/** A glass cup hitting something: a few short, high rings. `pitch` 1 is on the floor, lower is duller. */
export function clink(volume: number, pitch = 1) {
  if (audio?.state !== "running" || volume <= 0) { return; }
  [2100, 3350, 4700].forEach((frequency, i) => {
    const start = audio.currentTime + i * 0.035;
    const loudness = new GainNode(audio, { gain: 0 });
    loudness.gain.setValueAtTime(volume * 0.07, start);
    loudness.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
    const ring = new OscillatorNode(audio, { frequency: frequency * pitch });
    ring.connect(loudness).connect(audio.destination);
    ring.start(start);
    ring.stop(start + 0.25);
  });
}

/** A quiet slurp: air and coffee bubbling past the lips. `volume` is 0 to 1. */
export function slurp(volume: number, seconds: number) {
  if (audio?.state !== "running" || volume <= 0) { return; }
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) { samples[i] = Math.random() * 2 - 1; }
  }
  const start = audio.currentTime;
  const source = new AudioBufferSourceNode(audio, { buffer: noise });
  const lips = new BiquadFilterNode(audio, { type: "bandpass", Q: 3.5, frequency: 700 });
  lips.frequency.setValueAtTime(700, start);
  lips.frequency.exponentialRampToValueAtTime(2300 + Math.random() * 400, start + seconds);
  // swells, flutters irregularly like bubbles, and ends with a short pull
  const flutter = Float32Array.from({ length: Math.round(seconds * 45) }, (_, i, all = Math.round(seconds * 45) - 1) =>
    i === 0 || i === all ? 0 : volume * 0.35 * Math.min(1, (i / all) * 3) * Math.min(1, (all - i) / 4) * (0.35 + 0.65 * Math.random()));
  const loudness = new GainNode(audio, { gain: 0 });
  loudness.gain.setValueCurveAtTime(flutter, start, seconds);
  source.connect(lips).connect(loudness).connect(audio.destination);
  source.start(start, Math.random() * 0.5, seconds);
}
