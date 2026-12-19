#!/usr/bin/env python3
"""Generate bundled German speech clips with the Thorsten CC0 Piper voice."""

from __future__ import annotations

import hashlib
import json
import subprocess
import wave
from pathlib import Path

from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
MODEL = Path("/tmp/piper-voice/de_DE-thorsten_cc0-medium.onnx")
OUT_DIR = ROOT / "public" / "speech"
MANIFEST = ROOT / "src" / "speech-manifest.ts"
PHONEMES = ROOT / "scripts" / "speech-phonemes.json"
LENGTH_SCALE = 1.12

NUMBER_WORDS = [
    "",
    "eins",
    "zwei",
    "drei",
    "vier",
    "fünf",
    "sechs",
    "sieben",
    "acht",
    "neun",
    "zehn",
    "elf",
    "zwölf",
    "dreizehn",
    "vierzehn",
    "fünfzehn",
    "sechzehn",
    "siebzehn",
    "achtzehn",
    "neunzehn",
    "zwanzig",
]

ANLAUT = [
    ("Apfel", "A"),
    ("Ball", "B"),
    ("Ente", "E"),
    ("Fisch", "F"),
    ("Haus", "H"),
    ("Igel", "I"),
    ("Lampe", "L"),
    ("Mond", "M"),
    ("Nest", "N"),
    ("Oma", "O"),
    ("Rose", "R"),
    ("Sonne", "S"),
    ("Schaf", "Sch"),
    ("Schuh", "Sch"),
    ("Stern", "St"),
    ("Stift", "St"),
    ("Spinne", "Sp"),
    ("Spiegel", "Sp"),
    ("Schere", "Sch"),
    ("Stuhl", "St"),
    ("Pferd", "Pf"),
    ("Chor", "Ch"),
    ("Pflaume", "Pf"),
]

SILBEN = [
    ["Ball"],
    ["Haus"],
    ["Mond"],
    ["Ap", "fel"],
    ["Son", "ne"],
    ["Au", "to"],
    ["Blu", "me"],
    ["Ba", "na", "ne"],
    ["To", "ma", "te"],
    ["E", "le", "fant"],
    ["Erd", "bee", "re"],
    ["A", "na", "nas"],
    ["Scho", "ko", "la", "de"],
    ["E", "le", "fan", "ten"],
    ["Re", "gen", "bo", "gen"],
    ["Wasch", "bär"],
    ["Lo", "ko", "mo", "ti", "ve"],
    ["Ma", "ri", "en", "kä", "fer"],
    ["Feu", "er", "wehr"],
    ["Schmet", "ter", "ling"],
    ["Wasch", "ma", "schi", "ne"],
    ["Hub", "schrau", "ber"],
    ["Kin", "der", "gar", "ten"],
]

READ_WORDS = ["Ball", "Haus", "Mond", "Fisch", "Sonne", "Rose", "Auto"]
READ_SENTENCES = [
    "Das ist ein Ball.",
    "Das ist ein Haus.",
    "Das ist ein Mond.",
    "Das ist ein Fisch.",
    "Das ist die Sonne.",
    "Das ist eine Rose.",
    "Das ist ein Auto.",
    "Der Ball ist rot.",
    "Die Sonne ist gelb.",
    "Das Haus ist groß.",
    "Der Fisch ist blau.",
    "Die Rose ist rot.",
    "Der Ball liegt im Gras.",
    "Die Sonne scheint am Himmel.",
    "Der Fisch schwimmt im Wasser.",
    "Die Rose steht im Garten.",
    "Das Auto fährt auf der Straße.",
]

SUM_SEEDS = [
    (3, 2, "+"),
    (6, 3, "+"),
    (4, 4, "+"),
    (8, 5, "+"),
    (9, 4, "+"),
    (7, 6, "+"),
    (7, 2, "-"),
    (10, 4, "-"),
    (14, 3, "-"),
    (12, 5, "-"),
    (15, 6, "-"),
    (11, 2, "-"),
    (6, 7, "+"),
    (8, 7, "+"),
    (12, 5, "-"),
    (14, 6, "-"),
    (13, 5, "-"),
    (9, 8, "+"),
    (8, 6, "+"),
    (7, 8, "+"),
    (9, 6, "+"),
    (15, 7, "-"),
    (16, 8, "-"),
    (13, 6, "-"),
    (14, 8, "-"),
]


def number_word(n: int) -> str:
    return NUMBER_WORDS[n]


def jar_speech(n: int) -> str:
    if n <= 0:
        return "Noch keine Sterne."
    if n == 1:
        return "Ein Stern."
    if n <= 20:
        word = number_word(n)
        return f"{word[0].upper()}{word[1:]} Sterne."
    return "Viele Sterne."


def spoken_lines() -> list[str]:
    lines: set[str] = {
        "Hallo! Ich bin Bopsi. Tippe auf den Weg.",
        "Geschafft! Toll gemacht.",
        "Tippe auf Bopsi.",
        "Deutsch. Erster Laut.",
        "Silben.",
        "Lesen.",
        "Wie viele?",
        "Zahlenhaus.",
        "Plus und Minus.",
        "Formen.",
        "Hör zu.",
        "Wie viele Silben?",
        "Hör zu. Wie viele Silben?",
        "Wie viele Punkte? Tippe die Zahl.",
        "Wie viele Punkte?",
        "Tippe das Wort.",
        "Tippe den Satz.",
        "Tippe den Kreis.",
        "Tippe das Dreieck.",
        "Tippe das Viereck.",
        "Tippe das Rechteck.",
        "Der Ball ist oben.",
        "Der Ball ist unten.",
        "Der Ball ist links.",
        "Der Ball ist rechts.",
        "Ja! Kreis.",
        "Ja! Dreieck.",
        "Ja! Viereck.",
        "Ja! Rechteck.",
        "Ja! Oben.",
        "Ja! Unten.",
        "Ja! Links.",
        "Ja! Rechts.",
        "Leicht.",
        "Mittel.",
        "Schwer.",
        "Viele Sterne.",
        "Noch keine Sterne.",
        "Ein Stern.",
    }
    for grade in range(2, 6):
        lines.add(f"Klasse {grade} kommt später.")
    for n in range(0, 21):
        lines.add(jar_speech(n))
    for n in range(1, 21):
        word = number_word(n)
        lines.add(word)
        lines.add(f"Ja! {word}.")
    for word, letter in ANLAUT:
        lines.add(word)
        lines.add(letter)
        lines.add(f"Hör zu. {word}. Tippe den ersten Buchstaben.")
        lines.add(f"Ja! {letter}, {word}.")
    for parts in SILBEN:
        lines.update(parts)
    for word in READ_WORDS:
        lines.add(word)
        lines.add(f"Ja! {word}.")
    for sentence in READ_SENTENCES:
        lines.add(sentence)
        lines.add(f"Ja! {sentence}")
    for total in range(5, 21):
        for known in range(1, total):
            missing = total - known
            lines.add(
                f"Das Zahlenhaus ist {number_word(total)}. {number_word(known)} und wie viele?"
            )
            lines.add(f"{number_word(known)} und wie viele?")
            lines.add(
                f"Ja! {number_word(known)} und {number_word(missing)} ist {number_word(total)}."
            )
    for a, b, op in SUM_SEEDS:
        sign = "plus" if op == "+" else "minus"
        spoken = f"{number_word(a)} {sign} {number_word(b)}"
        result = a + b if op == "+" else a - b
        lines.add(spoken)
        lines.add(f"{spoken}. Tippe die Zahl.")
        lines.add(f"Ja! {number_word(result)}.")
    return sorted(lines)


def clip_name(text: str) -> str:
    digest = hashlib.sha1(text.encode("utf-8")).hexdigest()[:16]
    return f"{digest}.mp3"


def synthesize(voice: PiperVoice, text: str, wav_path: Path) -> None:
    config = SynthesisConfig(length_scale=LENGTH_SCALE)
    with wave.open(str(wav_path), "wb") as wav_file:
        voice.synthesize_wav(text, wav_file, syn_config=config)


def to_mp3(wav_path: Path, mp3_path: Path) -> None:
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(wav_path),
            "-codec:a",
            "libmp3lame",
            "-q:a",
            "4",
            "-ac",
            "1",
            str(mp3_path),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def main() -> None:
    if not MODEL.exists():
        raise SystemExit(f"Missing voice model: {MODEL}")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    voice = PiperVoice.load(str(MODEL))
    lines = spoken_lines()
    manifest: dict[str, str] = {}
    phonemes: dict[str, object] = {}
    tmp = Path("/tmp/bopsi-speech-wav")
    tmp.mkdir(exist_ok=True)
    for index, text in enumerate(lines, start=1):
        name = clip_name(text)
        wav_path = tmp / f"{name}.wav"
        mp3_path = OUT_DIR / name
        if not mp3_path.exists():
            synthesize(voice, text, wav_path)
            to_mp3(wav_path, mp3_path)
        manifest[text] = name
        phonemes[text] = voice.phonemize(text)
        print(f"{index}/{len(lines)} {text}")
    MANIFEST.write_text(
        "export const SPEECH_CLIPS: Record<string, string> = "
        + json.dumps(manifest, ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    PHONEMES.write_text(json.dumps(phonemes, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(manifest)} clips to {OUT_DIR}")


if __name__ == "__main__":
    main()
