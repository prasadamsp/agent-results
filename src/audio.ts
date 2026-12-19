import { SPEECH_CLIPS } from "./speech-manifest";

let token = 0;
let audioContext: AudioContext | null = null;
let currentClip: HTMLAudioElement | null = null;

function pickGermanVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  const de = (lang: string) => lang.toLowerCase();
  return (
    voices.find((voice) => de(voice.lang) === "de-de") ??
    voices.find((voice) => de(voice.lang).startsWith("de")) ??
    null
  );
}

export function primeVoices(): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.getVoices();
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.addEventListener("voiceschanged", primeVoices);
  primeVoices();
}

function clipUrl(text: string): string | null {
  const file = SPEECH_CLIPS[text];
  if (!file) return null;
  return `${import.meta.env.BASE_URL}speech/${file}`;
}

function stopClip(): void {
  if (!currentClip) return;
  currentClip.pause();
  currentClip.src = "";
  currentClip = null;
}

function stopSpeech(): void {
  stopClip();
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

function speakFallback(text: string): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const voice = pickGermanVoice();
  if (!voice) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "de-DE";
  utter.rate = 0.9;
  utter.pitch = 1.05;
  utter.voice = voice;
  utter.onerror = () => {};
  window.speechSynthesis.speak(utter);
}

function playClip(text: string, my: number): Promise<boolean> {
  const url = clipUrl(text);
  if (!url || typeof window === "undefined") return Promise.resolve(false);
  return new Promise((resolve) => {
    const audio = new Audio(url);
    currentClip = audio;
    const finish = (played: boolean) => {
      if (currentClip === audio) currentClip = null;
      resolve(played);
    };
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    void audio.play().then(
      () => {
        if (my !== token) {
          audio.pause();
          finish(false);
        }
      },
      () => finish(false),
    );
  });
}

async function speakLine(text: string, my: number): Promise<void> {
  if (!text || my !== token) return;
  const played = await playClip(text, my);
  if (my !== token) return;
  if (!played) speakFallback(text);
}

/** Speak German. Bundled neural clips play first. Returns a cancel function. */
export function speakGerman(text: string): () => void {
  if (typeof window === "undefined" || !text) return () => {};
  const my = ++token;
  stopSpeech();
  const timer = window.setTimeout(() => {
    if (my !== token) return;
    void speakLine(text, my);
  }, 40);
  return () => {
    window.clearTimeout(timer);
    if (token === my) token += 1;
    stopSpeech();
  };
}

/** Say a word as separate beats, such as "Ap" then "fel". */
export function speakGermanParts(parts: readonly string[]): () => void {
  if (typeof window === "undefined" || parts.length === 0) return () => {};
  const my = ++token;
  stopSpeech();
  const speakAt = async (index: number) => {
    if (my !== token) return;
    const part = parts[index];
    if (!part) return;
    const played = await playClip(part, my);
    if (my !== token) return;
    if (!played) {
      speakFallback(part);
      await new Promise((resolve) => window.setTimeout(resolve, Math.max(520, part.length * 160)));
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, 220));
    }
    if (my !== token) return;
    if (index + 1 < parts.length) void speakAt(index + 1);
  };
  const timer = window.setTimeout(() => {
    void speakAt(0);
  }, 40);
  return () => {
    window.clearTimeout(timer);
    if (token === my) token += 1;
    stopSpeech();
  };
}

export function unlockAudio(): void {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  if (!audioContext) audioContext = new Ctx();
  if (audioContext.state === "suspended") void audioContext.resume();
}

export function chime(kind: "yes" | "no"): void {
  unlockAudio();
  if (!audioContext) return;
  const ctx = audioContext;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.connect(gain);
  gain.connect(ctx.destination);
  const start = ctx.currentTime;
  if (kind === "yes") {
    osc.frequency.setValueAtTime(523.25, start);
    osc.frequency.linearRampToValueAtTime(783.99, start + 0.12);
  } else {
    osc.frequency.setValueAtTime(330, start);
    osc.frequency.linearRampToValueAtTime(247, start + 0.12);
  }
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
  osc.start(start);
  osc.stop(start + 0.3);
}
