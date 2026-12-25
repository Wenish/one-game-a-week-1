import { AMBIENT_IN_MATCH, CAFE, CHANNELS, FADE, MUSIC, SOUNDS, type Channel, type Scene, type Sound, type SoundId } from "./soundConfig.js";

/** Plays what's listed in `soundConfig.ts`: sounds and loops go through their channel, then through "master". */
const SETTINGS = "moonhold-sound";
const channels = Object.keys(CHANNELS) as Channel[];

/** `mix` 2 is since the café became quieter. */
interface Settings { volumes: Record<Channel, number>; muted: boolean; mix?: number; }
/** Storage can be blocked where the game is embedded; then it starts with the usual volumes. */
function loadSettings(): Settings {
  let saved: Partial<Settings> | null = null;
  try { saved = JSON.parse(localStorage.getItem(SETTINGS)); } catch { /* blocked */ }
  // all volumes are saved together, so the old, louder café was saved by whoever moved any slider
  if (saved?.volumes?.ambience === 0.13 && !saved.mix) { delete saved.volumes.ambience; }
  const volumes = Object.fromEntries(channels.map((id) => {
    const volume = saved?.volumes?.[id];
    return [id, typeof volume === "number" ? Math.max(0, Math.min(1, volume)) : CHANNELS[id].volume];
  })) as Record<Channel, number>;
  return { volumes, muted: saved?.muted === true, mix: 2 };
}

function createAudioManager() {
  const settings = loadSettings();
  let context: AudioContext | null = null;
  let gains: Record<Channel, GainNode> = null;
  /** Between the music and its channel: goes down while something special plays. */
  let ducking: GainNode = null;
  let duckedUntil = 0, duckedTo = 1;
  const loops: { gain: GainNode; cafe: number; match: number }[] = [];
  let scene: Scene = "cafe";
  const buffers = new Map<string, AudioBuffer>();
  /** When each sound last started and which file it was. */
  const last = new Map<SoundId, { at: number; file: string }>();

  const glide = (param: AudioParam, to: number, seconds: number) => {
    const now = context.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(to, now, seconds / 3);
  };
  /** Nothing is heard while the page is in the background. */
  const loudness = (id: Channel) => (id === "master" && (settings.muted || document.hidden) ? 0 : settings.volumes[id]);
  function applyVolumes(seconds = 0.1) {
    if (!context) { return; }
    for (const id of channels) { glide(gains[id].gain, loudness(id), seconds); }
  }

  async function decode(file: string) {
    const response = await fetch(`assets/sound/${file}.mp3`);
    if (!response.ok) { throw new Error(`${file}.mp3: ${response.status}`); }
    return context.decodeAudioData(await response.arrayBuffer());
  }
  // a missing file is only a missing sound
  const missing = (e: unknown): undefined => { console.warn("No sound:", e); };

  /** Plays a track, then the next. Only one is kept in memory, since they're large; it plays again if the next can't be loaded. */
  async function playMusic(track: number, output: GainNode, before?: AudioBuffer) {
    const { tracks, fadeIn, fadeOut, pause } = MUSIC;
    const buffer = await decode(tracks[track]).catch(missing) ?? before;
    if (!buffer) { return; }
    const at = context.currentTime + (before ? pause : 0), end = at + buffer.duration;
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(1, at + fadeIn);
    gain.gain.setValueAtTime(1, end - fadeOut);
    gain.gain.linearRampToValueAtTime(0, end);
    const source = new AudioBufferSourceNode(context, { buffer });
    source.connect(gain).connect(output);
    source.onended = () => {
      gain.disconnect();
      playMusic((track + 1) % tracks.length, output, buffer);
    };
    source.start(at);
  }
  function startMusic() {
    const gain = new GainNode(context, { gain: MUSIC[scene] });
    gain.connect(ducking);
    loops.push({ gain, cafe: MUSIC.cafe, match: MUSIC.match });
    playMusic(Math.floor(Math.random() * MUSIC.tracks.length), gain);
  }

  async function startCafe({ file, seconds, cafe, match }: typeof CAFE) {
    const buffer = await decode(file);
    const gain = new GainNode(context, { gain: 0 });
    gain.connect(gains.ambience);
    // the file goes on a little at both ends, so the round fits wherever it starts
    const loopStart = Math.max(0, (buffer.duration - seconds) / 2);
    const source = new AudioBufferSourceNode(context, { buffer, loop: true, loopStart, loopEnd: loopStart + seconds });
    source.connect(gain);
    source.start(0, loopStart);
    loops.push({ gain, cafe, match });
    glide(gain.gain, scene === "cafe" ? cafe : match, FADE.start);
  }

  function start() {
    context = new AudioContext();
    // many blows at once stay soft
    const limiter = new DynamicsCompressorNode(context, { threshold: -14, ratio: 8, attack: 0.004, release: 0.2 });
    limiter.connect(context.destination);
    const master = new GainNode(context, { gain: loudness("master") });
    master.connect(limiter);
    gains = Object.fromEntries(channels.map((id) => {
      if (id === "master") { return [id, master]; }
      const gain = new GainNode(context, { gain: loudness(id) });
      gain.connect(master);
      return [id, gain];
    })) as Record<Channel, GainNode>;
    ducking = new GainNode(context);
    ducking.connect(gains.music);
    // the short ones first
    const files = new Set(Object.values(SOUNDS).flatMap(({ files }) => files));
    Promise.all([...files].map((file) => decode(file).then((buffer) => { buffers.set(file, buffer); }, missing)))
      .then(() => { startMusic(); startCafe(CAFE).catch(missing); });
  }

  function duck({ to, seconds }: { to: number; seconds: number }) {
    const now = context.currentTime;
    if (now < duckedUntil) { to = Math.min(to, duckedTo); }
    duckedTo = to;
    duckedUntil = Math.max(duckedUntil, now + seconds);
    ducking.gain.cancelScheduledValues(now);
    ducking.gain.setTargetAtTime(to, now, 0.08);
    ducking.gain.setTargetAtTime(1, duckedUntil, 0.5);
  }

  return {
    /** Browsers only allow sound after a click or a key. */
    allow() {
      const wake = () => {
        if (!context) { start(); }
        if (context.state !== "running") { context.resume().catch(() => {}); }
      };
      for (const type of ["pointerdown", "pointerup", "keydown"]) { addEventListener(type, wake, true); }
      document.addEventListener("visibilitychange", () => applyVolumes(0.6));
    },

    /** How long a sound can take, 0 before it's loaded. */
    seconds: (id: SoundId) => Math.max(...SOUNDS[id].files.map((file) => buffers.get(file)?.duration ?? 0)),

    /**
     * `volume` is on top of the sound's own, `delay` in seconds, and `pitch` 2 is an octave higher. `pan` is where it starts
     * and ends, -1 left to 1 right. Returns what fades it out before it's over.
     */
    play(id: SoundId, { volume = 1, delay = 0, pitch = 1, pan }: { volume?: number; delay?: number; pitch?: number; pan?: [number, number] } = {}): () => void {
      const nothing = () => {};
      if (context?.state !== "running" || volume <= 0 || loudness("master") === 0) { return nothing; }
      const sound: Sound = SOUNDS[id];
      const at = context.currentTime + delay, before = last.get(id);
      if (before && Math.abs(at - before.at) < (sound.gap ?? 0.05)) { return nothing; }
      const choices = sound.files.filter((file) => buffers.has(file) && (file !== before?.file || sound.files.length === 1));
      const file = choices[Math.floor(Math.random() * choices.length)];
      if (!file) { return nothing; }
      last.set(id, { at, file });
      const source = new AudioBufferSourceNode(context, { buffer: buffers.get(file), playbackRate: pitch * (1 + (Math.random() * 2 - 1) * (sound.vary ?? 0)) });
      const gain = new GainNode(context, { gain: sound.volume * volume * (sound.every && scene === "match" ? AMBIENT_IN_MATCH : 1) });
      source.connect(gain);
      if (pan) {
        const panner = new StereoPannerNode(context, { pan: pan[0] });
        panner.pan.setValueAtTime(pan[0], at);
        panner.pan.linearRampToValueAtTime(pan[1], at + source.buffer.duration);
        gain.connect(panner).connect(gains[sound.channel]);
      } else { gain.connect(gains[sound.channel]); }
      source.start(at);
      if (sound.duck) { duck(sound.duck); }
      return () => { glide(gain.gain, 0, 0.25); };
    },

    /** Fades the music and the café to how loud they are there. */
    setScene(next: Scene) {
      if (scene === next) { return; }
      scene = next;
      for (const loop of loops) { glide(loop.gain.gain, loop[next], FADE.scene); }
    },

    volume: (id: Channel) => settings.volumes[id],
    isMuted: () => settings.muted,
    set(change: { muted: boolean } | { channel: Channel; volume: number }) {
      if ("muted" in change) { settings.muted = change.muted; } else { settings.volumes[change.channel] = change.volume; }
      applyVolumes();
      try { localStorage.setItem(SETTINGS, JSON.stringify(settings)); } catch { /* blocked */ }
    },
  };
}

export const audio = createAudioManager();
