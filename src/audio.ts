import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

let token = 0;
let audioContext: AudioContext | null = null;

function nativeSpeech(): boolean {
  return Capacitor.isNativePlatform();
}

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
  if (nativeSpeech()) {
    void TextToSpeech.getSupportedLanguages().catch(() => {});
    return;
  }
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.getVoices();
}

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.addEventListener("voiceschanged", primeVoices);
  primeVoices();
}

function stopSpeech(): void {
  if (nativeSpeech()) {
    void TextToSpeech.stop().catch(() => {});
    return;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
}

async function speakNative(text: string, my: number): Promise<void> {
  if (my !== token) return;
  try {
    await TextToSpeech.speak({
      text,
      lang: "de-DE",
      rate: 0.9,
      pitch: 1.05,
      volume: 1,
      category: "ambient",
    });
  } catch {
    // A missing German voice must not stop the game.
  }
}

/** Speak German. Returns a cancel function for effect cleanup. */
export function speakGerman(text: string): () => void {
  if (typeof window === "undefined") return () => {};
  if (!nativeSpeech() && !window.speechSynthesis) return () => {};
  const my = ++token;
  stopSpeech();
  const timer = window.setTimeout(() => {
    if (my !== token) return;
    if (nativeSpeech()) {
      void speakNative(text, my);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "de-DE";
    utter.rate = 0.9;
    utter.pitch = 1.05;
    const voice = pickGermanVoice();
    if (voice) utter.voice = voice;
    utter.onerror = () => {};
    window.speechSynthesis.speak(utter);
  }, 80);
  return () => {
    window.clearTimeout(timer);
    if (token === my) token += 1;
    stopSpeech();
  };
}

function makeUtterance(text: string): SpeechSynthesisUtterance {
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "de-DE";
  utter.rate = 0.88;
  utter.pitch = 1.05;
  const voice = pickGermanVoice();
  if (voice) utter.voice = voice;
  utter.onerror = () => {};
  return utter;
}

/** Say a word as separate beats, such as "Ap" then "fel". */
export function speakGermanParts(parts: readonly string[]): () => void {
  if (typeof window === "undefined" || parts.length === 0) return () => {};
  if (!nativeSpeech() && !window.speechSynthesis) return () => {};
  const my = ++token;
  stopSpeech();
  let step = -1;
  let timer = 0;
  const speakAt = (index: number) => {
    if (my !== token || index !== step + 1) return;
    step = index;
    const part = parts[index];
    if (!part) return;
    if (nativeSpeech()) {
      void speakNative(part, my).then(() => {
        if (my !== token || step !== index) return;
        timer = window.setTimeout(() => {
          if (index + 1 < parts.length) speakAt(index + 1);
        }, 220);
      });
      return;
    }
    const utter = makeUtterance(part);
    const gap = window.setTimeout(() => {
      if (my !== token || step !== index) return;
      if (index + 1 < parts.length) speakAt(index + 1);
    }, Math.max(520, part.length * 160));
    utter.onend = () => {
      window.clearTimeout(gap);
      if (my !== token || step !== index) return;
      timer = window.setTimeout(() => {
        if (index + 1 < parts.length) speakAt(index + 1);
      }, 220);
    };
    window.speechSynthesis.speak(utter);
  };
  timer = window.setTimeout(() => speakAt(0), 80);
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
