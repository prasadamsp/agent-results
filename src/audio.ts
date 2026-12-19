import { Capacitor } from "@capacitor/core";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { SPEECH_CLIPS } from "./speech-manifest";

const MUTE_KEY = "bopsi-music-muted";
const MELODY = [392, 440, 494, 523.25, 494, 440, 392, 349.23, 392, 440, 392, 330];

let token = 0;
let audioContext: AudioContext | null = null;
let currentClip: HTMLAudioElement | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | null = null;
let musicStep = 0;
let voiceOpen = false;
let chimeOpen = false;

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
  if (nativeSpeech()) void TextToSpeech.stop().catch(() => {});
  else if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel();
  setVoiceOpen(false);
}

export function musicMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function musicLevel(): number {
  if (musicMuted()) return 0;
  if (voiceOpen) return 0.006;
  if (chimeOpen) return 0.012;
  return 0.028;
}

function applyMusicGain(): void {
  if (!musicGain || !audioContext) return;
  musicGain.gain.setTargetAtTime(musicLevel(), audioContext.currentTime, 0.08);
}

function setVoiceOpen(open: boolean): void {
  voiceOpen = open;
  applyMusicGain();
}

function playMusicNote(): void {
  if (!audioContext || !musicGain || musicMuted()) return;
  const ctx = audioContext;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(MELODY[musicStep % MELODY.length] ?? 392, ctx.currentTime);
  osc.connect(gain);
  gain.connect(musicGain);
  const start = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.7, start + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
  osc.start(start);
  osc.stop(start + 0.45);
  musicStep += 1;
}

function startMusic(): void {
  if (!audioContext) return;
  if (!musicGain) {
    musicGain = audioContext.createGain();
    musicGain.gain.value = musicLevel();
    musicGain.connect(audioContext.destination);
  }
  applyMusicGain();
  if (musicTimer !== null || musicMuted()) return;
  playMusicNote();
  musicTimer = window.setInterval(playMusicNote, 520);
}

export function setMusicMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* private mode still keeps the in-memory mute for this visit */
  }
  if (muted && musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  applyMusicGain();
  if (!muted) startMusic();
}

async function speakNative(text: string, my: number): Promise<void> {
  if (my !== token) return;
  try {
    const { voices } = await TextToSpeech.getSupportedVoices();
    if (my !== token) return;
    const germanIndex = voices.findIndex((voice) => voice.lang.toLowerCase() === "de-de");
    const fallbackIndex =
      germanIndex >= 0 ? germanIndex : voices.findIndex((voice) => voice.lang.toLowerCase().startsWith("de"));
    if (fallbackIndex < 0) {
      setVoiceOpen(false);
      return;
    }
    await TextToSpeech.speak({
      text,
      lang: "de-DE",
      rate: 0.9,
      pitch: 1.05,
      volume: 1,
      voice: fallbackIndex,
      category: "ambient",
    });
  } catch {
    // A missing German voice must not stop the game.
  }
}

function speakWebFallback(text: string): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const voice = pickGermanVoice();
  if (!voice) {
    setVoiceOpen(false);
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = "de-DE";
  utter.rate = 0.9;
  utter.pitch = 1.05;
  utter.voice = voice;
  utter.onend = () => setVoiceOpen(false);
  utter.onerror = () => setVoiceOpen(false);
  window.speechSynthesis.speak(utter);
}

function speakFallback(text: string, my: number): Promise<void> {
  if (nativeSpeech()) return speakNative(text, my);
  speakWebFallback(text);
  return Promise.resolve();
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
  setVoiceOpen(true);
  const played = await playClip(text, my);
  if (my !== token) return;
  if (!played) await speakFallback(text, my);
  if (my !== token) return;
  setVoiceOpen(false);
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
    if (!part) {
      setVoiceOpen(false);
      return;
    }
    setVoiceOpen(true);
    const played = await playClip(part, my);
    if (my !== token) return;
    if (!played) {
      await speakFallback(part, my);
      if (!nativeSpeech()) {
        await new Promise((resolve) => window.setTimeout(resolve, Math.max(520, part.length * 160)));
      }
    } else {
      await new Promise((resolve) => window.setTimeout(resolve, 220));
    }
    if (my !== token) return;
    if (index + 1 < parts.length) void speakAt(index + 1);
    else setVoiceOpen(false);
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
  startMusic();
}

export function chime(kind: "yes" | "no"): void {
  unlockAudio();
  if (!audioContext) return;
  const ctx = audioContext;
  chimeOpen = true;
  applyMusicGain();
  const start = ctx.currentTime;
  const notes = kind === "yes" ? [523.25, 659.25] : [293.66, 246.94];
  notes.forEach((freq, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start + index * 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    const at = start + index * 0.09;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(kind === "yes" ? 0.045 : 0.032, at + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.32);
    osc.start(at);
    osc.stop(at + 0.34);
  });
  window.setTimeout(() => {
    chimeOpen = false;
    applyMusicGain();
  }, 420);
}
